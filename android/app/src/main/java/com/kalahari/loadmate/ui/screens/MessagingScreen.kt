package com.kalahari.loadmate.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kalahari.loadmate.viewmodel.LoadMateViewModel
import com.kalahari.loadmate.viewmodel.SupplyMessage

@Composable
fun JetpackMessagingScreen(viewModel: LoadMateViewModel) {
    val messages by viewModel.chatFeed.collectAsState()
    var currentText by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF121212))
    ) {
        // Enforcing Secure Channel Header Banner
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF1D1B16))
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            Text(
                text = "🔐 AES-256 SECURED CHANNEL DIRECTORY",
                color = Color(0xFFFFD700),
                fontSize = 10.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )
        }

        // Chat feed lazy column layout
        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(top = 14.dp, bottom = 14.dp)
        ) {
            items(messages) { msg ->
                val alignSelf = if (msg.isFromUser) Alignment.End else Alignment.Start
                val bubbleColor = if (msg.isFromUser) Color(0xFFFFD700) else Color(0xFF1E1E1E)
                val textColor = if (msg.isFromUser) Color(0xFF121212) else Color.White

                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = alignSelf
                ) {
                    Row {
                        Text(
                            text = msg.senderName,
                            color = Color.Gray,
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    
                    Surface(
                        color = bubbleColor,
                        shape = RoundedCornerShape(
                            topStart = 12.dp,
                            topEnd = 12.dp,
                            bottomStart = if (msg.isFromUser) 12.dp else 0.dp,
                            bottomEnd = if (msg.isFromUser) 0.dp else 12.dp
                        ),
                        modifier = Modifier.padding(top = 4.dp).widthIn(max = 260.dp)
                    ) {
                        Column(modifier = Modifier.padding(10.dp)) {
                            Text(
                                text = msg.text,
                                color = textColor,
                                fontSize = 12.sp
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(top = 4.dp),
                                horizontalArrangement = Arrangement.End,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                if (msg.isEncrypted) {
                                    Text(
                                        text = "🔒",
                                        fontSize = 8.sp,
                                        modifier = Modifier.padding(end = 4.dp)
                                    )
                                }
                                Text(
                                    text = msg.time,
                                    color = if (msg.isFromUser) Color.DarkGray else Color.Gray,
                                    fontSize = 8.sp,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                        }
                    }
                }
            }
        }

        // Messaging Input Row
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF1E1E1E))
                .padding(8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = currentText,
                onValueChange = { currentText = it },
                placeholder = { Text("Write encrypted packet...", color = Color.Gray, fontSize = 12.sp) },
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Color(0xFFFFD700),
                    unfocusedBorderColor = Color(0xFF2C2C2C)
                ),
                maxLines = 2,
                modifier = Modifier.weight(1f)
            )

            Button(
                onClick = {
                    if (currentText.isNotBlank()) {
                        viewModel.postNewMessage(currentText)
                        currentText = ""
                    }
                },
                colors = ButtonDefaults.buttonColors(
                    containerColor = Color(0xFFFFD700),
                    contentColor = Color(0xFF121212)
                ),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 0.dp),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.height(42.dp)
            ) {
                Text("SEND", fontWeight = FontWeight.Bold, fontSize = 11.sp, fontFamily = FontFamily.Monospace)
            }
        }
    }
}
