package com.vibeclean.app.domain.usecase

import com.vibeclean.app.domain.model.DateFilter
import com.vibeclean.app.domain.model.PhotoItem
import com.vibeclean.app.domain.model.formatStorageSize
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class FilterPhotosUseCaseTest {

    private val useCase = FilterPhotosUseCase()

    private fun photo(
        id: Long,
        albumId: String = "cam",
        albumName: String = "Camera",
        year: Int = 2026,
        month: Int = 5,
        epochDay: Long = 20580L,
        sizeMb: Double = 4.0
    ): PhotoItem {
        return PhotoItem(
            id = id,
            contentUri = "content://media/external/images/media/$id",
            title = "IMG_$id",
            fileName = "IMG_$id.jpg",
            albumId = albumId,
            albumName = albumName,
            dateTakenMillis = 1_700_000_000_000L,
            year = year,
            month = month,
            epochDay = epochDay,
            sizeBytes = (sizeMb * 1024.0 * 1024.0).toLong(),
            resolution = "4000 × 3000"
        )
    }

    @Test
    fun buildSnapshot_excludesKeptAndTrashed_andAggregatesAlbums() {
        val photos = listOf(
            photo(id = 1, albumId = "cam", albumName = "Camera", sizeMb = 5.0),
            photo(id = 2, albumId = "cam", albumName = "Camera", sizeMb = 3.0),
            photo(id = 3, albumId = "ss", albumName = "Screenshots", sizeMb = 2.0),
            photo(id = 4, albumId = "ss", albumName = "Screenshots", sizeMb = 10.0)
        )

        val snapshot = useCase.buildSnapshot(
            allPhotos = photos,
            keptIds = setOf(2L),
            trashedIds = setOf(4L),
            dateFilter = DateFilter.All
        )

        assertEquals(listOf(1L, 3L), snapshot.matchingPhotos.map { it.id })
        assertEquals(7.0, snapshot.matchingTotalMb, 0.01)
        assertEquals(2, snapshot.albums.size)
        assertEquals(1, snapshot.albums[0].photoCount)
    }

    @Test
    fun buildSnapshot_filtersByMonthYearAndCustomRange() {
        val photos = listOf(
            photo(id = 1, year = 2025, month = 12, epochDay = 20430L),
            photo(id = 2, year = 2026, month = 1, epochDay = 20460L),
            photo(id = 3, year = 2026, month = 2, epochDay = 20490L)
        )

        val year2026 = useCase.buildSnapshot(photos, emptySet(), emptySet(), DateFilter.SpecificYear(2026))
        assertEquals(listOf(2L, 3L), year2026.matchingPhotos.map { it.id })

        val jan2026 = useCase.buildSnapshot(photos, emptySet(), emptySet(), DateFilter.SpecificMonth(2026, 1))
        assertEquals(listOf(2L), jan2026.matchingPhotos.map { it.id })

        val range = useCase.buildSnapshot(
            photos,
            emptySet(),
            emptySet(),
            DateFilter.CustomRange(20425L, 20465L)
        )
        assertEquals(listOf(1L, 2L), range.matchingPhotos.map { it.id })
    }

    @Test
    fun buildDeckIds_filtersByAlbumWhenSelected() {
        val photos = listOf(
            photo(id = 1, albumId = "cam"),
            photo(id = 2, albumId = "ss"),
            photo(id = 3, albumId = "cam")
        )

        assertEquals(listOf(1L, 2L, 3L), useCase.buildDeckIds(photos, null))
        assertEquals(listOf(1L, 3L), useCase.buildDeckIds(photos, "cam"))
        assertTrue(useCase.buildDeckIds(photos, "missing").isEmpty())
    }

    @Test
    fun formatStorageSize_formatsZeroMbAndGb() {
        assertEquals("0 MB", formatStorageSize(0.0))
        assertEquals("4.5 MB", formatStorageSize(4.5))
        assertEquals("25 MB", formatStorageSize(25.2))
        assertEquals("1.5 GB", formatStorageSize(1536.0))
    }
}
