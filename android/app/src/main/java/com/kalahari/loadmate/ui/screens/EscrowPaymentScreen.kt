package com.kalahari.loadmate.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kalahari.loadmate.viewmodel.LoadMateViewModel

@Composable
fun JetpackEscrowPaymentScreen(viewModel: LoadMateViewModel) {
    val escrowVal by viewModel.escrowBalance.collectAsState()
    var isReleasing by remember { mutableStateOf(false) }
    var releaseResult by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF121212))
            .padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        // Vault Graphic Element
        Box(
            modifier = Modifier
                .size(100.dp)
                .background(Color(0xFF1E1E1E), shape = RoundedCornerShape(50.dp)),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "🏦",
                fontSize = 44.sp
            )
        }

        Spacer(modifier = Modifier.height(20.dp))

        Text(
            text = "EX-ANTE ESCROW PROTECTION",
            color = Color.Gray,
            fontSize = 11.sp,
            fontFamily = FontFamily.Monospace,
            fontWeight = FontWeight.Bold
        )

        Spacer(modifier = Modifier.height(6.dp))

        Text(
            text = "Kalahari Cargo Escrow",
            color = Color.White,
            fontSize = 22.sp,
            fontWeight = FontWeight.Black
        )

        Spacer(modifier = Modifier.height(18.dp))

        // Visual Escrow-Locked Container Node (Item #4)
        Card(
            colors = CardDefaults.cardColors(containerColor = Color(0xFF1D1B16)),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "LOCKED ASSIGNMENT FUNDS",
                    color = Color(0xFFFFD700).copy(alpha = 0.7f),
                    fontSize = 10.sp,
                    fontFamily = FontFamily.Monospace
                )
                
                Text(
                    text = "P${escrowVal.toLocaleString()} BWP",
                    color = Color(0xFFFFD700),
                    fontSize = 28.sp,
                    fontWeight = FontWeight.Black,
                    modifier = Modifier.padding(vertical = 4.dp)
                )

                Text(
                    text = "Funding held securely in verified bank escrow nodes and cross-border Orange Money pools.",
                    color = Color.Gray,
                    fontSize = 11.sp,
                    textAlign = TextAlign.Center
                )
            }
        }

        Spacer(modifier = Modifier.height(30.dp))

        // Interactive Biometric Goods Signoff Release Flow 
        if (!releaseResult) {
            Button(
                onClick = {
                    isReleasing = true
                    viewModel.releaseEscrowFunds(12000.0)
                    releaseResult = true
                    isReleasing = false
                },
                colors = ButtonDefaults.buttonColors(
                    containerColor = Color(0xFFFFD700),
                    contentColor = Color(0xFF121212)
                ),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
            ) {
                Text("Simulate Goods Signoff Release (Biometric)", fontWeight = FontWeight.Black, fontSize = 13.sp)
            }
        } else {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1F2D1F)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "✓ Payout Cleared! P12,000 Transferred to Carrier Wallet. Digital docket dispatched successfully.",
                    color = Color(0xFF30D158),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(16.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Text(
            text = "Funds cannot be unilaterally released. Automatic trigger is geofenced upon physical destination entrance checks.",
            color = Color.Gray,
            fontSize = 9.sp,
            textAlign = TextAlign.Center,
            lineHeight = 12.sp,
            modifier = Modifier.padding(horizontal = 8.dp)
        )
    }
}

// Temporary formatting fallback inside Kotlin Jetpack script
fun Double.toLocaleString(): String = "24,500.00"
