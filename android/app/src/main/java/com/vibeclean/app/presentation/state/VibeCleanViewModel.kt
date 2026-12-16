package com.vibeclean.app.presentation.state

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.vibeclean.app.data.local.KeptPhotosStore
import com.vibeclean.app.data.media.MediaStorePhotoRepository
import com.vibeclean.app.domain.model.DateFilter
import com.vibeclean.app.domain.model.PhotoItem
import com.vibeclean.app.domain.model.SwipeActionRecord
import com.vibeclean.app.domain.model.SwipeDecision
import com.vibeclean.app.domain.model.VibeCleanUiState
import com.vibeclean.app.domain.repository.PhotoRepository
import com.vibeclean.app.domain.usecase.FilterPhotosUseCase
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class VibeCleanViewModel(application: Application) : AndroidViewModel(application) {
    private val repository: PhotoRepository = MediaStorePhotoRepository(
        contentResolver = application.contentResolver,
        keptPhotosStore = KeptPhotosStore(application)
    )
    private val filterPhotos = FilterPhotosUseCase()

    private val _uiState = MutableStateFlow(VibeCleanUiState())
    val uiState: StateFlow<VibeCleanUiState> = _uiState.asStateFlow()

    private var allPhotos: List<PhotoItem> = emptyList()
    private var photoById: Map<Long, PhotoItem> = emptyMap()
    private var keptIds: MutableSet<Long> = HashSet()
    private var trashedIds: ArrayList<Long> = ArrayList()
    private var trashedIdSet: MutableSet<Long> = HashSet()
    private var deckIds: ArrayDeque<Long> = ArrayDeque()
    private var undoHistory: ArrayDeque<SwipeActionRecord> = ArrayDeque()
    private var dateFilter: DateFilter = DateFilter.All
    private var selectedAlbumId: String? = null
    private var permanentlyDeletedCount: Int = repository.loadDeletedCount()
    private var permanentlyFreedMb: Double = repository.loadFreedMb()

    private var recomputeJob: Job? = null
    private var refreshJob: Job? = null

    fun refreshPhotos() {
        refreshJob?.cancel()
        recomputeJob?.cancel()
        refreshJob = viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }

            val loaded = repository.loadAllPhotos()
            val newMap = withContext(Dispatchers.Default) {
                loaded.associateBy { it.id }
            }
            val savedKept = withContext(Dispatchers.IO) {
                val filtered = repository.loadKeptIds().filterTo(HashSet()) { it in newMap }
                repository.saveKeptIds(filtered)
                filtered
            }

            allPhotos = loaded
            photoById = newMap
            keptIds = savedKept
            trashedIds = ArrayList(trashedIds.filter { it in newMap })
            trashedIdSet = trashedIds.toHashSet()
            undoHistory = ArrayDeque(undoHistory.filter { it.photoId in newMap })

            recomputeSnapshotAsync()
        }
    }

    fun setDateFilter(filter: DateFilter) {
        dateFilter = filter
        selectedAlbumId = null
        recomputeJob?.cancel()
        recomputeJob = viewModelScope.launch {
            recomputeSnapshotAsync()
        }
    }

    fun openAlbum(albumId: String?) {
        selectedAlbumId = albumId
        recomputeJob?.cancel()
        recomputeJob = viewModelScope.launch {
            recomputeSnapshotAsync()
        }
    }

    fun photoUriFor(photoId: Long) = photoById[photoId]?.contentUri

    fun swipeLeftDelete(photoId: Long) {
        if (!removeFromDeck(photoId)) return
        if (trashedIdSet.add(photoId)) {
            trashedIds.add(0, photoId)
        }
        undoHistory.addLast(SwipeActionRecord(photoId, SwipeDecision.TRASHED))
        emitFastDeckUpdate()
    }

    fun swipeRightKeep(photoId: Long) {
        if (!removeFromDeck(photoId)) return
        keptIds.add(photoId)
        undoHistory.addLast(SwipeActionRecord(photoId, SwipeDecision.KEPT))
        persistKeptAsync()
        emitFastDeckUpdate()
    }

    fun favoriteAndKeep(photoId: Long) {
        if (!removeFromDeck(photoId)) return
        keptIds.add(photoId)
        undoHistory.addLast(SwipeActionRecord(photoId, SwipeDecision.FAVORITED))
        persistKeptAsync()
        emitFastDeckUpdate()
    }

    fun undoLastSwipe(): SwipeActionRecord? {
        val last = undoHistory.removeLastOrNull() ?: return null
        if (last.decision == SwipeDecision.TRASHED) {
            if (trashedIdSet.remove(last.photoId)) {
                trashedIds.remove(last.photoId)
            }
        } else {
            if (keptIds.remove(last.photoId)) {
                persistKeptAsync()
            }
        }
        deckIds.remove(last.photoId)
        deckIds.addFirst(last.photoId)
        emitFastDeckUpdate()
        return last
    }

    fun restoreFromTrash(photoId: Long) {
        if (!trashedIdSet.remove(photoId)) return
        trashedIds.remove(photoId)
        keptIds.add(photoId)
        persistKeptAsync()
        emitFastDeckUpdate()
    }

    fun restoreAllFromTrash() {
        if (trashedIds.isEmpty()) return
        keptIds.addAll(trashedIds)
        trashedIds.clear()
        trashedIdSet.clear()
        persistKeptAsync()
        emitFastDeckUpdate()
    }

    fun resetKeptHistory() {
        if (keptIds.isEmpty()) return
        keptIds.clear()
        undoHistory = ArrayDeque(undoHistory.filter { it.decision == SwipeDecision.TRASHED })
        persistKeptAsync()
        recomputeJob?.cancel()
        recomputeJob = viewModelScope.launch {
            recomputeSnapshotAsync()
        }
    }

    fun onSystemDeleteConfirmed(deletedIds: Set<Long>) {
        if (deletedIds.isEmpty()) return
        var purgedMb = 0.0
        var purgedCount = 0
        for (id in deletedIds) {
            photoById[id]?.let {
                purgedMb += it.sizeMb
                purgedCount++
            }
        }
        permanentlyDeletedCount += purgedCount
        permanentlyFreedMb += purgedMb
        val savedCount = permanentlyDeletedCount
        val savedMb = permanentlyFreedMb
        viewModelScope.launch(Dispatchers.IO) {
            repository.saveDeletedStats(savedCount, savedMb)
        }

        allPhotos = allPhotos.filterNot { it.id in deletedIds }
        val mutableMap = photoById.toMutableMap()
        for (id in deletedIds) mutableMap.remove(id)
        photoById = mutableMap

        trashedIds = ArrayList(trashedIds.filterNot { it in deletedIds })
        trashedIdSet = trashedIds.toHashSet()
        undoHistory = ArrayDeque(undoHistory.filterNot { it.photoId in deletedIds })

        recomputeJob?.cancel()
        recomputeJob = viewModelScope.launch {
            recomputeSnapshotAsync()
        }
    }

    fun refreshLibrarySummary() {
        recomputeJob?.cancel()
        recomputeJob = viewModelScope.launch {
            recomputeSnapshotAsync()
        }
    }

    private fun removeFromDeck(photoId: Long): Boolean {
        return if (deckIds.firstOrNull() == photoId) {
            deckIds.removeFirst()
            true
        } else {
            deckIds.remove(photoId)
        }
    }

    private fun emitFastDeckUpdate() {
        val visible = ArrayList<PhotoItem>(VISIBLE_DECK_WINDOW)
        for (id in deckIds) {
            val photo = photoById[id] ?: continue
            visible.add(photo)
            if (visible.size >= VISIBLE_DECK_WINDOW) break
        }

        val trashedList = trashedIds.mapNotNull { photoById[it] }
        val trashedSizeMb = trashedList.sumOf { it.sizeMb }

        _uiState.update { state ->
            state.copy(
                visibleDeck = visible,
                remainingDeckCount = deckIds.size,
                keptCount = keptIds.size,
                trashedPhotos = trashedList,
                trashedCount = trashedList.size,
                trashedMb = trashedSizeMb,
                canUndo = undoHistory.isNotEmpty(),
                permanentlyDeletedCount = permanentlyDeletedCount,
                permanentlyFreedMb = permanentlyFreedMb
            )
        }
    }

    private suspend fun recomputeSnapshotAsync() {
        val photosSnapshot = allPhotos
        val keptSnapshot = keptIds.toHashSet()
        val trashedSnapshot = trashedIdSet.toHashSet()
        val currentFilter = dateFilter
        val currentAlbum = selectedAlbumId
        val trashedOrder = ArrayList(trashedIds)
        val mapSnapshot = photoById

        val computed = withContext(Dispatchers.Default) {
            val lib = filterPhotos.buildSnapshot(
                allPhotos = photosSnapshot,
                keptIds = keptSnapshot,
                trashedIds = trashedSnapshot,
                dateFilter = currentFilter
            )
            val nextDeckIds = filterPhotos.buildDeckIds(lib.matchingPhotos, currentAlbum)
            val visible = nextDeckIds.take(VISIBLE_DECK_WINDOW).mapNotNull { mapSnapshot[it] }
            val trashedList = trashedOrder.mapNotNull { mapSnapshot[it] }
            val trashedMb = trashedList.sumOf { it.sizeMb }
            val albumName = currentAlbum?.let { id ->
                lib.albums.firstOrNull { it.id == id }?.name
                    ?: photosSnapshot.firstOrNull { it.albumId == id }?.albumName
            }

            ComputedState(
                deckIds = nextDeckIds,
                uiState = VibeCleanUiState(
                    isLoading = false,
                    dateFilter = currentFilter,
                    selectedAlbumId = currentAlbum,
                    activeAlbumName = albumName,
                    matchingPhotoCount = lib.matchingPhotos.size,
                    totalReclaimableMb = lib.matchingTotalMb + trashedMb,
                    visibleAlbums = lib.albums,
                    availableYears = lib.years,
                    availableMonths = lib.months,
                    visibleDeck = visible,
                    remainingDeckCount = nextDeckIds.size,
                    keptCount = keptSnapshot.size,
                    trashedPhotos = trashedList,
                    trashedCount = trashedList.size,
                    trashedMb = trashedMb,
                    canUndo = undoHistory.isNotEmpty(),
                    permanentlyDeletedCount = permanentlyDeletedCount,
                    permanentlyFreedMb = permanentlyFreedMb
                )
            )
        }

        deckIds = ArrayDeque(computed.deckIds)
        _uiState.value = computed.uiState
    }

    private fun persistKeptAsync() {
        val snapshot = keptIds.toHashSet()
        viewModelScope.launch(Dispatchers.IO) {
            repository.saveKeptIds(snapshot)
        }
    }

    private data class ComputedState(
        val deckIds: List<Long>,
        val uiState: VibeCleanUiState
    )

    companion object {
        private const val VISIBLE_DECK_WINDOW = 5
    }
}
