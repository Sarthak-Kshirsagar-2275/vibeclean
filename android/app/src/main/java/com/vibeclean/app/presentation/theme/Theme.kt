package com.vibeclean.app.presentation.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

val VoidBackground = Color(0xFF0F0F14)
val ElevatedCardSurface = Color(0xFF1A1A24)
val SurfaceBorderSubtle = Color(0x22FFFFFF)
val GlassPillFill = Color(0xB81A1A24)

val ElectricCoral = Color(0xFFFF3366)
val AcidLime = Color(0xFF00E676)
val ElectricViolet = Color(0xFF7C4DFF)
val BrightAmber = Color(0xFFFFAB00)

val TextPrimary = Color(0xFFF8F9FC)
val TextSecondary = Color(0xFFA0A3B8)

val ReclaimBannerGradient = Brush.linearGradient(
    colors = listOf(
        Color(0xFF7C4DFF),
        Color(0xFFC83295),
        Color(0xFFFF3366)
    )
)

val PrimaryCtaGradient = Brush.horizontalGradient(
    colors = listOf(ElectricViolet, ElectricCoral)
)

private val VibeCleanColorScheme = darkColorScheme(
    primary = ElectricViolet,
    onPrimary = Color.White,
    secondary = AcidLime,
    onSecondary = Color(0xFF071A10),
    tertiary = BrightAmber,
    onTertiary = Color(0xFF1F1400),
    error = ElectricCoral,
    onError = Color.White,
    background = VoidBackground,
    onBackground = TextPrimary,
    surface = ElevatedCardSurface,
    onSurface = TextPrimary,
    surfaceVariant = Color(0xFF242433),
    onSurfaceVariant = TextSecondary,
    outline = SurfaceBorderSubtle
)

private val VibeCleanTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 28.sp,
        lineHeight = 34.sp,
        letterSpacing = (-0.5).sp
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 23.sp,
        lineHeight = 29.sp,
        letterSpacing = (-0.3).sp
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 19.sp,
        lineHeight = 24.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
        lineHeight = 21.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 13.sp,
        letterSpacing = 0.2.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp
    )
)

private val VibeCleanShapes = Shapes(
    small = RoundedCornerShape(14.dp),
    medium = RoundedCornerShape(20.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun VibeCleanTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = VibeCleanColorScheme,
        typography = VibeCleanTypography,
        shapes = VibeCleanShapes,
        content = content
    )
}
