export interface KotlinFileSpec {
  id: string;
  fileName: string;
  packagePath: string;
  screenBinding?: 'album_picker' | 'swipe_deck' | 'trash_review';
  description: string;
  code: string;
}

export const KOTLIN_FILES: KotlinFileSpec[] = [
  {
    id: 'theme',
    fileName: 'Theme.kt',
    packagePath: 'com/vibeclean/app/ui/theme/Theme.kt',
    description: 'Material 3 dark neon color system, bold rounded typography, and 28.dp shape tokens.',
    code: `package com.vibeclean.app.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// Core VibeClean Gen-Z Dark Neon Palette
val VoidBackground = Color(0xFF0F0F14)
val ElevatedCardSurface = Color(0xFF1A1A24)
val SurfaceBorderSubtle = Color(0x22FFFFFF)
val GlassPillFill = Color(0xB81A1A24)

val ElectricCoral = Color(0xFFFF3366)     // Delete / Left Swipe
val AcidLime = Color(0xFF00E676)          // Keep / Right Swipe
val ElectricViolet = Color(0xFF7C4DFF)    // Accents / Favorite
val BrightAmber = Color(0xFFFFAB00)       // Undo Action

val TextPrimary = Color(0xFFF8F9FC)
val TextSecondary = Color(0xFFA0A3B8)

// Reusable Brand Gradients
val ReclaimBannerGradient = Brush.linearGradient(
    colors = listOf(
        Color(0xFF7C4DFF),
        Color(0xFFFF3366),
        Color(0xFFFF6B4A)
    )
)

val PrimaryCtaGradient = Brush.horizontalGradient(
    colors = listOf(ElectricViolet, ElectricCoral)
)

private val VibeCleanColorScheme = darkColorScheme(
    primary = ElectricViolet,
    onPrimary = Color.White,
    secondary = AcidLime,
    onSecondary = Color(0xFF071A10),
    tertiary = BrightAmber,
    onTertiary = Color(0xFF1F1400),
    error = ElectricCoral,
    onError = Color.White,
    background = VoidBackground,
    onBackground = TextPrimary,
    surface = ElevatedCardSurface,
    onSurface = TextPrimary,
    surfaceVariant = Color(0xFF242433),
    onSurfaceVariant = TextSecondary,
    outline = SurfaceBorderSubtle
)

// TODO: Swap FontFamily.SansSerif for a bundled Google Font (e.g., Plus Jakarta Sans / Nunito)
private val VibeCleanTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 30.sp,
        lineHeight = 36.sp,
        letterSpacing = (-0.5).sp
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 24.sp,
        lineHeight = 30.sp,
        letterSpacing = (-0.3).sp
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 19.sp,
        lineHeight = 24.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 13.sp,
        letterSpacing = 0.2.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp
    )
)

private val VibeCleanShapes = Shapes(
    small = RoundedCornerShape(14.dp),
    medium = RoundedCornerShape(20.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun VibeCleanTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = VibeCleanColorScheme,
        typography = VibeCleanTypography,
        shapes = VibeCleanShapes,
        content = content
    )
}
`,
  },
  {
    id: 'models',
    fileName: 'PhotoModels.kt',
    packagePath: 'com/vibeclean/app/model/PhotoModels.kt',
    description: 'Domain models, filter categories, swipe undo records, and placeholder MediaStore repository.',
    code: `package com.vibeclean.app.model

import android.net.Uri
import androidx.compose.ui.graphics.Color

enum class MediaFilter(val label: String) {
    ALL_PHOTOS("All Photos"),
    SCREENSHOTS("Screenshots"),
    WHATSAPP("WhatsApp"),
    LARGE_VIDEOS("Large Videos")
}

enum class SwipeDecision {
    KEPT,
    FAVORITED,
    TRASHED
}

data class PhotoItem(
    val id: String,
    val title: String,
    val fileName: String,
    val albumId: String,
    val albumName: String,
    val filterCategory: MediaFilter,
    val dateLabel: String,
    val sizeMb: Double,
    val resolution: String,
    val isVideo: Boolean = false,
    val durationLabel: String? = null,
    val contentUri: Uri? = null, // TODO: Populate via MediaStore.Images/Video.Media.EXTERNAL_CONTENT_URI
    val placeholderColors: List<Color>
)

data class AlbumFolder(
    val id: String,
    val name: String,
    val subtitle: String,
    val filterCategory: MediaFilter,
    val photoCount: Int,
    val totalMb: Double,
    val coverColors: List<Color>,
    val coverUri: Uri? = null // TODO: Populate with latest photo Uri from MediaStore BUCKET_ID query
)

data class SwipeActionRecord(
    val photoId: String,
    val decision: SwipeDecision
)

data class VibeCleanUiState(
    val activeFilter: MediaFilter = MediaFilter.ALL_PHOTOS,
    val selectedAlbumId: String? = null,
    val allPhotos: List<PhotoItem> = emptyList(),
    val deckIds: List<String> = emptyList(),
    val keptIds: Set<String> = emptySet(),
    val favoriteIds: Set<String> = emptySet(),
    val trashedIds: List<String> = emptyList(),
    val undoHistory: List<SwipeActionRecord> = emptyList(),
    val permanentlyDeletedCount: Int = 0,
    val permanentlyFreedMb: Double = 0.0
) {
    val activeDeck: List<PhotoItem>
        get() = deckIds.mapNotNull { id -> allPhotos.find { it.id == id } }

    val trashedPhotos: List<PhotoItem>
        get() = trashedIds.mapNotNull { id -> allPhotos.find { it.id == id } }

    val trashedMb: Double
        get() = trashedPhotos.sumOf { it.sizeMb }

    val totalReclaimableMb: Double
        get() = allPhotos
            .filter { it.id in deckIds || it.id in trashedIds }
            .sumOf { it.sizeMb }
}

fun formatStorageSize(mb: Double): String {
    if (mb <= 0.0) return "0 MB"
    return if (mb >= 1000.0) {
        String.format("%.1f GB", mb / 1000.0)
    } else {
        String.format("%.0f MB", mb)
    }
}

/**
 * Sample in-memory camera roll dataset so the UI runs out-of-the-box.
 *
 * TODO: Replace with a MediaStoreRepository backed by ContentResolver.query(
 *   MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
 *   arrayOf(_ID, DISPLAY_NAME, BUCKET_ID, BUCKET_DISPLAY_NAME, SIZE, DATE_TAKEN),
 *   null, null, "\${MediaStore.MediaColumns.DATE_TAKEN} DESC"
 * )
 */
object SampleMediaRepository {

    fun loadInitialPhotos(): List<PhotoItem> = listOf(
        PhotoItem(
            id = "p-01",
            title = "Golden Hour Rooftop",
            fileName = "PXL_20261124_184210.jpg",
            albumId = "camera",
            albumName = "Camera",
            filterCategory = MediaFilter.ALL_PHOTOS,
            dateLabel = "Nov 24 · 6:42 PM",
            sizeMb = 14.8,
            resolution = "4032 × 3024",
            placeholderColors = listOf(Color(0xFFFF5E7E), Color(0xFF7C4DFF), Color(0xFF1A1A24))
        ),
        PhotoItem(
            id = "p-02",
            title = "Accidental Desk Shot",
            fileName = "PXL_20261123_110512_BURST.jpg",
            albumId = "screenshots",
            albumName = "Screenshots",
            filterCategory = MediaFilter.SCREENSHOTS,
            dateLabel = "Nov 23 · 11:05 AM",
            sizeMb = 48.2,
            resolution = "3024 × 4032",
            placeholderColors = listOf(Color(0xFF3E4158), Color(0xFF232535), Color(0xFF14141C))
        ),
        PhotoItem(
            id = "p-03",
            title = "Matcha & Almond Croissant",
            fileName = "IMG_20261122_141802.jpg",
            albumId = "instagram",
            albumName = "Instagram",
            filterCategory = MediaFilter.ALL_PHOTOS,
            dateLabel = "Nov 22 · 2:18 PM",
            sizeMb = 11.4,
            resolution = "3024 × 4032",
            placeholderColors = listOf(Color(0xFF00C875), Color(0xFF1D4D4F), Color(0xFF151921))
        ),
        PhotoItem(
            id = "p-04",
            title = "Indie Live Encore (4K)",
            fileName = "VID_20261120_223410_4K.mp4",
            albumId = "videos",
            albumName = "Large Videos",
            filterCategory = MediaFilter.LARGE_VIDEOS,
            dateLabel = "Nov 20 · 10:34 PM",
            sizeMb = 642.5,
            resolution = "4K · 60fps",
            isVideo = true,
            durationLabel = "02:18",
            placeholderColors = listOf(Color(0xFF7C4DFF), Color(0xFFFF3366), Color(0xFF12101F))
        ),
        PhotoItem(
            id = "p-05",
            title = "Milo at Golden Park",
            fileName = "IMG-20261119-WA0042.jpg",
            albumId = "whatsapp",
            albumName = "WhatsApp",
            filterCategory = MediaFilter.WHATSAPP,
            dateLabel = "Nov 19 · 4:50 PM",
            sizeMb = 8.6,
            resolution = "2400 × 3200",
            placeholderColors = listOf(Color(0xFFFFAB00), Color(0xFF00B86B), Color(0xFF13221C))
        ),
        PhotoItem(
            id = "p-06",
            title = "Pacific Sunset Walk",
            fileName = "VID_20261118_175500.mp4",
            albumId = "downloads",
            albumName = "Downloads",
            filterCategory = MediaFilter.LARGE_VIDEOS,
            dateLabel = "Nov 18 · 5:55 PM",
            sizeMb = 486.0,
            resolution = "4K · 30fps",
            isVideo = true,
            durationLabel = "01:44",
            placeholderColors = listOf(Color(0xFFFF7A45), Color(0xFF00A3C4), Color(0xFF121B28))
        ),
        PhotoItem(
            id = "p-07",
            title = "Flight Boarding Pass",
            fileName = "Screenshot_20261117-0722.png",
            albumId = "screenshots",
            albumName = "Screenshots",
            filterCategory = MediaFilter.SCREENSHOTS,
            dateLabel = "Nov 17 · 7:22 AM",
            sizeMb = 34.5,
            resolution = "1080 × 2400",
            placeholderColors = listOf(Color(0xFF392B75), Color(0xFF211C3B), Color(0xFF11111A))
        ),
        PhotoItem(
            id = "p-08",
            title = "Soundcheck Crowd Clip",
            fileName = "VID_20261115_210819_4K.mp4",
            albumId = "videos",
            albumName = "Large Videos",
            filterCategory = MediaFilter.LARGE_VIDEOS,
            dateLabel = "Nov 15 · 9:08 PM",
            sizeMb = 518.2,
            resolution = "4K · 60fps",
            isVideo = true,
            durationLabel = "01:52",
            placeholderColors = listOf(Color(0xFFE040FB), Color(0xFF651FFF), Color(0xFF131122))
        )
    )

    fun buildAlbumFolders(photos: List<PhotoItem>): List<AlbumFolder> {
        val seeds = listOf(
            Triple("camera", "Camera", "DCIM · Burst & HDR" to MediaFilter.ALL_PHOTOS),
            Triple("screenshots", "Screenshots", "Receipts & memes" to MediaFilter.SCREENSHOTS),
            Triple("downloads", "Downloads", "Saved web & clips" to MediaFilter.LARGE_VIDEOS),
            Triple("instagram", "Instagram", "Stories & drafts" to MediaFilter.ALL_PHOTOS),
            Triple("whatsapp", "WhatsApp", "Group chat dumps" to MediaFilter.WHATSAPP),
            Triple("videos", "Large Videos", "4K 60fps clips" to MediaFilter.LARGE_VIDEOS)
        )
        return seeds.map { (id, name, pair) ->
            val items = photos.filter { it.albumId == id }
            AlbumFolder(
                id = id,
                name = name,
                subtitle = pair.first,
                filterCategory = pair.second,
                photoCount = items.size,
                totalMb = items.sumOf { it.sizeMb },
                coverColors = items.firstOrNull()?.placeholderColors
                    ?: listOf(Color(0xFF7C4DFF), Color(0xFF1A1A24))
            )
        }
    }
}
`,
  },
  {
    id: 'viewmodel',
    fileName: 'VibeCleanViewModel.kt',
    packagePath: 'com/vibeclean/app/viewmodel/VibeCleanViewModel.kt',
    description: 'Shared reactive ViewModel with StateFlow, multi-step Undo stack, album filtering, and MediaStore delete hooks.',
    code: `package com.vibeclean.app.viewmodel

import androidx.lifecycle.ViewModel
import com.vibeclean.app.model.AlbumFolder
import com.vibeclean.app.model.MediaFilter
import com.vibeclean.app.model.SampleMediaRepository
import com.vibeclean.app.model.SwipeActionRecord
import com.vibeclean.app.model.SwipeDecision
import com.vibeclean.app.model.VibeCleanUiState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

class VibeCleanViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(createInitialState())
    val uiState: StateFlow<VibeCleanUiState> = _uiState.asStateFlow()

    private fun createInitialState(): VibeCleanUiState {
        // TODO: Load real photos asynchronously on Dispatchers.IO via MediaStore ContentResolver
        val samplePhotos = SampleMediaRepository.loadInitialPhotos()
        return VibeCleanUiState(
            allPhotos = samplePhotos,
            deckIds = samplePhotos.map { it.id }
        )
    }

    fun selectFilter(filter: MediaFilter) {
        _uiState.update { state ->
            val matching = state.allPhotos
                .filter { it.id !in state.keptIds && it.id !in state.trashedIds }
                .filter { filter == MediaFilter.ALL_PHOTOS || it.filterCategory == filter }
                .map { it.id }

            state.copy(
                activeFilter = filter,
                selectedAlbumId = null,
                deckIds = matching
            )
        }
    }

    fun openAlbum(albumId: String?) {
        _uiState.update { state ->
            val available = state.allPhotos
                .filter { it.id !in state.keptIds && it.id !in state.trashedIds }
            val filtered = when {
                albumId != null -> available.filter { it.albumId == albumId }
                state.activeFilter != MediaFilter.ALL_PHOTOS ->
                    available.filter { it.filterCategory == state.activeFilter }
                else -> available
            }
            state.copy(
                selectedAlbumId = albumId,
                deckIds = filtered.map { it.id }
            )
        }
    }

    fun visibleAlbums(state: VibeCleanUiState): List<AlbumFolder> {
        val remainingPhotos = state.allPhotos.filter { it.id !in state.trashedIds }
        val allAlbums = SampleMediaRepository.buildAlbumFolders(remainingPhotos)
        return if (state.activeFilter == MediaFilter.ALL_PHOTOS) {
            allAlbums
        } else {
            allAlbums.filter { it.filterCategory == state.activeFilter }
        }
    }

    fun swipeLeftDelete(photoId: String) {
        _uiState.update { state ->
            if (photoId !in state.deckIds) return@update state
            state.copy(
                deckIds = state.deckIds.filterNot { it == photoId },
                trashedIds = listOf(photoId) + state.trashedIds.filterNot { it == photoId },
                undoHistory = state.undoHistory + SwipeActionRecord(photoId, SwipeDecision.TRASHED)
            )
        }
    }

    fun swipeRightKeep(photoId: String) {
        _uiState.update { state ->
            if (photoId !in state.deckIds) return@update state
            state.copy(
                deckIds = state.deckIds.filterNot { it == photoId },
                keptIds = state.keptIds + photoId,
                undoHistory = state.undoHistory + SwipeActionRecord(photoId, SwipeDecision.KEPT)
            )
        }
    }

    fun favoriteAndKeep(photoId: String) {
        _uiState.update { state ->
            if (photoId !in state.deckIds) return@update state
            // TODO: Persist favorite status via MediaStore.createFavoriteRequest(contentResolver, listOf(uri), true)
            state.copy(
                deckIds = state.deckIds.filterNot { it == photoId },
                keptIds = state.keptIds + photoId,
                favoriteIds = state.favoriteIds + photoId,
                undoHistory = state.undoHistory + SwipeActionRecord(photoId, SwipeDecision.FAVORITED)
            )
        }
    }

    fun undoLastSwipe(): SwipeActionRecord? {
        val last = _uiState.value.undoHistory.lastOrNull() ?: return null
        _uiState.update { state ->
            state.copy(
                deckIds = listOf(last.photoId) + state.deckIds.filterNot { it == last.photoId },
                keptIds = state.keptIds - last.photoId,
                favoriteIds = if (last.decision == SwipeDecision.FAVORITED) {
                    state.favoriteIds - last.photoId
                } else {
                    state.favoriteIds
                },
                trashedIds = state.trashedIds.filterNot { it == last.photoId },
                undoHistory = state.undoHistory.dropLast(1)
            )
        }
        return last
    }

    fun restoreFromTrash(photoId: String) {
        _uiState.update { state ->
            state.copy(
                trashedIds = state.trashedIds.filterNot { it == photoId },
                keptIds = state.keptIds + photoId
            )
        }
    }

    fun restoreAllFromTrash() {
        _uiState.update { state ->
            state.copy(
                keptIds = state.keptIds + state.trashedIds,
                trashedIds = emptyList()
            )
        }
    }

    fun confirmPermanentDelete() {
        // TODO: Trigger Android MediaStore.createDeleteRequest(contentResolver, trashedUris)
        // Launch the returned PendingIntent.intentSender using
        // rememberLauncherForActivityResult(ActivityResultContracts.StartIntentSenderForResult())
        // and only clear state inside onResult when result.resultCode == Activity.RESULT_OK.
        _uiState.update { state ->
            val purgedCount = state.trashedPhotos.size
            val purgedMb = state.trashedMb
            val purgedIdSet = state.trashedIds.toSet()
            state.copy(
                allPhotos = state.allPhotos.filterNot { it.id in purgedIdSet },
                trashedIds = emptyList(),
                undoHistory = state.undoHistory.filterNot { it.photoId in purgedIdSet },
                permanentlyDeletedCount = state.permanentlyDeletedCount + purgedCount,
                permanentlyFreedMb = state.permanentlyFreedMb + purgedMb
            )
        }
    }
}
`,
  },
  {
    id: 'navigation',
    fileName: 'VibeCleanNavHost.kt',
    packagePath: 'com/vibeclean/app/navigation/VibeCleanNavHost.kt',
    description: 'Navigation Compose NavHost connecting AlbumPicker, SwipeDeck, and TrashReview with spring slide transitions.',
    code: `package com.vibeclean.app.navigation

import androidx.compose.animation.AnimatedContentTransitionScope
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.vibeclean.app.ui.screens.AlbumPickerScreen
import com.vibeclean.app.ui.screens.SwipeDeckScreen
import com.vibeclean.app.ui.screens.TrashReviewScreen
import com.vibeclean.app.viewmodel.VibeCleanViewModel

object VibeCleanRoute {
    const val ALBUM_PICKER = "album_picker"
    const val SWIPE_DECK = "swipe_deck"
    const val TRASH_REVIEW = "trash_review"
}

@Composable
fun VibeCleanNavHost(
    navController: NavHostController = rememberNavController(),
    viewModel: VibeCleanViewModel = viewModel()
) {
    val uiState by viewModel.uiState.collectAsState()

    NavHost(
        navController = navController,
        startDestination = VibeCleanRoute.ALBUM_PICKER,
        enterTransition = {
            slideIntoContainer(
                towards = AnimatedContentTransitionScope.SlideDirection.Start,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioNoBouncy,
                    stiffness = Spring.StiffnessMediumLow
                )
            ) + fadeIn()
        },
        exitTransition = {
            slideOutOfContainer(
                towards = AnimatedContentTransitionScope.SlideDirection.Start,
                animationSpec = spring(stiffness = Spring.StiffnessMediumLow)
            ) + fadeOut()
        },
        popEnterTransition = {
            slideIntoContainer(
                towards = AnimatedContentTransitionScope.SlideDirection.End,
                animationSpec = spring(stiffness = Spring.StiffnessMediumLow)
            ) + fadeIn()
        },
        popExitTransition = {
            slideOutOfContainer(
                towards = AnimatedContentTransitionScope.SlideDirection.End,
                animationSpec = spring(stiffness = Spring.StiffnessMediumLow)
            ) + fadeOut()
        }
    ) {
        composable(VibeCleanRoute.ALBUM_PICKER) {
            AlbumPickerScreen(
                uiState = uiState,
                albums = viewModel.visibleAlbums(uiState),
                onSelectFilter = viewModel::selectFilter,
                onAlbumClick = { albumId ->
                    viewModel.openAlbum(albumId)
                    navController.navigate(VibeCleanRoute.SWIPE_DECK)
                },
                onStartSwiping = {
                    viewModel.openAlbum(null)
                    navController.navigate(VibeCleanRoute.SWIPE_DECK)
                }
            )
        }

        composable(VibeCleanRoute.SWIPE_DECK) {
            SwipeDeckScreen(
                uiState = uiState,
                onBack = { navController.popBackStack() },
                onOpenTrash = { navController.navigate(VibeCleanRoute.TRASH_REVIEW) },
                onSwipeLeft = viewModel::swipeLeftDelete,
                onSwipeRight = viewModel::swipeRightKeep,
                onFavorite = viewModel::favoriteAndKeep,
                onUndo = { viewModel.undoLastSwipe() }
            )
        }

        composable(VibeCleanRoute.TRASH_REVIEW) {
            TrashReviewScreen(
                uiState = uiState,
                onBack = { navController.popBackStack() },
                onRestorePhoto = viewModel::restoreFromTrash,
                onRestoreAll = viewModel::restoreAllFromTrash,
                onConfirmPermanentDelete = viewModel::confirmPermanentDelete
            )
        }
    }
}
`,
  },
  {
    id: 'album_picker',
    fileName: 'AlbumPickerScreen.kt',
    packagePath: 'com/vibeclean/app/ui/screens/AlbumPickerScreen.kt',
    screenBinding: 'album_picker',
    description: 'Screen 1: Reclaimable storage hero banner, spring-animated filter chips, 2-column album grid, and floating CTA.',
    code: `package com.vibeclean.app.ui.screens

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.vibeclean.app.model.AlbumFolder
import com.vibeclean.app.model.MediaFilter
import com.vibeclean.app.model.VibeCleanUiState
import com.vibeclean.app.model.formatStorageSize
import com.vibeclean.app.ui.theme.AcidLime
import com.vibeclean.app.ui.theme.ElectricCoral
import com.vibeclean.app.ui.theme.ElectricViolet
import com.vibeclean.app.ui.theme.ElevatedCardSurface
import com.vibeclean.app.ui.theme.GlassPillFill
import com.vibeclean.app.ui.theme.PrimaryCtaGradient
import com.vibeclean.app.ui.theme.ReclaimBannerGradient
import com.vibeclean.app.ui.theme.SurfaceBorderSubtle
import com.vibeclean.app.ui.theme.TextPrimary
import com.vibeclean.app.ui.theme.TextSecondary
import com.vibeclean.app.ui.theme.VoidBackground

@Composable
fun AlbumPickerScreen(
    uiState: VibeCleanUiState,
    albums: List<AlbumFolder>,
    onSelectFilter: (MediaFilter) -> Unit,
    onAlbumClick: (String) -> Unit,
    onStartSwiping: () -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(VoidBackground)
            .statusBarsPadding()
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Top Header
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 16.dp)
            ) {
                Text(
                    text = "VibeClean",
                    style = MaterialTheme.typography.labelLarge,
                    color = ElectricViolet
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Clean Your Camera Roll",
                    style = MaterialTheme.typography.displaySmall,
                    color = TextPrimary
                )
                Spacer(modifier = Modifier.height(16.dp))

                // Glowing Gradient Reclaimable Storage Banner
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .shadow(
                            elevation = 20.dp,
                            shape = RoundedCornerShape(28.dp),
                            ambientColor = ElectricCoral.copy(alpha = 0.45f),
                            spotColor = ElectricViolet.copy(alpha = 0.55f)
                        )
                        .clip(RoundedCornerShape(28.dp))
                        .background(ReclaimBannerGradient)
                        .padding(horizontal = 20.dp, vertical = 18.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "STORAGE CHECK · NO CAP",
                                style = MaterialTheme.typography.labelMedium,
                                color = Color.White.copy(alpha = 0.85f),
                                letterSpacing = 0.8.sp
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "\${formatStorageSize(uiState.totalReclaimableMb)} Ready to Clean",
                                style = MaterialTheme.typography.headlineMedium,
                                color = Color.White
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "\${uiState.activeDeck.size} unsorted shots waiting for the vibe check",
                                style = MaterialTheme.typography.bodyMedium,
                                color = Color.White.copy(alpha = 0.88f)
                            )
                        }
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(Color.White.copy(alpha = 0.2f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.AutoAwesome,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                    }
                }
            }

            // Horizontal Spring-Animated Filter Chips
            LazyRow(
                contentPadding = PaddingValues(horizontal = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(bottom = 16.dp)
            ) {
                items(MediaFilter.entries) { filter ->
                    BouncyFilterChip(
                        label = filter.label,
                        selected = uiState.activeFilter == filter,
                        onClick = { onSelectFilter(filter) }
                    )
                }
            }

            // 2-Column Album Grid
            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                contentPadding = PaddingValues(
                    start = 20.dp,
                    end = 20.dp,
                    bottom = 112.dp
                ),
                horizontalArrangement = Arrangement.spacedBy(14.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
                modifier = Modifier.weight(1f)
            ) {
                items(albums, key = { it.id }) { album ->
                    AlbumGridCard(
                        album = album,
                        onClick = { onAlbumClick(album.id) }
                    )
                }
            }
        }

        // Floating Bottom Gradient Pill CTA
        Box(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        colors = listOf(Color.Transparent, VoidBackground.copy(alpha = 0.94f), VoidBackground)
                    )
                )
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 18.dp),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(60.dp)
                    .shadow(
                        elevation = 18.dp,
                        shape = CircleShape,
                        ambientColor = ElectricCoral.copy(alpha = 0.45f),
                        spotColor = ElectricViolet.copy(alpha = 0.55f)
                    )
                    .clip(CircleShape)
                    .background(PrimaryCtaGradient)
                    .clickable(onClick = onStartSwiping),
                contentAlignment = Alignment.Center
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "Start Swiping",
                        style = MaterialTheme.typography.titleMedium,
                        color = Color.White,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun BouncyFilterChip(
    label: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    val scale by animateFloatAsState(
        targetValue = if (selected) 1.05f else 0.98f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMedium
        ),
        label = "chipScale"
    )

    Surface(
        modifier = Modifier
            .scale(scale)
            .clip(CircleShape)
            .clickable(onClick = onClick),
        shape = CircleShape,
        color = if (selected) ElectricViolet else ElevatedCardSurface,
        border = if (selected) null else androidx.compose.foundation.BorderStroke(1.dp, SurfaceBorderSubtle)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelLarge,
            color = if (selected) Color.White else TextSecondary,
            modifier = Modifier.padding(horizontal = 18.dp, vertical = 11.dp)
        )
    }
}

@Composable
private fun AlbumGridCard(
    album: AlbumFolder,
    onClick: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(28.dp))
            .background(ElevatedCardSurface)
            .border(1.dp, SurfaceBorderSubtle, RoundedCornerShape(28.dp))
            .clickable(onClick = onClick)
            .padding(10.dp)
    ) {
        // Album Cover Thumbnail Placeholder
        // TODO: Load real album cover with Coil AsyncImage(model = album.coverUri, contentScale = ContentScale.Crop)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1.08f)
                .clip(RoundedCornerShape(20.dp))
                .background(Brush.linearGradient(album.coverColors))
        ) {
            Icon(
                imageVector = Icons.Rounded.PhotoLibrary,
                contentDescription = null,
                tint = Color.White.copy(alpha = 0.25f),
                modifier = Modifier
                    .align(Alignment.Center)
                    .size(42.dp)
            )

            // Glassmorphic Photo Count Pill
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(8.dp)
                    .clip(CircleShape)
                    .background(GlassPillFill)
                    .border(1.dp, Color.White.copy(alpha = 0.16f), CircleShape)
                    .padding(horizontal = 10.dp, vertical = 4.dp)
            ) {
                Text(
                    text = "\${album.photoCount}",
                    style = MaterialTheme.typography.labelMedium,
                    color = Color.White
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        Column(modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)) {
            Text(
                text = album.name,
                style = MaterialTheme.typography.titleMedium,
                color = TextPrimary,
                maxLines = 1
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = formatStorageSize(album.totalMb),
                style = MaterialTheme.typography.labelMedium,
                color = AcidLime
            )
        }
    }
}
`,
  },
  {
    id: 'swipe_deck',
    fileName: 'SwipeDeckScreen.kt',
    packagePath: 'com/vibeclean/app/ui/screens/SwipeDeckScreen.kt',
    screenBinding: 'swipe_deck',
    description: 'Screen 2: 3-card depth stack, detectDragGestures spring physics, neon KEEP/DELETE stamps, 4-button dock, and celebratory empty state.',
    code: `package com.vibeclean.app.ui.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Undo
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.PhotoCamera
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import com.vibeclean.app.model.PhotoItem
import com.vibeclean.app.model.SwipeActionRecord
import com.vibeclean.app.model.SwipeDecision
import com.vibeclean.app.model.VibeCleanUiState
import com.vibeclean.app.model.formatStorageSize
import com.vibeclean.app.ui.theme.AcidLime
import com.vibeclean.app.ui.theme.BrightAmber
import com.vibeclean.app.ui.theme.ElectricCoral
import com.vibeclean.app.ui.theme.ElectricViolet
import com.vibeclean.app.ui.theme.ElevatedCardSurface
import com.vibeclean.app.ui.theme.GlassPillFill
import com.vibeclean.app.ui.theme.PrimaryCtaGradient
import com.vibeclean.app.ui.theme.SurfaceBorderSubtle
import com.vibeclean.app.ui.theme.TextPrimary
import com.vibeclean.app.ui.theme.TextSecondary
import com.vibeclean.app.ui.theme.VoidBackground
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.roundToInt

@Composable
fun SwipeDeckScreen(
    uiState: VibeCleanUiState,
    onBack: () -> Unit,
    onOpenTrash: () -> Unit,
    onSwipeLeft: (String) -> Unit,
    onSwipeRight: (String) -> Unit,
    onFavorite: (String) -> Unit,
    onUndo: () -> SwipeActionRecord?
) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val screenWidthPx = with(density) { LocalConfiguration.current.screenWidthDp.dp.toPx() }
    val swipeThresholdPx = screenWidthPx * 0.30f

    val offsetX = remember { Animatable(0f) }
    val offsetY = remember { Animatable(0f) }
    var isAnimatingOut by remember { mutableStateOf(false) }

    val visibleStack = uiState.activeDeck.take(3)
    val topPhoto = visibleStack.firstOrNull()

    // Reset offsets cleanly whenever the top card changes
    LaunchedEffect(topPhoto?.id) {
        if (!isAnimatingOut) {
            offsetX.snapTo(0f)
            offsetY.snapTo(0f)
        }
    }

    fun triggerProgrammaticSwipe(direction: Float, onCommitted: (String) -> Unit) {
        val current = topPhoto ?: return
        if (isAnimatingOut) return
        scope.launch {
            isAnimatingOut = true
            offsetX.animateTo(
                targetValue = direction * screenWidthPx * 1.45f,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioNoBouncy,
                    stiffness = Spring.StiffnessLow
                )
            )
            onCommitted(current.id)
            offsetX.snapTo(0f)
            offsetY.snapTo(0f)
            isAnimatingOut = false
        }
    }

    fun triggerUndoFlyBack() {
        if (isAnimatingOut) return
        val restored = onUndo() ?: return
        scope.launch {
            val fromX = if (restored.decision == SwipeDecision.TRASHED) {
                -screenWidthPx * 1.1f
            } else {
                screenWidthPx * 1.1f
            }
            offsetX.snapTo(fromX)
            offsetY.snapTo(-40f)
            launch {
                offsetX.animateTo(
                    targetValue = 0f,
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioMediumBouncy,
                        stiffness = Spring.StiffnessMediumLow
                    )
                )
            }
            launch {
                offsetY.animateTo(
                    targetValue = 0f,
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioMediumBouncy,
                        stiffness = Spring.StiffnessMediumLow
                    )
                )
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoidBackground)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        // Top Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            IconButton(
                onClick = onBack,
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(ElevatedCardSurface)
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                    contentDescription = "Back",
                    tint = TextPrimary
                )
            }

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                GlassStatPill(
                    text = "\${uiState.activeDeck.size} left",
                    accentColor = TextPrimary
                )
                GlassStatPill(
                    text = "\${formatStorageSize(uiState.trashedMb)} freed",
                    accentColor = AcidLime
                )
            }

            IconButton(
                onClick = onOpenTrash,
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(ElevatedCardSurface)
            ) {
                BadgedBox(
                    badge = {
                        if (uiState.trashedIds.isNotEmpty()) {
                            Badge(
                                containerColor = ElectricCoral,
                                contentColor = Color.White
                            ) {
                                Text(text = uiState.trashedIds.size.toString())
                            }
                        }
                    }
                ) {
                    Icon(
                        imageVector = Icons.Rounded.DeleteOutline,
                        contentDescription = "Trash Bin",
                        tint = if (uiState.trashedIds.isNotEmpty()) ElectricCoral else TextPrimary
                    )
                }
            }
        }

        // Center 3-Card Stack or Celebratory Empty State
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 10.dp),
            contentAlignment = Alignment.Center
        ) {
            if (visibleStack.isEmpty()) {
                AllCaughtUpEmptyState(
                    trashedCount = uiState.trashedIds.size,
                    trashedMb = uiState.trashedMb,
                    onReviewTrash = onOpenTrash,
                    onBackToAlbums = onBack
                )
            } else {
                val dragProgress = (abs(offsetX.value) / swipeThresholdPx).coerceIn(0f, 1f)

                visibleStack.asReversed().forEachIndexed { reversedIdx, photo ->
                    val stackIndex = visibleStack.lastIndex - reversedIdx
                    val isTopCard = stackIndex == 0

                    val targetScale = when (stackIndex) {
                        0 -> 1f
                        1 -> 0.94f + (0.06f * dragProgress)
                        else -> 0.88f + (0.06f * dragProgress)
                    }
                    val targetOffsetY = when (stackIndex) {
                        0 -> 0f
                        1 -> (1f - dragProgress) * 34f
                        else -> (1f - dragProgress) * 68f
                    }

                    val cardModifier = if (isTopCard) {
                        Modifier
                            .zIndex(10f)
                            .offset {
                                IntOffset(
                                    x = offsetX.value.roundToInt(),
                                    y = offsetY.value.roundToInt()
                                )
                            }
                            .graphicsLayer {
                                rotationZ = (offsetX.value / 26f).coerceIn(-18f, 18f)
                            }
                            .pointerInput(photo.id) {
                                detectDragGestures(
                                    onDragEnd = {
                                        scope.launch {
                                            when {
                                                offsetX.value > swipeThresholdPx -> {
                                                    triggerProgrammaticSwipe(1f, onSwipeRight)
                                                }
                                                offsetX.value < -swipeThresholdPx -> {
                                                    triggerProgrammaticSwipe(-1f, onSwipeLeft)
                                                }
                                                else -> {
                                                    launch {
                                                        offsetX.animateTo(
                                                            0f,
                                                            spring(
                                                                dampingRatio = Spring.DampingRatioMediumBouncy,
                                                                stiffness = Spring.StiffnessMedium
                                                            )
                                                        )
                                                    }
                                                    launch {
                                                        offsetY.animateTo(
                                                            0f,
                                                            spring(
                                                                dampingRatio = Spring.DampingRatioMediumBouncy,
                                                                stiffness = Spring.StiffnessMedium
                                                            )
                                                        )
                                                    }
                                                }
                                            }
                                        }
                                    },
                                    onDragCancel = {
                                        scope.launch {
                                            offsetX.animateTo(0f, spring(dampingRatio = Spring.DampingRatioMediumBouncy))
                                            offsetY.animateTo(0f, spring(dampingRatio = Spring.DampingRatioMediumBouncy))
                                        }
                                    },
                                    onDrag = { change, dragAmount ->
                                        change.consume()
                                        scope.launch {
                                            offsetX.snapTo(offsetX.value + dragAmount.x)
                                            offsetY.snapTo(offsetY.value + dragAmount.y * 0.35f)
                                        }
                                    }
                                )
                            }
                    } else {
                        Modifier
                            .zIndex((3 - stackIndex).toFloat())
                            .graphicsLayer {
                                scaleX = targetScale
                                scaleY = targetScale
                                translationY = targetOffsetY
                                alpha = if (stackIndex == 1) 0.9f else 0.72f
                            }
                    }

                    SwipePhotoCard(
                        photo = photo,
                        keepStampAlpha = if (isTopCard) (offsetX.value / swipeThresholdPx).coerceIn(0f, 1f) else 0f,
                        deleteStampAlpha = if (isTopCard) (-offsetX.value / swipeThresholdPx).coerceIn(0f, 1f) else 0f,
                        modifier = cardModifier.fillMaxSize()
                    )
                }
            }
        }

        // Bottom 4-Button Tactile Action Dock
        if (visibleStack.isNotEmpty()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp, vertical = 18.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                BouncyDockButton(
                    icon = Icons.AutoMirrored.Rounded.Undo,
                    contentDescription = "Undo",
                    tint = BrightAmber,
                    size = 54.dp,
                    enabled = uiState.undoHistory.isNotEmpty(),
                    onClick = { triggerUndoFlyBack() }
                )
                BouncyDockButton(
                    icon = Icons.Rounded.Close,
                    contentDescription = "Delete Photo",
                    tint = ElectricCoral,
                    size = 68.dp,
                    isPrimary = true,
                    onClick = { triggerProgrammaticSwipe(-1f, onSwipeLeft) }
                )
                BouncyDockButton(
                    icon = Icons.Rounded.Favorite,
                    contentDescription = "Favorite & Keep",
                    tint = ElectricViolet,
                    size = 54.dp,
                    onClick = { triggerProgrammaticSwipe(1f, onFavorite) }
                )
                BouncyDockButton(
                    icon = Icons.Rounded.Check,
                    contentDescription = "Keep Photo",
                    tint = AcidLime,
                    size = 68.dp,
                    isPrimary = true,
                    onClick = { triggerProgrammaticSwipe(1f, onSwipeRight) }
                )
            }
        }
    }
}

@Composable
private fun SwipePhotoCard(
    photo: PhotoItem,
    keepStampAlpha: Float,
    deleteStampAlpha: Float,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .shadow(22.dp, RoundedCornerShape(28.dp))
            .clip(RoundedCornerShape(28.dp))
            .background(Brush.linearGradient(photo.placeholderColors))
            .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(28.dp))
    ) {
        // TODO: Render real camera roll photo via Coil AsyncImage(
        //     model = photo.contentUri,
        //     contentDescription = photo.title,
        //     contentScale = ContentScale.Crop,
        //     modifier = Modifier.fillMaxSize()
        // )
        Icon(
            imageVector = Icons.Rounded.PhotoCamera,
            contentDescription = null,
            tint = Color.White.copy(alpha = 0.16f),
            modifier = Modifier
                .align(Alignment.Center)
                .size(72.dp)
        )

        // Neon KEEP Stamp Overlay (Right Swipe)
        if (keepStampAlpha > 0.02f) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(24.dp)
                    .rotate(-14f)
                    .alpha(keepStampAlpha)
                    .border(3.dp, AcidLime, RoundedCornerShape(14.dp))
                    .background(AcidLime.copy(alpha = 0.18f), RoundedCornerShape(14.dp))
                    .padding(horizontal = 16.dp, vertical = 6.dp)
            ) {
                Text(
                    text = "KEEP",
                    color = AcidLime,
                    fontWeight = FontWeight.Black,
                    fontSize = 26.sp,
                    letterSpacing = 2.sp
                )
            }
        }

        // Neon DELETE Stamp Overlay (Left Swipe)
        if (deleteStampAlpha > 0.02f) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(24.dp)
                    .rotate(14f)
                    .alpha(deleteStampAlpha)
                    .border(3.dp, ElectricCoral, RoundedCornerShape(14.dp))
                    .background(ElectricCoral.copy(alpha = 0.2f), RoundedCornerShape(14.dp))
                    .padding(horizontal = 16.dp, vertical = 6.dp)
            ) {
                Text(
                    text = "DELETE",
                    color = ElectricCoral,
                    fontWeight = FontWeight.Black,
                    fontSize = 26.sp,
                    letterSpacing = 2.sp
                )
            }
        }

        // Measured Bottom Scrim + Photo Metadata
        Box(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        colors = listOf(Color.Transparent, Color.Black.copy(alpha = 0.85f))
                    )
                )
                .padding(20.dp)
        ) {
            Column {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    GlassStatPill(
                        text = formatStorageSize(photo.sizeMb),
                        accentColor = if (photo.sizeMb >= 100.0) BrightAmber else AcidLime
                    )
                    GlassStatPill(
                        text = photo.albumName,
                        accentColor = Color.White
                    )
                }
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = photo.title,
                    style = MaterialTheme.typography.titleLarge,
                    color = Color.White
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "\${photo.dateLabel} · \${photo.resolution}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color.White.copy(alpha = 0.78f)
                )
            }
        }
    }
}

@Composable
private fun BouncyDockButton(
    icon: ImageVector,
    contentDescription: String,
    tint: Color,
    size: Dp,
    isPrimary: Boolean = false,
    enabled: Boolean = true,
    onClick: () -> Unit
) {
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (isPressed) 0.86f else 1f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMedium
        ),
        label = "dockScale"
    )

    Surface(
        modifier = Modifier
            .size(size)
            .scale(scale)
            .alpha(if (enabled) 1f else 0.4f)
            .clickable(
                enabled = enabled,
                interactionSource = interactionSource,
                indication = null,
                onClick = onClick
            ),
        shape = CircleShape,
        color = if (isPrimary) tint.copy(alpha = 0.16f) else ElevatedCardSurface,
        border = BorderStroke(1.5.dp, tint.copy(alpha = if (isPrimary) 0.7f else 0.4f))
    ) {
        Box(contentAlignment = Alignment.Center) {
            Icon(
                imageVector = icon,
                contentDescription = contentDescription,
                tint = tint,
                modifier = Modifier.size(if (isPrimary) 30.dp else 22.dp)
            )
        }
    }
}

@Composable
private fun GlassStatPill(text: String, accentColor: Color) {
    Box(
        modifier = Modifier
            .clip(CircleShape)
            .background(GlassPillFill)
            .border(1.dp, SurfaceBorderSubtle, CircleShape)
            .padding(horizontal = 12.dp, vertical = 6.dp)
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelMedium,
            color = accentColor
        )
    }
}

@Composable
private fun AllCaughtUpEmptyState(
    trashedCount: Int,
    trashedMb: Double,
    onReviewTrash: () -> Unit,
    onBackToAlbums: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(28.dp))
            .background(ElevatedCardSurface)
            .border(1.dp, SurfaceBorderSubtle, RoundedCornerShape(28.dp))
            .padding(28.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(72.dp)
                .clip(CircleShape)
                .background(AcidLime.copy(alpha = 0.16f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Rounded.Verified,
                contentDescription = null,
                tint = AcidLime,
                modifier = Modifier.size(38.dp)
            )
        }
        Spacer(modifier = Modifier.height(16.dp))
        Text(
            text = "All Caught Up!",
            style = MaterialTheme.typography.headlineMedium,
            color = TextPrimary
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = "Camera roll is officially main-character clean. \${formatStorageSize(trashedMb)} queued in Trash.",
            style = MaterialTheme.typography.bodyMedium,
            color = TextSecondary,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(22.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp)
                .clip(CircleShape)
                .background(PrimaryCtaGradient)
                .clickable(onClick = onReviewTrash),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "Review Trash (\$trashedCount)",
                style = MaterialTheme.typography.titleMedium,
                color = Color.White
            )
        }
        Spacer(modifier = Modifier.height(10.dp))
        Text(
            text = "Pick Another Album",
            style = MaterialTheme.typography.labelLarge,
            color = TextSecondary,
            modifier = Modifier
                .clip(CircleShape)
                .clickable(onClick = onBackToAlbums)
                .padding(horizontal = 16.dp, vertical = 10.dp)
        )
    }
}
`,
  },
  {
    id: 'trash_review',
    fileName: 'TrashReviewScreen.kt',
    packagePath: 'com/vibeclean/app/ui/screens/TrashReviewScreen.kt',
    screenBinding: 'trash_review',
    description: 'Screen 3: Reclaimable hero banner, 3-column tap-to-restore grid with shrink/fade animation, and sticky MediaStore delete CTA.',
    code: `package com.vibeclean.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.DeleteForever
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vibeclean.app.model.PhotoItem
import com.vibeclean.app.model.VibeCleanUiState
import com.vibeclean.app.model.formatStorageSize
import com.vibeclean.app.ui.theme.AcidLime
import com.vibeclean.app.ui.theme.ElectricCoral
import com.vibeclean.app.ui.theme.ElevatedCardSurface
import com.vibeclean.app.ui.theme.GlassPillFill
import com.vibeclean.app.ui.theme.SurfaceBorderSubtle
import com.vibeclean.app.ui.theme.TextPrimary
import com.vibeclean.app.ui.theme.TextSecondary
import com.vibeclean.app.ui.theme.VoidBackground
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun TrashReviewScreen(
    uiState: VibeCleanUiState,
    onBack: () -> Unit,
    onRestorePhoto: (String) -> Unit,
    onRestoreAll: () -> Unit,
    onConfirmPermanentDelete: () -> Unit
) {
    val trashed = uiState.trashedPhotos

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(VoidBackground)
            .statusBarsPadding()
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Top Bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(
                        onClick = onBack,
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(ElevatedCardSurface)
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = "Back",
                            tint = TextPrimary
                        )
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Text(
                        text = "Trash Bin",
                        style = MaterialTheme.typography.titleLarge,
                        color = TextPrimary
                    )
                }

                TextButton(
                    onClick = onRestoreAll,
                    enabled = trashed.isNotEmpty()
                ) {
                    Text(
                        text = "Restore All",
                        style = MaterialTheme.typography.labelLarge,
                        color = if (trashed.isNotEmpty()) AcidLime else TextSecondary
                    )
                }
            }

            // Hero Banner
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 8.dp)
                    .clip(RoundedCornerShape(28.dp))
                    .background(
                        Brush.linearGradient(
                            colors = listOf(Color(0xFF2B1320), ElevatedCardSurface)
                        )
                    )
                    .border(1.dp, ElectricCoral.copy(alpha = 0.35f), RoundedCornerShape(28.dp))
                    .padding(20.dp)
            ) {
                Column {
                    Text(
                        text = "\${formatStorageSize(uiState.trashedMb)} Ready to Free",
                        style = MaterialTheme.typography.headlineMedium,
                        color = TextPrimary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = if (trashed.isEmpty()) {
                            "Zero photos queued. Swipe left in the deck to drop clutter here."
                        } else {
                            "\${trashed.size} photos queued · Tap any photo to restore back to Keep"
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondary
                    )
                }
            }

            // 3-Column Photo Grid
            LazyVerticalGrid(
                columns = GridCells.Fixed(3),
                contentPadding = PaddingValues(
                    start = 20.dp,
                    end = 20.dp,
                    top = 10.dp,
                    bottom = 112.dp
                ),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.weight(1f)
            ) {
                items(trashed, key = { it.id }) { photo ->
                    RestorableTrashTile(
                        photo = photo,
                        onRestored = { onRestorePhoto(photo.id) }
                    )
                }
            }
        }

        // Sticky Coral-Red Bottom Confirm Bar
        Box(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        colors = listOf(Color.Transparent, VoidBackground.copy(alpha = 0.96f), VoidBackground)
                    )
                )
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 18.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(58.dp)
                    .shadow(
                        elevation = if (trashed.isNotEmpty()) 16.dp else 0.dp,
                        shape = CircleShape,
                        ambientColor = ElectricCoral.copy(alpha = 0.5f),
                        spotColor = ElectricCoral.copy(alpha = 0.6f)
                    )
                    .clip(CircleShape)
                    .background(if (trashed.isNotEmpty()) ElectricCoral else ElevatedCardSurface)
                    .clickable(enabled = trashed.isNotEmpty()) {
                        // TODO: Trigger Android MediaStore.createDeleteRequest()
                        // Example (API 30+):
                        // val uris = trashed.mapNotNull { it.contentUri }
                        // val intentSender = MediaStore.createDeleteRequest(context.contentResolver, uris).intentSender
                        // deleteLauncher.launch(IntentSenderRequest.Builder(intentSender).build())
                        onConfirmPermanentDelete()
                    },
                contentAlignment = Alignment.Center
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Rounded.DeleteForever,
                        contentDescription = null,
                        tint = if (trashed.isNotEmpty()) Color.White else TextSecondary,
                        modifier = Modifier.size(22.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = if (trashed.isNotEmpty()) {
                            "Permanently Delete \${trashed.size} Photos"
                        } else {
                            "Trash Bin is Empty"
                        },
                        style = MaterialTheme.typography.titleMedium,
                        color = if (trashed.isNotEmpty()) Color.White else TextSecondary,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }
        }
    }
}

@Composable
private fun RestorableTrashTile(
    photo: PhotoItem,
    onRestored: () -> Unit
) {
    val scope = rememberCoroutineScope()
    var visible by remember(photo.id) { mutableStateOf(true) }

    AnimatedVisibility(
        visible = visible,
        exit = scaleOut(targetScale = 0.65f, animationSpec = tween(220)) +
            fadeOut(animationSpec = tween(200))
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(0.85f)
                .clip(RoundedCornerShape(18.dp))
                .background(Brush.linearGradient(photo.placeholderColors))
                .border(1.dp, SurfaceBorderSubtle, RoundedCornerShape(18.dp))
                .clickable {
                    scope.launch {
                        visible = false
                        delay(220)
                        onRestored()
                    }
                }
        ) {
            // TODO: Replace gradient box with Coil AsyncImage(model = photo.contentUri, contentScale = ContentScale.Crop)
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(6.dp)
                    .size(26.dp)
                    .clip(CircleShape)
                    .background(GlassPillFill),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.Restore,
                    contentDescription = "Restore to Keep",
                    tint = AcidLime,
                    modifier = Modifier.size(15.dp)
                )
            }

            Box(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(6.dp)
                    .clip(CircleShape)
                    .background(Color.Black.copy(alpha = 0.65f))
                    .padding(horizontal = 7.dp, vertical = 2.dp)
            ) {
                Text(
                    text = formatStorageSize(photo.sizeMb),
                    style = MaterialTheme.typography.labelMedium,
                    color = Color.White
                )
            }
        }
    }
}
`,
  },
  {
    id: 'main_activity',
    fileName: 'MainActivity.kt',
    packagePath: 'com/vibeclean/app/MainActivity.kt',
    description: 'Edge-to-edge MainActivity entry point, permission TODO hook, and Gradle dependency checklist.',
    code: `package com.vibeclean.app

import android.graphics.Color as AndroidColor
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.vibeclean.app.navigation.VibeCleanNavHost
import com.vibeclean.app.ui.theme.VibeCleanTheme
import com.vibeclean.app.ui.theme.VoidBackground

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT)
        )

        // TODO: Request runtime permissions before querying MediaStore:
        // Android 13+ (API 33+): Manifest.permission.READ_MEDIA_IMAGES & READ_MEDIA_VIDEO
        // Android 10-12: Manifest.permission.READ_EXTERNAL_STORAGE

        setContent {
            VibeCleanTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = VoidBackground
                ) {
                    VibeCleanNavHost()
                }
            }
        }
    }
}

/*
 * Standard dependencies for app/build.gradle.kts (no third-party swipe libraries required):
 *
 * implementation(platform("androidx.compose:compose-bom:2025.02.00"))
 * implementation("androidx.compose.ui:ui")
 * implementation("androidx.compose.foundation:foundation")
 * implementation("androidx.compose.material3:material3")
 * implementation("androidx.compose.material:material-icons-extended")
 * implementation("androidx.navigation:navigation-compose:2.8.8")
 * implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
 * // Optional for loading MediaStore Uris:
 * // implementation("io.coil-kt.coil3:coil-compose:3.1.0")
 */
`,
  },
];
