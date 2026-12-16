package com.vibeclean.app.domain.usecase

import com.vibeclean.app.domain.model.AlbumFolder
import com.vibeclean.app.domain.model.DateFilter
import com.vibeclean.app.domain.model.MonthOption
import com.vibeclean.app.domain.model.PhotoItem
import com.vibeclean.app.domain.model.YearOption
import com.vibeclean.app.domain.model.matches

data class FilteredLibrarySnapshot(
    val matchingPhotos: List<PhotoItem>,
    val matchingTotalMb: Double,
    val albums: List<AlbumFolder>,
    val years: List<YearOption>,
    val months: List<MonthOption>
)

class FilterPhotosUseCase {
    fun buildSnapshot(
        allPhotos: List<PhotoItem>,
        keptIds: Set<Long>,
        trashedIds: Set<Long>,
        dateFilter: DateFilter
    ): FilteredLibrarySnapshot {
        val unsorted = ArrayList<PhotoItem>(allPhotos.size)
        val matching = ArrayList<PhotoItem>()
        var matchingMb = 0.0

        val yearCounts = HashMap<Int, Int>()
        val monthCounts = HashMap<Long, Int>()
        val albumMap = LinkedHashMap<String, MutableAlbumAccumulator>()

        for (photo in allPhotos) {
            if (photo.id in keptIds || photo.id in trashedIds) continue
            unsorted.add(photo)

            if (photo.year > 0) {
                yearCounts[photo.year] = (yearCounts[photo.year] ?: 0) + 1
                val ymKey = (photo.year.toLong() shl 4) or photo.month.toLong()
                monthCounts[ymKey] = (monthCounts[ymKey] ?: 0) + 1
            }

            if (dateFilter.matches(photo)) {
                matching.add(photo)
                matchingMb += photo.sizeMb
                val acc = albumMap.getOrPut(photo.albumId) {
                    MutableAlbumAccumulator(
                        id = photo.albumId,
                        name = photo.albumName,
                        coverUri = photo.contentUri
                    )
                }
                acc.count++
                acc.totalMb += photo.sizeMb
            }
        }

        val albums = albumMap.values
            .map {
                AlbumFolder(
                    id = it.id,
                    name = it.name,
                    photoCount = it.count,
                    totalMb = it.totalMb,
                    coverUri = it.coverUri
                )
            }
            .sortedByDescending { it.photoCount }

        val years = yearCounts.entries
            .map { (year, count) -> YearOption(year = year, photoCount = count) }
            .sortedByDescending { it.year }

        val months = monthCounts.entries
            .map { (key, count) ->
                val year = (key shr 4).toInt()
                val month = (key and 0xF).toInt()
                MonthOption(year = year, month = month, photoCount = count)
            }
            .sortedWith(compareByDescending<MonthOption> { it.year }.thenByDescending { it.month })

        return FilteredLibrarySnapshot(
            matchingPhotos = matching,
            matchingTotalMb = matchingMb,
            albums = albums,
            years = years,
            months = months
        )
    }

    fun buildDeckIds(
        matchingPhotos: List<PhotoItem>,
        selectedAlbumId: String?
    ): List<Long> {
        if (selectedAlbumId == null) {
            return matchingPhotos.map { it.id }
        }
        return matchingPhotos
            .filter { it.albumId == selectedAlbumId }
            .map { it.id }
    }

    private class MutableAlbumAccumulator(
        val id: String,
        val name: String,
        val coverUri: android.net.Uri
    ) {
        var count: Int = 0
        var totalMb: Double = 0.0
    }
}
