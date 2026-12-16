package com.vibeclean.app.presentation.screens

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
import androidx.compose.material.icons.rounded.CheckCircleOutline
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteForever
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import coil3.compose.AsyncImage
import coil3.request.ImageRequest
import com.vibeclean.app.domain.model.PhotoItem
import com.vibeclean.app.domain.model.VibeCleanUiState
import com.vibeclean.app.domain.model.formatStorageSize
import com.vibeclean.app.presentation.theme.AcidLime
import com.vibeclean.app.presentation.theme.ElectricCoral
import com.vibeclean.app.presentation.theme.ElevatedCardSurface
import com.vibeclean.app.presentation.theme.GlassPillFill
import com.vibeclean.app.presentation.theme.SurfaceBorderSubtle
import com.vibeclean.app.presentation.theme.TextPrimary
import com.vibeclean.app.presentation.theme.TextSecondary
import com.vibeclean.app.presentation.theme.VoidBackground
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun TrashReviewScreen(
    uiState: VibeCleanUiState,
    onBack: () -> Unit,
    onRestorePhoto: (Long) -> Unit,
    onRestoreAll: () -> Unit,
    onConfirmPermanentDelete: () -> Unit
) {
    val trashed = uiState.trashedPhotos
    var previewPhoto by remember { mutableStateOf<PhotoItem?>(null) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(VoidBackground)
            .statusBarsPadding()
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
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
                            .size(48.dp)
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
                        text = "${formatStorageSize(uiState.trashedMb)} Ready to Free",
                        style = MaterialTheme.typography.headlineMedium,
                        color = TextPrimary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = when {
                            trashed.isNotEmpty() ->
                                "${trashed.size} photos queued · Tap a photo to preview, or ↺ to restore"
                            uiState.permanentlyFreedMb > 0.0 ->
                                "Clean sweep! ${formatStorageSize(uiState.permanentlyFreedMb)} permanently freed this session."
                            else ->
                                "Zero photos queued. Swipe left in the deck to drop clutter here."
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondary
                    )
                }
            }

            if (trashed.isEmpty()) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .padding(horizontal = 32.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(
                            imageVector = Icons.Rounded.CheckCircleOutline,
                            contentDescription = null,
                            tint = AcidLime,
                            modifier = Modifier.size(48.dp)
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = "Nothing in Trash",
                            style = MaterialTheme.typography.titleMedium,
                            color = TextPrimary
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Head back to the Swipe Deck to clear out duplicates and blurry shots.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TextSecondary,
                            textAlign = TextAlign.Center
                        )
                    }
                }
            } else {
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
                            onPreview = { previewPhoto = photo },
                            onRestored = { onRestorePhoto(photo.id) }
                        )
                    }
                }
            }
        }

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
                    .clickable(enabled = trashed.isNotEmpty(), onClick = onConfirmPermanentDelete),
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
                            "Permanently Delete ${trashed.size} ${if (trashed.size == 1) "Photo" else "Photos"}"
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

    previewPhoto?.let { photo ->
        TrashPreviewDialog(
            photo = photo,
            onDismiss = { previewPhoto = null },
            onRestore = {
                previewPhoto = null
                onRestorePhoto(photo.id)
            }
        )
    }
}

@Composable
private fun TrashPreviewDialog(
    photo: PhotoItem,
    onDismiss: () -> Unit,
    onRestore: () -> Unit
) {
    val context = LocalContext.current
    val previewRequest = remember(photo.contentUri) {
        ImageRequest.Builder(context)
            .data(photo.contentUri)
            .size(1200)
            .build()
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .clip(RoundedCornerShape(28.dp))
                .background(ElevatedCardSurface)
                .border(1.dp, SurfaceBorderSubtle, RoundedCornerShape(28.dp))
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = photo.title,
                        style = MaterialTheme.typography.titleMedium,
                        color = TextPrimary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = "${formatStorageSize(photo.sizeMb)} · ${photo.resolution}",
                        style = MaterialTheme.typography.labelMedium,
                        color = TextSecondary
                    )
                }
                IconButton(
                    onClick = onDismiss,
                    modifier = Modifier.size(48.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Close preview",
                        tint = TextSecondary
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            AsyncImage(
                model = previewRequest,
                contentDescription = photo.title,
                contentScale = ContentScale.Fit,
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(0.85f)
                    .clip(RoundedCornerShape(20.dp))
                    .background(VoidBackground)
            )

            Spacer(modifier = Modifier.height(14.dp))

            Button(
                onClick = onRestore,
                colors = ButtonDefaults.buttonColors(
                    containerColor = AcidLime,
                    contentColor = Color(0xFF071A10)
                ),
                shape = CircleShape,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Restore,
                    contentDescription = null,
                    modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Restore to Keep",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

@Composable
private fun RestorableTrashTile(
    photo: PhotoItem,
    onPreview: () -> Unit,
    onRestored: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var visible by remember(photo.id) { mutableStateOf(true) }
    var isRestoring by remember(photo.id) { mutableStateOf(false) }
    val thumbRequest = remember(photo.contentUri) {
        ImageRequest.Builder(context)
            .data(photo.contentUri)
            .size(300)
            .build()
    }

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
                .background(ElevatedCardSurface)
                .border(1.dp, SurfaceBorderSubtle, RoundedCornerShape(18.dp))
                .clickable(onClick = onPreview)
        ) {
            AsyncImage(
                model = thumbRequest,
                contentDescription = photo.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )

            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(4.dp)
                    .size(34.dp)
                    .clip(CircleShape)
                    .background(GlassPillFill)
                    .clickable(enabled = !isRestoring) {
                        isRestoring = true
                        scope.launch {
                            visible = false
                            delay(220)
                            onRestored()
                        }
                    },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.Restore,
                    contentDescription = "Restore to Keep",
                    tint = AcidLime,
                    modifier = Modifier.size(18.dp)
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
