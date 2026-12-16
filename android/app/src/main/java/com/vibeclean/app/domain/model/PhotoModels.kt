package com.vibeclean.app.domain.model

import android.net.Uri
import java.time.Instant
import java.time.Month
import java.time.YearMonth
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.format.TextStyle
import java.util.Locale

sealed interface DateFilter {
    data object All : DateFilter
    data class SpecificMonth(val year: Int, val month: Int) : DateFilter
    data class SpecificYear(val year: Int) : DateFilter
    data class CustomRange(val startEpochDay: Long, val endEpochDay: Long) : DateFilter
}

enum class SwipeDecision {
    KEPT,
    FAVORITED,
    TRASHED
}

data class PhotoItem(
    val id: Long,
    val contentUri: Uri,
    val title: String,
    val fileName: String,
    val albumId: String,
    val albumName: String,
    val dateTakenMillis: Long,
    val year: Int,
    val month: Int,
    val epochDay: Long,
    val sizeBytes: Long,
    val resolution: String,
    val isFavorite: Boolean = false
) {
    val sizeMb: Double
        get() = sizeBytes / (1024.0 * 1024.0)

    fun formattedDate(): String {
        if (dateTakenMillis <= 0L) return "Unknown date"
        return Instant.ofEpochMilli(dateTakenMillis)
            .atZone(ZoneId.systemDefault())
            .format(DISPLAY_DATE_FORMATTER)
    }

    companion object {
        private val DISPLAY_DATE_FORMATTER: DateTimeFormatter =
            DateTimeFormatter.ofPattern("MMM d, yyyy · h:mm a", Locale.getDefault())
    }
}

data class AlbumFolder(
    val id: String,
    val name: String,
    val photoCount: Int,
    val totalMb: Double,
    val coverUri: Uri?
)

data class YearOption(
    val year: Int,
    val photoCount: Int
)

data class MonthOption(
    val year: Int,
    val month: Int,
    val photoCount: Int
) {
    val label: String
        get() {
            val monthName = Month.of(month).getDisplayName(TextStyle.FULL, Locale.getDefault())
            return "$monthName $year"
        }
}

data class SwipeActionRecord(
    val photoId: Long,
    val decision: SwipeDecision
)

data class VibeCleanUiState(
    val isLoading: Boolean = true,
    val dateFilter: DateFilter = DateFilter.All,
    val selectedAlbumId: String? = null,
    val activeAlbumName: String? = null,
    val matchingPhotoCount: Int = 0,
    val totalReclaimableMb: Double = 0.0,
    val visibleAlbums: List<AlbumFolder> = emptyList(),
    val availableYears: List<YearOption> = emptyList(),
    val availableMonths: List<MonthOption> = emptyList(),
    val visibleDeck: List<PhotoItem> = emptyList(),
    val remainingDeckCount: Int = 0,
    val keptCount: Int = 0,
    val trashedPhotos: List<PhotoItem> = emptyList(),
    val trashedCount: Int = 0,
    val trashedMb: Double = 0.0,
    val canUndo: Boolean = false,
    val permanentlyDeletedCount: Int = 0,
    val permanentlyFreedMb: Double = 0.0
)

fun DateFilter.matches(photo: PhotoItem): Boolean {
    return when (this) {
        is DateFilter.All -> true
        is DateFilter.SpecificMonth -> photo.year == year && photo.month == month
        is DateFilter.SpecificYear -> photo.year == year
        is DateFilter.CustomRange -> photo.epochDay in startEpochDay..endEpochDay
    }
}

fun DateFilter.displayLabel(): String {
    return when (this) {
        is DateFilter.All -> "All Photos"
        is DateFilter.SpecificMonth -> {
            val shortMonth = YearMonth.of(year, month)
                .month
                .getDisplayName(TextStyle.SHORT, Locale.getDefault())
            "$shortMonth $year"
        }
        is DateFilter.SpecificYear -> "$year"
        is DateFilter.CustomRange -> {
            val fmt = DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.getDefault())
            val start = java.time.LocalDate.ofEpochDay(startEpochDay)
            val end = java.time.LocalDate.ofEpochDay(endEpochDay)
            "${start.format(fmt)} – ${end.format(fmt)}"
        }
    }
}

fun utcMillisToEpochDay(millis: Long): Long {
    return Instant.ofEpochMilli(millis).atZone(ZoneId.of("UTC")).toLocalDate().toEpochDay()
}

fun epochDayToUtcMillis(epochDay: Long): Long {
    return java.time.LocalDate.ofEpochDay(epochDay)
        .atStartOfDay(ZoneId.of("UTC"))
        .toInstant()
        .toEpochMilli()
}

fun formatStorageSize(mb: Double): String {
    if (mb <= 0.0) return "0 MB"
    return if (mb >= 1024.0) {
        String.format(Locale.getDefault(), "%.1f GB", mb / 1024.0)
    } else if (mb >= 10.0) {
        String.format(Locale.getDefault(), "%.0f MB", mb)
    } else {
        String.format(Locale.getDefault(), "%.1f MB", mb)
    }
}
