package com.vibeclean.app.presentation.navigation

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.provider.MediaStore
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContentTransitionScope
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.vibeclean.app.presentation.screens.AlbumPickerScreen
import com.vibeclean.app.presentation.screens.PermissionGateScreen
import com.vibeclean.app.presentation.screens.SwipeDeckScreen
import com.vibeclean.app.presentation.screens.TrashReviewScreen
import com.vibeclean.app.presentation.state.VibeCleanViewModel

object VibeCleanRoute {
    const val ALBUM_PICKER = "album_picker"
    const val SWIPE_DECK = "swipe_deck"
    const val TRASH_REVIEW = "trash_review"
}

private fun hasMediaAccess(context: Context): Boolean {
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        val full = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.READ_MEDIA_IMAGES
        ) == PackageManager.PERMISSION_GRANTED
        if (full) return true

        Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE &&
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED
            ) == PackageManager.PERMISSION_GRANTED
    } else {
        ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.READ_EXTERNAL_STORAGE
        ) == PackageManager.PERMISSION_GRANTED
    }
}

private fun requiredMediaPermissions(): Array<String> {
    return when {
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE -> arrayOf(
            Manifest.permission.READ_MEDIA_IMAGES,
            Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED
        )
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU -> arrayOf(
            Manifest.permission.READ_MEDIA_IMAGES
        )
        else -> arrayOf(
            Manifest.permission.READ_EXTERNAL_STORAGE
        )
    }
}

@Composable
fun VibeCleanNavHost(
    navController: NavHostController = rememberNavController(),
    viewModel: VibeCleanViewModel = viewModel()
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val uiState by viewModel.uiState.collectAsState()

    var mediaAccessGranted by remember { mutableStateOf(hasMediaAccess(context)) }
    var pendingDeleteIds by remember { mutableStateOf<Set<Long>>(emptySet()) }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) {
        mediaAccessGranted = hasMediaAccess(context)
        if (mediaAccessGranted) {
            viewModel.refreshPhotos()
        }
    }

    val deleteIntentLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartIntentSenderForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK && pendingDeleteIds.isNotEmpty()) {
            viewModel.onSystemDeleteConfirmed(pendingDeleteIds)
        }
        pendingDeleteIds = emptySet()
    }

    val favoriteIntentLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartIntentSenderForResult()
    ) { }

    LaunchedEffect(mediaAccessGranted) {
        if (mediaAccessGranted) {
            viewModel.refreshPhotos()
        }
    }

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                val updated = hasMediaAccess(context)
                if (updated != mediaAccessGranted) {
                    mediaAccessGranted = updated
                    if (updated) {
                        viewModel.refreshPhotos()
                    }
                }
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    if (!mediaAccessGranted) {
        PermissionGateScreen(
            onGrantAccess = { permissionLauncher.launch(requiredMediaPermissions()) }
        )
        return
    }

    fun launchSystemDelete() {
        val trashed = uiState.trashedPhotos
        if (trashed.isEmpty()) return
        val uris = trashed.map { it.contentUri }
        pendingDeleteIds = trashed.map { it.id }.toSet()
        val pendingIntent = MediaStore.createDeleteRequest(context.contentResolver, uris)
        deleteIntentLauncher.launch(
            IntentSenderRequest.Builder(pendingIntent.intentSender).build()
        )
    }

    fun launchSystemFavorite(photoId: Long) {
        val uri = viewModel.photoUriFor(photoId)
        viewModel.favoriteAndKeep(photoId)
        if (uri == null) return
        val pendingIntent = MediaStore.createFavoriteRequest(
            context.contentResolver,
            listOf(uri),
            true
        )
        favoriteIntentLauncher.launch(
            IntentSenderRequest.Builder(pendingIntent.intentSender).build()
        )
    }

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
                onSelectDateFilter = viewModel::setDateFilter,
                onAlbumClick = { albumId ->
                    viewModel.openAlbum(albumId)
                    navController.navigate(VibeCleanRoute.SWIPE_DECK)
                },
                onStartSwiping = {
                    viewModel.openAlbum(null)
                    navController.navigate(VibeCleanRoute.SWIPE_DECK)
                },
                onOpenTrash = { navController.navigate(VibeCleanRoute.TRASH_REVIEW) }
            )
        }

        composable(VibeCleanRoute.SWIPE_DECK) {
            SwipeDeckScreen(
                uiState = uiState,
                onBack = {
                    viewModel.refreshLibrarySummary()
                    navController.popBackStack()
                },
                onOpenTrash = { navController.navigate(VibeCleanRoute.TRASH_REVIEW) },
                onSwipeLeft = viewModel::swipeLeftDelete,
                onSwipeRight = viewModel::swipeRightKeep,
                onFavorite = ::launchSystemFavorite,
                onUndo = { viewModel.undoLastSwipe() }
            )
        }

        composable(VibeCleanRoute.TRASH_REVIEW) {
            TrashReviewScreen(
                uiState = uiState,
                onBack = { navController.popBackStack() },
                onRestorePhoto = viewModel::restoreFromTrash,
                onRestoreAll = viewModel::restoreAllFromTrash,
                onConfirmPermanentDelete = ::launchSystemDelete
            )
        }
    }
}
