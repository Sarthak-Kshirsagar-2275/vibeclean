package com.vibeclean.app.presentation.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.vibeclean.app.presentation.theme.ElectricCoral
import com.vibeclean.app.presentation.theme.ElectricViolet
import com.vibeclean.app.presentation.theme.ElevatedCardSurface
import com.vibeclean.app.presentation.theme.PrimaryCtaGradient
import com.vibeclean.app.presentation.theme.SurfaceBorderSubtle
import com.vibeclean.app.presentation.theme.TextPrimary
import com.vibeclean.app.presentation.theme.TextSecondary
import com.vibeclean.app.presentation.theme.VoidBackground

@Composable
fun PermissionGateScreen(
    onGrantAccess: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoidBackground)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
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
                    .background(ElectricViolet.copy(alpha = 0.18f))
                    .border(1.dp, ElectricViolet.copy(alpha = 0.4f), CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.PhotoLibrary,
                    contentDescription = null,
                    tint = ElectricViolet,
                    modifier = Modifier.size(34.dp)
                )
            }

            Spacer(modifier = Modifier.height(20.dp))

            Text(
                text = "VibeClean",
                style = MaterialTheme.typography.labelLarge,
                color = ElectricViolet
            )

            Spacer(modifier = Modifier.height(6.dp))

            Text(
                text = "Access Your Photos",
                style = MaterialTheme.typography.headlineMedium,
                color = TextPrimary,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = "Everything stays 100% offline on your phone. Grant photo access to swipe through your camera roll by date or album.",
                style = MaterialTheme.typography.bodyMedium,
                color = TextSecondary,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(26.dp))

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(56.dp)
                    .shadow(
                        elevation = 16.dp,
                        shape = CircleShape,
                        ambientColor = ElectricCoral.copy(alpha = 0.45f),
                        spotColor = ElectricViolet.copy(alpha = 0.55f)
                    )
                    .clip(CircleShape)
                    .background(PrimaryCtaGradient)
                    .clickable(onClick = onGrantAccess),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "Allow Photo Access",
                    style = MaterialTheme.typography.titleMedium,
                    color = Color.White,
                    fontWeight = FontWeight.ExtraBold
                )
            }
        }
    }
}
