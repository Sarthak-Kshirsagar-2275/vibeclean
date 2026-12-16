package com.vibeclean.app.presentation.screens

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DateRange
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DatePickerDefaults
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.DateRangePicker
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDateRangePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import coil3.compose.AsyncImage
import coil3.request.ImageRequest
import com.vibeclean.app.domain.model.AlbumFolder
import com.vibeclean.app.domain.model.DateFilter
import com.vibeclean.app.domain.model.VibeCleanUiState
import com.vibeclean.app.domain.model.displayLabel
import com.vibeclean.app.domain.model.epochDayToUtcMillis
import com.vibeclean.app.domain.model.formatStorageSize
import com.vibeclean.app.domain.model.utcMillisToEpochDay
import com.vibeclean.app.presentation.theme.AcidLime
import com.vibeclean.app.presentation.theme.ElectricCoral
import com.vibeclean.app.presentation.theme.ElectricViolet
import com.vibeclean.app.presentation.theme.ElevatedCardSurface
import com.vibeclean.app.presentation.theme.GlassPillFill
import com.vibeclean.app.presentation.theme.PrimaryCtaGradient
import com.vibeclean.app.presentation.theme.ReclaimBannerGradient
import com.vibeclean.app.presentation.theme.SurfaceBorderSubtle
import com.vibeclean.app.presentation.theme.TextPrimary
import com.vibeclean.app.presentation.theme.TextSecondary
import com.vibeclean.app.presentation.theme.VoidBackground

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AlbumPickerScreen(
    uiState: VibeCleanUiState,
    isPartialAccess: Boolean,
    onManagePhotoAccess: () -> Unit,
    onResetKeptHistory: () -> Unit,
    onSelectDateFilter: (DateFilter) -> Unit,
    onAlbumClick: (String) -> Unit,
    onStartSwiping: () -> Unit,
    onOpenTrash: () -> Unit
) {
    var showMonthDialog by remember { mutableStateOf(false) }
    var showYearDialog by remember { mutableStateOf(false) }
    var showRangeDialog by remember { mutableStateOf(false) }
    var showResetKeptDialog by remember { mutableStateOf(false) }

    val matchingCount = uiState.matchingPhotoCount
    val albums = uiState.visibleAlbums

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(VoidBackground)
            .statusBarsPadding()
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 16.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "VibeClean",
                        style = MaterialTheme.typography.labelLarge,
                        color = ElectricViolet
                    )
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        if (uiState.keptCount > 0) {
                            Text(
                                text = "Reset Kept (${uiState.keptCount})",
                                style = MaterialTheme.typography.labelLarge,
                                color = TextSecondary,
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .clickable { showResetKeptDialog = true }
                                    .padding(horizontal = 12.dp, vertical = 12.dp)
                            )
                        }
                        if (uiState.trashedCount > 0) {
                            Text(
                                text = "Trash (${uiState.trashedCount})",
                                style = MaterialTheme.typography.labelLarge,
                                color = ElectricCoral,
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .clickable(onClick = onOpenTrash)
                                    .padding(horizontal = 12.dp, vertical = 12.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(4.dp))

                Text(
                    text = "Clean Your Camera Roll",
                    style = MaterialTheme.typography.displaySmall,
                    color = TextPrimary
                )

                Spacer(modifier = Modifier.height(16.dp))

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .shadow(
                            elevation = 20.dp,
                            shape = RoundedCornerShape(28.dp),
                            ambientColor = ElectricCoral.copy(alpha = 0.45f),
                            spotColor = ElectricViolet.copy(alpha = 0.55f)
                        )
                        .clip(RoundedCornerShape(28.dp))
                        .background(ReclaimBannerGradient)
                        .padding(horizontal = 20.dp, vertical = 18.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "STORAGE VIBE CHECK",
                                style = MaterialTheme.typography.labelMedium,
                                color = Color.White.copy(alpha = 0.85f),
                                letterSpacing = 0.8.sp
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "${formatStorageSize(uiState.totalReclaimableMb)} Ready to Clean",
                                style = MaterialTheme.typography.headlineMedium,
                                color = Color.White
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = if (matchingCount > 0) {
                                    "$matchingCount unsorted shots waiting in your roll"
                                } else {
                                    "Your camera roll is sparkling clean!"
                                },
                                style = MaterialTheme.typography.bodyMedium,
                                color = Color.White.copy(alpha = 0.88f)
                            )
                            if (uiState.permanentlyFreedMb > 0.0) {
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    text = "${formatStorageSize(uiState.permanentlyFreedMb)} freed so far",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = AcidLime
                                )
                            }
                        }
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(Color.White.copy(alpha = 0.2f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.AutoAwesome,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                    }
                }
            }

            if (isPartialAccess) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp)
                        .padding(bottom = 12.dp)
                        .clip(RoundedCornerShape(18.dp))
                        .background(ElectricViolet.copy(alpha = 0.14f))
                        .border(1.dp, ElectricViolet.copy(alpha = 0.45f), RoundedCornerShape(18.dp))
                        .clickable(onClick = onManagePhotoAccess)
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Limited photo access · Tap to add more",
                        style = MaterialTheme.typography.labelLarge,
                        color = TextPrimary,
                        modifier = Modifier.weight(1f)
                    )
                    Text(
                        text = "Manage",
                        style = MaterialTheme.typography.labelLarge,
                        color = AcidLime
                    )
                }
            }

            LazyRow(
                contentPadding = PaddingValues(horizontal = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(bottom = 16.dp)
            ) {
                item {
                    BouncyFilterChip(
                        label = "All Photos",
                        selected = uiState.dateFilter is DateFilter.All,
                        onClick = { onSelectDateFilter(DateFilter.All) }
                    )
                }
                item {
                    val monthSelected = uiState.dateFilter is DateFilter.SpecificMonth
                    BouncyFilterChip(
                        label = if (monthSelected) uiState.dateFilter.displayLabel() else "Month",
                        selected = monthSelected,
                        onClick = { showMonthDialog = true }
                    )
                }
                item {
                    val yearSelected = uiState.dateFilter is DateFilter.SpecificYear
                    BouncyFilterChip(
                        label = if (yearSelected) uiState.dateFilter.displayLabel() else "Year",
                        selected = yearSelected,
                        onClick = { showYearDialog = true }
                    )
                }
                item {
                    val rangeSelected = uiState.dateFilter is DateFilter.CustomRange
                    BouncyFilterChip(
                        label = if (rangeSelected) uiState.dateFilter.displayLabel() else "Custom Range",
                        selected = rangeSelected,
                        onClick = { showRangeDialog = true }
                    )
                }
            }

            when {
                uiState.isLoading -> {
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth(),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator(color = ElectricViolet)
                    }
                }
                albums.isEmpty() -> {
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth()
                            .padding(horizontal = 32.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Icon(
                                imageVector = Icons.Rounded.PhotoLibrary,
                                contentDescription = null,
                                tint = TextSecondary.copy(alpha = 0.5f),
                                modifier = Modifier.size(44.dp)
                            )
                            Spacer(modifier = Modifier.height(12.dp))
                            Text(
                                text = "No photos in this range",
                                style = MaterialTheme.typography.titleMedium,
                                color = TextPrimary
                            )
                        }
                    }
                }
                else -> {
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(2),
                        contentPadding = PaddingValues(
                            start = 20.dp,
                            end = 20.dp,
                            bottom = 112.dp
                        ),
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                        verticalArrangement = Arrangement.spacedBy(14.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        items(albums, key = { it.id }) { album ->
                            AlbumGridCard(
                                album = album,
                                onClick = { onAlbumClick(album.id) }
                            )
                        }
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
                        colors = listOf(Color.Transparent, VoidBackground.copy(alpha = 0.94f), VoidBackground)
                    )
                )
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 18.dp),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(60.dp)
                    .shadow(
                        elevation = 18.dp,
                        shape = CircleShape,
                        ambientColor = ElectricCoral.copy(alpha = 0.45f),
                        spotColor = ElectricViolet.copy(alpha = 0.55f)
                    )
                    .clip(CircleShape)
                    .background(PrimaryCtaGradient)
                    .clickable(enabled = matchingCount > 0, onClick = onStartSwiping),
                contentAlignment = Alignment.Center
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "Start Swiping",
                        style = MaterialTheme.typography.titleMedium,
                        color = Color.White,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        }
    }

    if (showResetKeptDialog) {
        AlertDialog(
            onDismissRequest = { showResetKeptDialog = false },
            containerColor = ElevatedCardSurface,
            titleContentColor = TextPrimary,
            textContentColor = TextSecondary,
            title = { Text("Reset Kept Photos?") },
            text = {
                Text("This will bring back ${uiState.keptCount} previously kept photos into your swipe deck. Nothing on your device will be deleted.")
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        showResetKeptDialog = false
                        onResetKeptHistory()
                    }
                ) {
                    Text("Reset", color = ElectricCoral, fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showResetKeptDialog = false }) {
                    Text("Cancel", color = TextSecondary)
                }
            }
        )
    }

    if (showMonthDialog) {
        OptionPickerDialog(
            title = "Select Month",
            emptyMessage = "No dated photos found.",
            items = uiState.availableMonths,
            itemLabel = { it.label },
            itemCount = { it.photoCount },
            isSelected = {
                val current = uiState.dateFilter as? DateFilter.SpecificMonth
                current?.year == it.year && current.month == it.month
            },
            onSelect = {
                onSelectDateFilter(DateFilter.SpecificMonth(it.year, it.month))
                showMonthDialog = false
            },
            onDismiss = { showMonthDialog = false }
        )
    }

    if (showYearDialog) {
        OptionPickerDialog(
            title = "Select Year",
            emptyMessage = "No dated photos found.",
            items = uiState.availableYears,
            itemLabel = { it.year.toString() },
            itemCount = { it.photoCount },
            isSelected = {
                val current = uiState.dateFilter as? DateFilter.SpecificYear
                current?.year == it.year
            },
            onSelect = {
                onSelectDateFilter(DateFilter.SpecificYear(it.year))
                showYearDialog = false
            },
            onDismiss = { showYearDialog = false }
        )
    }

    if (showRangeDialog) {
        val currentRange = uiState.dateFilter as? DateFilter.CustomRange
        val pickerState = rememberDateRangePickerState(
            initialSelectedStartDateMillis = currentRange?.startEpochDay?.let(::epochDayToUtcMillis),
            initialSelectedEndDateMillis = currentRange?.endEpochDay?.let(::epochDayToUtcMillis)
        )

        DatePickerDialog(
            onDismissRequest = { showRangeDialog = false },
            colors = DatePickerDefaults.colors(containerColor = ElevatedCardSurface),
            confirmButton = {
                TextButton(
                    enabled = pickerState.selectedStartDateMillis != null,
                    onClick = {
                        val start = pickerState.selectedStartDateMillis
                        val end = pickerState.selectedEndDateMillis ?: start
                        if (start != null && end != null) {
                            onSelectDateFilter(
                                DateFilter.CustomRange(
                                    startEpochDay = utcMillisToEpochDay(start),
                                    endEpochDay = utcMillisToEpochDay(end)
                                )
                            )
                        }
                        showRangeDialog = false
                    }
                ) {
                    Text(text = "Apply", color = AcidLime, fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showRangeDialog = false }) {
                    Text(text = "Cancel", color = TextSecondary)
                }
            }
        ) {
            DateRangePicker(
                state = pickerState,
                modifier = Modifier.height(480.dp),
                colors = DatePickerDefaults.colors(
                    containerColor = ElevatedCardSurface,
                    titleContentColor = TextPrimary,
                    headlineContentColor = TextPrimary,
                    weekdayContentColor = TextSecondary,
                    subheadContentColor = TextSecondary,
                    dayContentColor = TextPrimary,
                    selectedDayContainerColor = ElectricViolet,
                    selectedDayContentColor = Color.White,
                    todayDateBorderColor = AcidLime,
                    todayContentColor = AcidLime,
                    dayInSelectionRangeContainerColor = ElectricViolet.copy(alpha = 0.28f),
                    dayInSelectionRangeContentColor = Color.White
                )
            )
        }
    }
}

@Composable
private fun BouncyFilterChip(
    label: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    val scale by animateFloatAsState(
        targetValue = if (selected) 1.05f else 0.98f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMedium
        ),
        label = "chipScale"
    )

    Surface(
        modifier = Modifier
            .scale(scale)
            .clip(CircleShape)
            .clickable(onClick = onClick),
        shape = CircleShape,
        color = if (selected) ElectricViolet else ElevatedCardSurface,
        border = if (selected) null else BorderStroke(1.dp, SurfaceBorderSubtle)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelLarge,
            color = if (selected) Color.White else TextSecondary,
            modifier = Modifier.padding(horizontal = 18.dp, vertical = 11.dp)
        )
    }
}

@Composable
private fun AlbumGridCard(
    album: AlbumFolder,
    onClick: () -> Unit
) {
    val context = LocalContext.current
    val coverRequest = remember(album.coverUri) {
        album.coverUri?.let { uri ->
            ImageRequest.Builder(context)
                .data(uri)
                .size(360)
                .build()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(28.dp))
            .background(ElevatedCardSurface)
            .border(1.dp, SurfaceBorderSubtle, RoundedCornerShape(28.dp))
            .clickable(onClick = onClick)
            .padding(10.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1.08f)
                .clip(RoundedCornerShape(20.dp))
                .background(Color(0xFF242433))
        ) {
            if (coverRequest != null) {
                AsyncImage(
                    model = coverRequest,
                    contentDescription = album.name,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
            } else {
                Icon(
                    imageVector = Icons.Rounded.PhotoLibrary,
                    contentDescription = null,
                    tint = Color.White.copy(alpha = 0.25f),
                    modifier = Modifier
                        .align(Alignment.Center)
                        .size(42.dp)
                )
            }

            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(Color.Black.copy(alpha = 0.15f), Color.Transparent, Color.Black.copy(alpha = 0.45f))
                        )
                    )
            )

            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(8.dp)
                    .clip(CircleShape)
                    .background(GlassPillFill)
                    .border(1.dp, Color.White.copy(alpha = 0.16f), CircleShape)
                    .padding(horizontal = 10.dp, vertical = 4.dp)
            ) {
                Text(
                    text = album.photoCount.toString(),
                    style = MaterialTheme.typography.labelMedium,
                    color = Color.White
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        Column(modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)) {
            Text(
                text = album.name,
                style = MaterialTheme.typography.titleMedium,
                color = TextPrimary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = formatStorageSize(album.totalMb),
                style = MaterialTheme.typography.labelMedium,
                color = AcidLime
            )
        }
    }
}

@Composable
private fun <T> OptionPickerDialog(
    title: String,
    emptyMessage: String,
    items: List<T>,
    itemLabel: (T) -> String,
    itemCount: (T) -> Int,
    isSelected: (T) -> Boolean,
    onSelect: (T) -> Unit,
    onDismiss: () -> Unit
) {
    Dialog(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(28.dp))
                .background(ElevatedCardSurface)
                .border(1.dp, SurfaceBorderSubtle, RoundedCornerShape(28.dp))
                .padding(20.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = if (title.contains("Month")) Icons.Rounded.CalendarMonth else Icons.Rounded.DateRange,
                        contentDescription = null,
                        tint = ElectricViolet,
                        modifier = Modifier.size(20.dp)
                    )
                    Text(
                        text = title,
                        style = MaterialTheme.typography.titleLarge,
                        color = TextPrimary
                    )
                }
                IconButton(
                    onClick = onDismiss,
                    modifier = Modifier.size(48.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Close",
                        tint = TextSecondary,
                        modifier = Modifier.size(22.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            if (items.isEmpty()) {
                Text(
                    text = emptyMessage,
                    style = MaterialTheme.typography.bodyMedium,
                    color = TextSecondary,
                    modifier = Modifier.padding(vertical = 16.dp)
                )
            } else {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 360.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(items) { item ->
                        val selected = isSelected(item)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(18.dp))
                                .background(
                                    if (selected) ElectricViolet.copy(alpha = 0.22f) else VoidBackground
                                )
                                .border(
                                    width = 1.dp,
                                    color = if (selected) ElectricViolet else SurfaceBorderSubtle,
                                    shape = RoundedCornerShape(18.dp)
                                )
                                .clickable { onSelect(item) }
                                .padding(horizontal = 16.dp, vertical = 14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = itemLabel(item),
                                style = MaterialTheme.typography.titleMedium,
                                color = if (selected) Color.White else TextPrimary
                            )
                            Text(
                                text = "${itemCount(item)} photos",
                                style = MaterialTheme.typography.labelMedium,
                                color = if (selected) AcidLime else TextSecondary
                            )
                        }
                    }
                }
            }
        }
    }
}
