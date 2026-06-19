package com.kalahari.loadmate.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kalahari.loadmate.viewmodel.LoadMateViewModel
import com.kalahari.loadmate.viewmodel.TransportTask

@Composable
fun JetpackDashboardScreen(viewModel: LoadMateViewModel) {
    val isCommercial by viewModel.isCommercialView.collectAsState()
    val tasks by viewModel.activeTasks.collectAsState()
    
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF121212))
    ) {
        // App top header bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 16.dp),
            horizontalArrangement = Arrangement.遷B,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "Consignment Board",
                    color = Color.White,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Welcome Back, Kalahari Carrier",
                    color = Color.Gray,
                    fontSize = 11.sp
                )
            }
            
            // Interactive dual view toggle switch M3
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(20.dp))
                    .background(Color(0xFF1E1E1E))
                    .padding(4.dp)
                    .clickable { viewModel.toggleViewMode() },
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Personal",
                    color = if (isCommercial) Color.Gray else Color(0xFFFFD700),
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                )
                Text(
                    text = "Commercial",
                    color = if (isCommercial) Color(0xFFFFD700) else Color.Gray,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                )
            }
        }

        Divider(color = Color(0xFF2C2C2C))

        AnimatedContent(
            targetState = isCommercial,
            transitionSpec = {
                fadeIn() togetherWith fadeOut()
            },
            label = "view_transition"
        ) { targetCommercial ->
            if (targetCommercial) {
                CommercialDashboard(tasks)
            } else {
                PersonalDashboard(tasks, onTaskAction = { id -> viewModel.stepForwardTask(id) })
            }
        }
    }
}

@Composable
fun PersonalDashboard(tasks: List<TransportTask>, onTaskAction: (String) -> Unit) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            // Interactive quick Booking Card simulation
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E1E1E)),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Quick Transport Request",
                        color = Color(0xFFFFD700),
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Instantly request P2P carrier haulage aligned with ex-ante pricing corridor guarantees.",
                        color = Color.Gray,
                        fontSize = 11.sp,
                        modifier = Modifier.padding(top = 4.dp, bottom = 12.dp)
                    )
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        OutlinedButton(
                            onClick = {},
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Text("Durban Corridor", fontSize = 11.sp)
                        }
                        Button(
                            onClick = {},
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFFD700), contentColor = Color(0xFF121212))
                        ) {
                            Text("Book Instantly", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }

        item {
            Text(
                text = "Hailed Transports Progress",
                color = Color.White,
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(vertical = 4.dp)
            )
        }

        items(tasks) { task ->
            Surface(
                color = Color(0xFF1E1E1E),
                shape = RoundedCornerShape(12.dp),
                border = BoxBorder(1.dp, Color(0xFF2C2C2C)),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onTaskAction(task.id) }
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = task.id,
                                color = Color(0xFFFFD700),
                                fontSize = 11.sp,
                                fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = task.status,
                                color = if (task.status == "COMPLETED") Color(0xFF30D158) else Color(0xFFFFF2B2),
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier
                                    .background(Color(0xFF121212))
                                    .padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                        
                        Text(
                            text = task.cargo,
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(top = 4.dp)
                        )
                        Text(
                            text = "${task.origin} → ${task.destination}",
                            color = Color.Gray,
                            fontSize = 11.sp
                        )
                    }
                    Text(
                        text = "▶",
                        color = Color(0xFFFFD700),
                        fontSize = 12.sp,
                        modifier = Modifier.padding(start = 8.dp)
                    )
                }
            }
        }
    }
}

@Composable
fun CommercialDashboard(tasks: List<TransportTask>) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            // Fleet Performance Metrics Node
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Card(
                    modifier = Modifier.weight(1f),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFF1E1E1E))
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("Active Fleet", color = Color.Gray, fontSize = 9.sp)
                        Text("18 Trucks", color = Color(0xFFFFD700), fontSize = 16.sp, fontWeight = FontWeight.Bold)
                        Text("94% Allocation", color = Color(0xFF30D158), fontSize = 9.sp)
                    }
                }
                Card(
                    modifier = Modifier.weight(1f),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFF1E1E1E))
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("SADC Mileage", color = Color.Gray, fontSize = 9.sp)
                        Text("12,480 km", color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                        Text("+12% m/m", color = Color(0xFF30D158), fontSize = 9.sp)
                    }
                }
            }
        }

        item {
            Text(
                text = "Bulk Contract allocations",
                color = Color.White,
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold
            )
        }

        // List contract payloads
        items(tasks.filter { it.status != "COMPLETED" }) { task ->
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1D1B16)),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "BULK FREIGHT: " + task.cargo.uppercase(),
                            color = Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Black
                        )
                        Text(
                            text = "Active",
                            color = Color(0xFFFFD700),
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Text(
                        text = "Allocated Vehicle: SCANIA G460 Tri-Axle (DRTS Appr.)",
                        color = Color.Gray,
                        fontSize = 10.sp,
                        modifier = Modifier.padding(vertical = 4.dp)
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Consignment reference: " + task.id,
                            color = Color.Gray,
                            fontSize = 9.sp,
                            fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace
                        )
                        Text(
                            text = task.weight,
                            color = Color(0xFFFFD700),
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}

// Custom simple helper for high-contrast border
@Composable
fun BoxBorder(width: androidx.compose.ui.unit.Dp, color: Color) = 
    androidx.compose.foundation.BorderStroke(width, color)
