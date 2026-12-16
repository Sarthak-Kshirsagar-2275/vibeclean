# VibeClean

An offline-first Android camera roll cleaner built with Kotlin, Jetpack Compose, and Material 3. Swipe through your photos by album or date range to keep favorites, queue clutter in Trash, and reclaim device storage safely.

## Features

- **100% Offline & Private**: No `INTERNET` permission—your photos never leave your device.
- **Swipe Deck**: Swipe right to Keep, swipe left to Trash, Favorite directly via Android `MediaStore`, or Undo your last swipe.
- **Smart Filtering**: Filter unsorted photos by Album, Month, Year, or Custom Date Range.
- **Safe Trash Review**: Review queued deletions, inspect full-size previews, restore individual or all photos, and confirm permanent deletion through Android's system `MediaStore.createDeleteRequest` dialog.

## Project Structure

- `android/` — Native Kotlin + Jetpack Compose Android application (`com.vibeclean.app`)
- `ui-ux/` — Interactive React + Vite UI/UX design prototype

## Building the Android App

```bash
cd android
./gradlew assembleDebug
```

Run unit tests:

```bash
cd android
./gradlew testDebugUnitTest
```

## License

Licensed under the [MIT License](LICENSE).
