package com.vibeclean.app.data.local

import android.content.Context

class KeptPhotosStore(context: Context) {
    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun loadKeptIds(): Set<Long> {
        val raw = prefs.getStringSet(KEY_KEPT_IDS, emptySet()) ?: emptySet()
        return raw.mapNotNull { it.toLongOrNull() }.toSet()
    }

    fun saveKeptIds(ids: Set<Long>) {
        prefs.edit()
            .putStringSet(KEY_KEPT_IDS, ids.map { it.toString() }.toSet())
            .apply()
    }

    companion object {
        private const val PREFS_NAME = "vibeclean_kept_photos"
        private const val KEY_KEPT_IDS = "kept_photo_ids"
    }
}
