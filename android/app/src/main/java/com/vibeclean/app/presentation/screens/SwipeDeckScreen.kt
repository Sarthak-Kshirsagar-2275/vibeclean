package com.vibeclean.app.presentation.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutLinearInEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Undo
import androidx.compose.material.icons.rounded.AspectRatio
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FitScreen
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import coil3.SingletonImageLoader
import coil3.compose.AsyncImage
import coil3.request.ImageRequest
import coil3.request.crossfade
import com.vibeclean.app.domain.model.DateFilter
import com.vibeclean.app.domain.model.PhotoItem
import com.vibeclean.app.domain.model.SwipeActionRecord
import com.vibeclean.app.domain.model.SwipeDecision
import com.vibeclean.app.domain.model.VibeCleanUiState
import com.vibeclean.app.domain.model.displayLabel
import com.vibeclean.app.domain.model.formatStorageSize
import com.vibeclean.app.presentation.theme.AcidLime
import com.vibeclean.app.presentation.theme.BrightAmber
import com.vibeclean.app.presentation.theme.ElectricCoral
import com.vibeclean.app.presentation.theme.ElectricViolet
import com.vibeclean.app.presentation.theme.ElevatedCardSurface
import com.vibeclean.app.presentation.theme.GlassPillFill
import com.vibeclean.app.presentation.theme.PrimaryCtaGradient
import com.vibeclean.app.presentation.theme.SurfaceBorderSubtle
import com.vibeclean.app.presentation.theme.TextPrimary
import com.vibeclean.app.presentation.theme.TextSecondary
import com.vibeclean.app.presentation.theme.VoidBackground
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.roundToInt

@Composable
fun SwipeDeckScreen(
    uiState: VibeCleanUiState,
    onBack: () -> Unit,
    onOpenTrash: () -> Unit,
    onSwipeLeft: (Long) -> Unit,
    onSwipeRight: (Long) -> Unit,
    onFavorite: (Long) -> Unit,
    onUndo: () -> SwipeActionRecord?
) {
    val context = LocalContext.current
    val haptics = LocalHapticFeedback.current
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val screenWidthPx = with(density) { LocalConfiguration.current.screenWidthDp.dp.toPx() }
    val swipeThresholdPx = screenWidthPx * 0.30f
    val minFlickDistancePx = screenWidthPx * 0.12f

    val visibleStack = uiState.visibleDeck.take(3)
    val topPhoto = visibleStack.firstOrNull()

    val offsetX = remember(topPhoto?.id) { Animatable(0f) }
    val offsetY = remember(topPhoto?.id) { Animatable(0f) }
    var isAnimatingOut by remember(topPhoto?.id) { mutableStateOf(false) }
    var pendingUndoStartX by remember { mutableFloatStateOf(0f) }
    var fitFullPhoto by remember { mutableStateOf(false) }

    LaunchedEffect(uiState.visibleDeck) {
        val loader = SingletonImageLoader.get(context)
        for (photo in uiState.visibleDeck) {
            val request = ImageRequest.Builder(context)
                .data(photo.contentUri)
                .size(1200)
                .crossfade(false)
                .build()
            loader.enqueue(request)
        }
    }

    LaunchedEffect(topPhoto?.id) {
        if (pendingUndoStartX != 0f) {
            val startX = pendingUndoStartX
            pendingUndoStartX = 0f
            offsetX.snapTo(startX)
            offsetY.snapTo(-32f)
            launch {
                offsetX.animateTo(
                    targetValue = 0f,
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioMediumBouncy,
                        stiffness = Spring.StiffnessMedium
                    )
                )
            }
            launch {
                offsetY.animateTo(
                    targetValue = 0f,
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioMediumBouncy,
                        stiffness = Spring.StiffnessMedium
                    )
                )
            }
        }
    }

    fun triggerSwipeOut(direction: Float, onCommitted: (Long) -> Unit) {
        val current = topPhoto ?: return
        if (isAnimatingOut) return
        isAnimatingOut = true
        haptics.performHapticFeedback(HapticFeedbackType.LongPress)
        val cardOffsetX = offsetX
        scope.launch {
            cardOffsetX.animateTo(
                targetValue = direction * screenWidthPx * 1.35f,
                animationSpec = tween(
                    durationMillis = 155,
                    easing = FastOutLinearInEasing
                )
            )
            onCommitted(current.id)
        }
    }

    fun triggerUndoFlyBack() {
        if (isAnimatingOut) return
        val restored = onUndo() ?: return
        haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
        pendingUndoStartX = if (restored.decision == SwipeDecision.TRASHED) {
            -screenWidthPx * 1.05f
        } else {
            screenWidthPx * 1.05f
        }
    }

    val subtitleParts = remember(uiState.activeAlbumName, uiState.dateFilter) {
        buildList {
            uiState.activeAlbumName?.let { add(it) }
            if (uiState.dateFilter !is DateFilter.All) add(uiState.dateFilter.displayLabel())
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoidBackground)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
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

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                GlassStatPill(
                    text = "${uiState.remainingDeckCount} left",
                    accentColor = TextPrimary
                )
                GlassStatPill(
                    text = "${formatStorageSize(uiState.trashedMb)} freed",
                    accentColor = AcidLime
                )
            }

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                IconButton(
                    onClick = { fitFullPhoto = !fitFullPhoto },
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(if (fitFullPhoto) ElectricViolet.copy(alpha = 0.25f) else ElevatedCardSurface)
                ) {
                    Icon(
                        imageVector = if (fitFullPhoto) Icons.Rounded.AspectRatio else Icons.Rounded.FitScreen,
                        contentDescription = if (fitFullPhoto) "Fill card" else "Fit full photo",
                        tint = if (fitFullPhoto) ElectricViolet else TextPrimary
                    )
                }

                IconButton(
                    onClick = onOpenTrash,
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(ElevatedCardSurface)
                ) {
                    BadgedBox(
                        badge = {
                            if (uiState.trashedCount > 0) {
                                Badge(
                                    containerColor = ElectricCoral,
                                    contentColor = Color.White
                                ) {
                                    Text(text = uiState.trashedCount.toString())
                                }
                            }
                        }
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.DeleteOutline,
                            contentDescription = "Trash Bin",
                            tint = if (uiState.trashedCount > 0) ElectricCoral else TextPrimary
                        )
                    }
                }
            }
        }

        if (subtitleParts.isNotEmpty() && topPhoto != null) {
            Text(
                text = "Cleaning ${subtitleParts.joinToString(" · ")}",
                style = MaterialTheme.typography.labelMedium,
                color = TextSecondary,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 2.dp),
                textAlign = TextAlign.Center
            )
        } else if (!uiState.canUndo && topPhoto != null) {
            Text(
                text = "← Swipe left to Trash · Tap photo to fit · Swipe right to Keep →",
                style = MaterialTheme.typography.labelMedium,
                color = TextSecondary.copy(alpha = 0.8f),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 2.dp),
                textAlign = TextAlign.Center
            )
        }

        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 10.dp),
            contentAlignment = Alignment.Center
        ) {
            if (visibleStack.isEmpty()) {
                AllCaughtUpEmptyState(
                    keptCount = uiState.keptCount,
                    trashedCount = uiState.trashedCount,
                    trashedMb = uiState.trashedMb,
                    onReviewTrash = onOpenTrash,
                    onBackToAlbums = onBack
                )
            } else {
                val dragProgress = (abs(offsetX.value) / swipeThresholdPx).coerceIn(0f, 1f)

                visibleStack.asReversed().forEachIndexed { reversedIdx, photo ->
                    val stackIndex = visibleStack.lastIndex - reversedIdx
                    val isTopCard = stackIndex == 0

                    key(photo.id) {
                        val targetScale = when (stackIndex) {
                            0 -> 1f
                            1 -> 0.94f + (0.06f * dragProgress)
                            else -> 0.88f + (0.06f * dragProgress)
                        }
                        val targetOffsetY = when (stackIndex) {
                            0 -> 0f
                            1 -> (1f - dragProgress) * 34f
                            else -> (1f - dragProgress) * 68f
                        }

                        val cardModifier = if (isTopCard) {
                            Modifier
                                .zIndex(10f)
                                .pointerInput(photo.id) {
                                    val velocityTracker = VelocityTracker()
                                    var totalDragX = 0f
                                    var totalDragY = 0f
                                    var crossedThreshold = false
                                    detectDragGestures(
                                        onDragStart = {
                                            scope.launch {
                                                offsetX.stop()
                                                offsetY.stop()
                                            }
                                            velocityTracker.resetTracking()
                                            totalDragX = offsetX.value
                                            totalDragY = offsetY.value
                                            crossedThreshold = abs(totalDragX) > swipeThresholdPx
                                        },
                                        onDragEnd = {
                                            if (isAnimatingOut) return@detectDragGestures
                                            val velocityX = velocityTracker.calculateVelocity().x
                                            val currentX = offsetX.value
                                            val shouldKeep = currentX > swipeThresholdPx ||
                                                (currentX > minFlickDistancePx && velocityX > 1100f)
                                            val shouldDelete = currentX < -swipeThresholdPx ||
                                                (currentX < -minFlickDistancePx && velocityX < -1100f)

                                            when {
                                                shouldKeep -> triggerSwipeOut(1f, onSwipeRight)
                                                shouldDelete -> triggerSwipeOut(-1f, onSwipeLeft)
                                                else -> {
                                                    scope.launch {
                                                        launch {
                                                            offsetX.animateTo(
                                                                0f,
                                                                spring(
                                                                    dampingRatio = Spring.DampingRatioMediumBouncy,
                                                                    stiffness = Spring.StiffnessMedium
                                                                )
                                                            )
                                                        }
                                                        launch {
                                                            offsetY.animateTo(
                                                                0f,
                                                                spring(
                                                                    dampingRatio = Spring.DampingRatioMediumBouncy,
                                                                    stiffness = Spring.StiffnessMedium
                                                                )
                                                            )
                                                        }
                                                    }
                                                }
                                            }
                                        },
                                        onDragCancel = {
                                            if (isAnimatingOut) return@detectDragGestures
                                            scope.launch {
                                                offsetX.animateTo(
                                                    0f,
                                                    spring(dampingRatio = Spring.DampingRatioMediumBouncy)
                                                )
                                                offsetY.animateTo(
                                                    0f,
                                                    spring(dampingRatio = Spring.DampingRatioMediumBouncy)
                                                )
                                            }
                                        },
                                        onDrag = { change, dragAmount ->
                                            if (isAnimatingOut) return@detectDragGestures
                                            change.consume()
                                            totalDragX += dragAmount.x
                                            totalDragY += dragAmount.y * 0.35f
                                            val nowCrossed = abs(totalDragX) > swipeThresholdPx
                                            if (nowCrossed && !crossedThreshold) {
                                                haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                            }
                                            crossedThreshold = nowCrossed
                                            velocityTracker.addPosition(
                                                change.uptimeMillis,
                                                androidx.compose.ui.geometry.Offset(totalDragX, totalDragY)
                                            )
                                            scope.launch {
                                                offsetX.snapTo(totalDragX)
                                                offsetY.snapTo(totalDragY)
                                            }
                                        }
                                    )
                                }
                                .offset {
                                    IntOffset(
                                        x = offsetX.value.roundToInt(),
                                        y = offsetY.value.roundToInt()
                                    )
                                }
                                .graphicsLayer {
                                    rotationZ = (offsetX.value / 24f).coerceIn(-19f, 19f)
                                }
                        } else {
                            Modifier
                                .zIndex((3 - stackIndex).toFloat())
                                .graphicsLayer {
                                    scaleX = targetScale
                                    scaleY = targetScale
                                    translationY = targetOffsetY
                                    alpha = if (stackIndex == 1) 0.9f else 0.72f
                                }
                        }

                        SwipePhotoCard(
                            photo = photo,
                            fitFullPhoto = fitFullPhoto,
                            onToggleFit = { fitFullPhoto = !fitFullPhoto },
                            keepStampAlpha = if (isTopCard) (offsetX.value / swipeThresholdPx).coerceIn(0f, 1f) else 0f,
                            deleteStampAlpha = if (isTopCard) (-offsetX.value / swipeThresholdPx).coerceIn(0f, 1f) else 0f,
                            modifier = cardModifier.fillMaxSize()
                        )
                    }
                }
            }
        }

        if (visibleStack.isNotEmpty()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp, vertical = 18.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                BouncyDockButton(
                    icon = Icons.AutoMirrored.Rounded.Undo,
                    contentDescription = "Undo",
                    tint = BrightAmber,
                    size = 54.dp,
                    enabled = uiState.canUndo,
                    onClick = { triggerUndoFlyBack() }
                )
                BouncyDockButton(
                    icon = Icons.Rounded.Close,
                    contentDescription = "Delete Photo",
                    tint = ElectricCoral,
                    size = 68.dp,
                    isPrimary = true,
                    onClick = { triggerSwipeOut(-1f, onSwipeLeft) }
                )
                BouncyDockButton(
                    icon = Icons.Rounded.Favorite,
                    contentDescription = "Favorite and Keep",
                    tint = ElectricViolet,
                    size = 54.dp,
                    onClick = { triggerSwipeOut(1f, onFavorite) }
                )
                BouncyDockButton(
                    icon = Icons.Rounded.Check,
                    contentDescription = "Keep Photo",
                    tint = AcidLime,
                    size = 68.dp,
                    isPrimary = true,
                    onClick = { triggerSwipeOut(1f, onSwipeRight) }
                )
            }
        }
    }
}

@Composable
private fun SwipePhotoCard(
    photo: PhotoItem,
    fitFullPhoto: Boolean,
    onToggleFit: () -> Unit,
    keepStampAlpha: Float,
    deleteStampAlpha: Float,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val imageRequest = remember(photo.contentUri) {
        ImageRequest.Builder(context)
            .data(photo.contentUri)
            .size(1200)
            .crossfade(false)
            .build()
    }
    val dateLabel = remember(photo.id) { photo.formattedDate() }

    Box(
        modifier = modifier
            .shadow(22.dp, RoundedCornerShape(28.dp))
            .clip(RoundedCornerShape(28.dp))
            .background(ElevatedCardSurface)
            .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(28.dp))
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onToggleFit
            )
    ) {
        AsyncImage(
            model = imageRequest,
            contentDescription = photo.title,
            contentScale = if (fitFullPhoto) ContentScale.Fit else ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )

        if (keepStampAlpha > 0.02f) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(24.dp)
                    .rotate(-14f)
                    .alpha(keepStampAlpha)
                    .border(3.dp, AcidLime, RoundedCornerShape(14.dp))
                    .background(AcidLime.copy(alpha = 0.18f), RoundedCornerShape(14.dp))
                    .padding(horizontal = 16.dp, vertical = 6.dp)
            ) {
                Text(
                    text = "KEEP",
                    color = AcidLime,
                    fontWeight = FontWeight.Black,
                    fontSize = 26.sp,
                    letterSpacing = 2.sp
                )
            }
        }

        if (deleteStampAlpha > 0.02f) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(24.dp)
                    .rotate(14f)
                    .alpha(deleteStampAlpha)
                    .border(3.dp, ElectricCoral, RoundedCornerShape(14.dp))
                    .background(ElectricCoral.copy(alpha = 0.2f), RoundedCornerShape(14.dp))
                    .padding(horizontal = 16.dp, vertical = 6.dp)
            ) {
                Text(
                    text = "DELETE",
                    color = ElectricCoral,
                    fontWeight = FontWeight.Black,
                    fontSize = 26.sp,
                    letterSpacing = 2.sp
                )
            }
        }

        Box(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        colors = listOf(Color.Transparent, Color.Black.copy(alpha = 0.88f))
                    )
                )
                .padding(20.dp)
        ) {
            Column {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    GlassStatPill(
                        text = formatStorageSize(photo.sizeMb),
                        accentColor = if (photo.sizeMb >= 25.0) BrightAmber else AcidLime
                    )
                    GlassStatPill(
                        text = photo.albumName,
                        accentColor = Color.White
                    )
                    if (photo.isFavorite) {
                        GlassStatPill(
                            text = "♥ Favorite",
                            accentColor = ElectricViolet
                        )
                    }
                }
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = photo.title,
                    style = MaterialTheme.typography.titleLarge,
                    color = Color.White,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "$dateLabel · ${photo.resolution}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color.White.copy(alpha = 0.78f)
                )
            }
        }
    }
}

@Composable
private fun BouncyDockButton(
    icon: ImageVector,
    contentDescription: String,
    tint: Color,
    size: Dp,
    isPrimary: Boolean = false,
    enabled: Boolean = true,
    onClick: () -> Unit
) {
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (isPressed) 0.86f else 1f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMedium
        ),
        label = "dockScale"
    )

    Surface(
        modifier = Modifier
            .size(size)
            .scale(scale)
            .alpha(if (enabled) 1f else 0.4f)
            .clickable(
                enabled = enabled,
                interactionSource = interactionSource,
                indication = null,
                onClick = onClick
            ),
        shape = CircleShape,
        color = if (isPrimary) tint.copy(alpha = 0.16f) else ElevatedCardSurface,
        border = BorderStroke(1.5.dp, tint.copy(alpha = if (isPrimary) 0.7f else 0.4f))
    ) {
        Box(contentAlignment = Alignment.Center) {
            Icon(
                imageVector = icon,
                contentDescription = contentDescription,
                tint = tint,
                modifier = Modifier.size(if (isPrimary) 30.dp else 22.dp)
            )
        }
    }
}

@Composable
private fun GlassStatPill(text: String, accentColor: Color) {
    Box(
        modifier = Modifier
            .clip(CircleShape)
            .background(GlassPillFill)
            .border(1.dp, SurfaceBorderSubtle, CircleShape)
            .padding(horizontal = 12.dp, vertical = 6.dp)
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelMedium,
            color = accentColor
        )
    }
}

@Composable
private fun AllCaughtUpEmptyState(
    keptCount: Int,
    trashedCount: Int,
    trashedMb: Double,
    onReviewTrash: () -> Unit,
    onBackToAlbums: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(28.dp))
            .background(ElevatedCardSurface)
            .border(1.dp, SurfaceBorderSubtle, RoundedCornerShape(28.dp))
            .padding(28.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(72.dp)
                .clip(CircleShape)
                .background(AcidLime.copy(alpha = 0.16f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Rounded.Verified,
                contentDescription = null,
                tint = AcidLime,
                modifier = Modifier.size(38.dp)
            )
        }
        Spacer(modifier = Modifier.height(16.dp))
        Text(
            text = "All Caught Up!",
            style = MaterialTheme.typography.headlineMedium,
            color = TextPrimary
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = "You kept $keptCount photos and queued ${formatStorageSize(trashedMb)} in Trash.",
            style = MaterialTheme.typography.bodyMedium,
            color = TextSecondary,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(22.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp)
                .clip(CircleShape)
                .background(PrimaryCtaGradient)
                .clickable(onClick = onReviewTrash),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "Review Trash ($trashedCount)",
                style = MaterialTheme.typography.titleMedium,
                color = Color.White
            )
        }
        Spacer(modifier = Modifier.height(10.dp))
        Text(
            text = "Pick Another Album",
            style = MaterialTheme.typography.labelLarge,
            color = TextSecondary,
            modifier = Modifier
                .clip(CircleShape)
                .clickable(onClick = onBackToAlbums)
                .padding(horizontal = 16.dp, vertical = 10.dp)
        )
    }
}
