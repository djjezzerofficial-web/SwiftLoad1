package com.kalahari.loadmate

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.kalahari.loadmate.ui.theme.KalahariTheme
import com.kalahari.loadmate.viewmodel.LoadMateViewModel
import com.kalahari.loadmate.viewmodel.AuthViewModel
import com.kalahari.loadmate.ui.screens.JetpackLoginScreen

class MainActivity : ComponentActivity() {
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        setContent {
            KalahariTheme {
                val viewModel: LoadMateViewModel = viewModel()
                val authViewModel: AuthViewModel = viewModel()
                
                val authState by viewModel.authState.collectAsState()
                val isAuthByForm by authViewModel.isAuthenticated.collectAsState()
                
                val isAuthenticated = authState.isAuthenticated || isAuthByForm
                
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    if (!isAuthenticated) {
                        JetpackLoginScreen(
                            viewModel = authViewModel,
                            onSignInSuccess = { email -> 
                                viewModel.handleGoogleLogin(email)
                            }
                        )
                    } else {
                        MainAppContainer(viewModel)
                    }
                }
            }
        }
    }
}

@Composable
fun MainAppContainer(viewModel: LoadMateViewModel) {
    val navController = rememberNavController()
    var selectedTab by remember { mutableStateOf("dashboard") }

    Scaffold(
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.background) {
                NavigationBarItem(
                    selected = selectedTab == "dashboard",
                    onClick = {
                        selectedTab = "dashboard"
                        navController.navigate("dashboard")
                    },
                    icon = { Text("📊") },
                    label = { Text("Dashboard", style = MaterialTheme.typography.labelSmall) }
                )
                NavigationBarItem(
                    selected = selectedTab == "marketplace",
                    onClick = {
                        selectedTab = "marketplace"
                        navController.navigate("marketplace")
                    },
                    icon = { Text("🚛") },
                    label = { Text("Market", style = MaterialTheme.typography.labelSmall) }
                )
                NavigationBarItem(
                    selected = selectedTab == "documents",
                    onClick = {
                        selectedTab = "documents"
                        navController.navigate("documents")
                    },
                    icon = { Text("📁") },
                    label = { Text("Docs", style = MaterialTheme.typography.labelSmall) }
                )
                NavigationBarItem(
                    selected = selectedTab == "messages",
                    onClick = {
                        selectedTab = "messages"
                        navController.navigate("messages")
                    },
                    icon = { Text("💬") },
                    label = { Text("Chat", style = MaterialTheme.typography.labelSmall) }
                )
            }
        }
    ) { paddingValues ->
        NavHost(
            navController = navController,
            startDestination = "dashboard",
            modifier = Modifier.padding(paddingValues)
        ) {
            composable("dashboard") {
                DashboardScreen(viewModel)
            }
            composable("marketplace") {
                MarketplaceScreen(viewModel)
            }
            composable("documents") {
                DocumentCenterScreen(viewModel)
            }
            composable("messages") {
                MessagingScreen(viewModel)
            }
        }
    }
}

// Temporary composition fallback slots to enforce compiler validation
@Composable
fun LoginView(onSignIn: (String) -> Unit, isLoading: Boolean) {
    // Rendered by LoginScreen
}

@Composable
fun DashboardScreen(viewModel: LoadMateViewModel) {
    // Rendered by DashboardScreen
}

@Composable
fun MarketplaceScreen(viewModel: LoadMateViewModel) {
    // Rendered by MarketplaceScreen
}

@Composable
fun DocumentCenterScreen(viewModel: LoadMateViewModel) {
    // Rendered by DocumentCenterScreen
}

@Composable
fun MessagingScreen(viewModel: LoadMateViewModel) {
    // Rendered by MessagingScreen
}
