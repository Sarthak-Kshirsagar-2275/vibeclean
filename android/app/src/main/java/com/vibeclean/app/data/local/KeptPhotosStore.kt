package com.vibeclean.app.data.local

import android.content.Context

class KeptPhotosStore(context: Context) {
    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    private val lock = Any()

    fun loadKeptIds(): Set<Long> = synchronized(lock) {
        val raw = prefs.getStringSet(KEY_KEPT_IDS, emptySet()) ?: emptySet()
        raw.mapNotNull { it.toLongOrNull() }.toSet()
    }

    fun saveKeptIds(ids: Set<Long>) = synchronized(lock) {
        prefs.edit()
            .putStringSet(KEY_KEPT_IDS, ids.map { it.toString() }.toSet())
            .apply()
    }

    fun loadDeletedCount(): Int = synchronized(lock) {
        prefs.getInt(KEY_DELETED_COUNT, 0)
    }

    fun loadFreedMb(): Double = synchronized(lock) {
        java.lang.Double.longBitsToDouble(
            prefs.getLong(KEY_FREED_MB_BITS, java.lang.Double.doubleToRawLongBits(0.0))
        )
    }

    fun saveDeletedStats(deletedCount: Int, freedMb: Double) = synchronized(lock) {
        prefs.edit()
            .putInt(KEY_DELETED_COUNT, deletedCount)
            .putLong(KEY_FREED_MB_BITS, java.lang.Double.doubleToRawLongBits(freedMb))
            .apply()
    }

    companion object {
        private const val PREFS_NAME = "vibeclean_kept_photos"
        private const val KEY_KEPT_IDS = "kept_photo_ids"
        private const val KEY_DELETED_COUNT = "permanently_deleted_count"
        private const val KEY_FREED_MB_BITS = "permanently_freed_mb_bits"
    }
}
