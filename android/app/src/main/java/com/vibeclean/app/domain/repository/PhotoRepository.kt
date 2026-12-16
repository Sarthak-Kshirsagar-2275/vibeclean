package com.vibeclean.app.domain.repository

import com.vibeclean.app.domain.model.PhotoItem

interface PhotoRepository {
    suspend fun loadAllPhotos(): List<PhotoItem>
    fun loadKeptIds(): Set<Long>
    fun saveKeptIds(ids: Set<Long>)
    fun loadDeletedCount(): Int
    fun loadFreedMb(): Double
    fun saveDeletedStats(deletedCount: Int, freedMb: Double)
}
