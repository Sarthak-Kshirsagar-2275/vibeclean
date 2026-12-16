package com.vibeclean.app.data.media

import android.content.ContentResolver
import android.content.ContentUris
import android.provider.MediaStore
import com.vibeclean.app.data.local.KeptPhotosStore
import com.vibeclean.app.domain.model.PhotoItem
import com.vibeclean.app.domain.repository.PhotoRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.time.Instant
import java.time.ZoneId

class MediaStorePhotoRepository(
    private val contentResolver: ContentResolver,
    private val keptPhotosStore: KeptPhotosStore
) : PhotoRepository {

    override suspend fun loadAllPhotos(): List<PhotoItem> = withContext(Dispatchers.IO) {
        val photos = ArrayList<PhotoItem>(256)
        val collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI
        val zoneId = ZoneId.systemDefault()

        val projection = arrayOf(
            MediaStore.Images.Media._ID,
            MediaStore.Images.Media.DISPLAY_NAME,
            MediaStore.Images.Media.BUCKET_ID,
            MediaStore.Images.Media.BUCKET_DISPLAY_NAME,
            MediaStore.Images.Media.SIZE,
            MediaStore.Images.Media.DATE_TAKEN,
            MediaStore.Images.Media.DATE_ADDED,
            MediaStore.Images.Media.WIDTH,
            MediaStore.Images.Media.HEIGHT,
            MediaStore.Images.Media.IS_FAVORITE
        )

        val selection = "${MediaStore.Images.Media.IS_TRASHED} = 0 AND ${MediaStore.Images.Media.SIZE} > 0"
        val sortOrder = "${MediaStore.Images.Media.DATE_ADDED} DESC"

        try {
            contentResolver.query(
                collection,
                projection,
                selection,
                null,
                sortOrder
            )?.use { cursor ->
                val idCol = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID)
                val nameCol = cursor.getColumnIndex(MediaStore.Images.Media.DISPLAY_NAME)
                val bucketIdCol = cursor.getColumnIndex(MediaStore.Images.Media.BUCKET_ID)
                val bucketNameCol = cursor.getColumnIndex(MediaStore.Images.Media.BUCKET_DISPLAY_NAME)
                val sizeCol = cursor.getColumnIndex(MediaStore.Images.Media.SIZE)
                val dateTakenCol = cursor.getColumnIndex(MediaStore.Images.Media.DATE_TAKEN)
                val dateAddedCol = cursor.getColumnIndex(MediaStore.Images.Media.DATE_ADDED)
                val widthCol = cursor.getColumnIndex(MediaStore.Images.Media.WIDTH)
                val heightCol = cursor.getColumnIndex(MediaStore.Images.Media.HEIGHT)
                val favCol = cursor.getColumnIndex(MediaStore.Images.Media.IS_FAVORITE)

                while (cursor.moveToNext()) {
                    val id = cursor.getLong(idCol)
                    val fileName = if (nameCol >= 0) cursor.getString(nameCol) ?: "Photo_$id" else "Photo_$id"
                    val bucketId = if (bucketIdCol >= 0) cursor.getString(bucketIdCol) ?: "unknown" else "unknown"
                    val bucketName = if (bucketNameCol >= 0) {
                        cursor.getString(bucketNameCol)?.takeIf { it.isNotBlank() } ?: "Other"
                    } else {
                        "Other"
                    }
                    val sizeBytes = if (sizeCol >= 0) cursor.getLong(sizeCol) else 0L
                    val rawDateTaken = if (dateTakenCol >= 0) cursor.getLong(dateTakenCol) else 0L
                    val rawDateAdded = if (dateAddedCol >= 0) cursor.getLong(dateAddedCol) else 0L
                    val timestampMillis = if (rawDateTaken > 0L) rawDateTaken else rawDateAdded * 1000L
                    val width = if (widthCol >= 0) cursor.getInt(widthCol) else 0
                    val height = if (heightCol >= 0) cursor.getInt(heightCol) else 0
                    val isFavorite = favCol >= 0 && cursor.getInt(favCol) == 1

                    val localDate = if (timestampMillis > 0L) {
                        Instant.ofEpochMilli(timestampMillis).atZone(zoneId).toLocalDate()
                    } else {
                        null
                    }

                    val contentUri = ContentUris.withAppendedId(collection, id).toString()
                    val cleanTitle = fileName.substringBeforeLast('.')
                    val resolution = if (width > 0 && height > 0) "$width × $height" else "Photo"

                    photos.add(
                        PhotoItem(
                            id = id,
                            contentUri = contentUri,
                            title = cleanTitle,
                            fileName = fileName,
                            albumId = bucketId,
                            albumName = bucketName,
                            dateTakenMillis = timestampMillis,
                            year = localDate?.year ?: 0,
                            month = localDate?.monthValue ?: 0,
                            epochDay = localDate?.toEpochDay() ?: 0L,
                            sizeBytes = sizeBytes,
                            resolution = resolution,
                            isFavorite = isFavorite
                        )
                    )
                }
            }
        } catch (_: SecurityException) {
            return@withContext emptyList()
        } catch (_: IllegalArgumentException) {
            return@withContext emptyList()
        }

        photos.sortByDescending { it.dateTakenMillis }
        photos
    }

    override fun loadKeptIds(): Set<Long> = keptPhotosStore.loadKeptIds()

    override fun saveKeptIds(ids: Set<Long>) = keptPhotosStore.saveKeptIds(ids)

    override fun loadDeletedCount(): Int = keptPhotosStore.loadDeletedCount()

    override fun loadFreedMb(): Double = keptPhotosStore.loadFreedMb()

    override fun saveDeletedStats(deletedCount: Int, freedMb: Double) =
        keptPhotosStore.saveDeletedStats(deletedCount, freedMb)
}
