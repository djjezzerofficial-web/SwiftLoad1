package com.kalahari.loadmate.ui.theme

import android.app.Activity
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

private val KalahariColors = darkColorScheme(
    primary = KalahariGold,
    onPrimary = DeepCharcoal,
    primaryContainer = KalahariGoldDark,
    onPrimaryContainer = PureWhite,
    secondary = EscrowBlue,
    onSecondary = PureWhite,
    background = DeepCharcoal,
    onBackground = PureWhite,
    surface = PanelDark,
    onSurface = PureWhite,
    surfaceVariant = BorderGray,
    onSurfaceVariant = MutedGray,
    error = AlertRed,
    onError = PureWhite
)

@Composable
fun KalahariTheme(
    darkTheme: Boolean = true, // Force dark mode for optimal field legibility
    content: @Composable () -> Unit
) {
    val colorScheme = KalahariColors
    val view = LocalView.current
    
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            window.statusBarColor = DeepCharcoal.toArgb()
            window.navigationBarColor = DeepCharcoal.toArgb()
            WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = false
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = KalahariTypography,
        content = content
    )
}
