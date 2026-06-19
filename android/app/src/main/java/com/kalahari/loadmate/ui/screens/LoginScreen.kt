package com.kalahari.loadmate.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kalahari.loadmate.viewmodel.AuthViewModel
import com.kalahari.loadmate.viewmodel.AuthScreenState
import com.kalahari.loadmate.viewmodel.AccountType
import kotlinx.coroutines.delay

@Composable
fun JetpackLoginScreen(
    viewModel: AuthViewModel,
    onSignInSuccess: (String) -> Unit
) {
    val screenState by viewModel.screenState.collectAsState()
    val formState by viewModel.formState.collectAsState()

    // Trigger splash state timeout routing
    LaunchedEffect(key1 = true) {
        if (screenState == AuthScreenState.SPLASH) {
            delay(1800)
            viewModel.navigateTo(AuthScreenState.GATEWAY)
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF070707)),
        contentAlignment = Alignment.Center
    ) {
        AnimatedContent(
            targetState = screenState,
            transitionSpec = {
                fadeIn() togetherWith fadeOut()
            },
            label = "AuthScreenTransitions"
        ) { state ->
            when (state) {
                AuthScreenState.SPLASH -> SplashView()
                AuthScreenState.GATEWAY -> GatewayView(viewModel)
                AuthScreenState.SIGN_IN -> SignInView(viewModel, formState, onSignInSuccess)
                AuthScreenState.REGISTER -> RegisterView(viewModel, formState, onSignInSuccess)
            }
        }
    }
}

@Composable
fun SplashView() {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
        modifier = Modifier.fillMaxSize().padding(24.dp)
    ) {
         ZebraLogo(size = 180.dp)
         Spacer(modifier = Modifier.height(32.dp))
         CircularProgressIndicator(
             color = Color(0xFF0D47A1),
             strokeWidth = 2.dp,
             modifier = Modifier.size(24.dp)
         )
    }
}

@Composable
fun GatewayView(viewModel: AuthViewModel) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
        modifier = Modifier.fillMaxWidth().padding(32.dp)
    ) {
        ZebraLogo(size = 110.dp)
        Spacer(modifier = Modifier.height(48.dp))

        Text(
            text = "LOADMATE PLUS",
            fontSize = 24.sp,
            fontWeight = FontWeight.Medium,
            color = Color.White,
            letterSpacing = 4.sp,
            textAlign = TextAlign.Center
        )
        Text(
            text = "by Kalahari Cargo",
            fontSize = 11.sp,
            color = Color.Gray,
            letterSpacing = 1.5.sp,
            modifier = Modifier.padding(top = 4.dp, bottom = 54.dp)
        )

        Button(
            onClick = { viewModel.navigateTo(AuthScreenState.SIGN_IN) },
            colors = ButtonDefaults.buttonColors(
                containerColor = Color.White,
                contentColor = Color.Black
            ),
            shape = RoundedCornerShape(8.dp),
            modifier = Modifier.fillMaxWidth().height(50.dp)
        ) {
            Text("SIGN IN TO PANEL", fontWeight = FontWeight.SemiBold, letterSpacing = 1.2.sp)
        }

        Spacer(modifier = Modifier.height(14.dp))

        OutlinedButton(
            onClick = { viewModel.navigateTo(AuthScreenState.REGISTER) },
            colors = ButtonDefaults.outlinedButtonColors(
                contentColor = Color.White
            ),
            shape = RoundedCornerShape(8.dp),
            modifier = Modifier.fillMaxWidth().height(50.dp),
            border = borderStroke(1.dp, Color(0xFF222222))
        ) {
            Text("CREATE NEW ACCOUNT", fontWeight = FontWeight.Normal, letterSpacing = 1.2.sp)
        }
    }
}

@Composable
fun SignInView(
    viewModel: AuthViewModel,
    formState: com.kalahari.loadmate.viewmodel.AuthFormState,
    onSuccess: (String) -> Unit
) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(30.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        ZebraLogo(size = 76.dp)
        Spacer(modifier = Modifier.height(24.dp))

        Text(
            text = "SIGN IN MANIFESTS",
            fontSize = 15.sp,
            fontWeight = FontWeight.Medium,
            color = Color.White,
            letterSpacing = 2.sp
        )

        Spacer(modifier = Modifier.height(30.dp))

        OutlinedTextField(
            value = formState.signInEmail,
            onValueChange = { viewModel.updateSignInEmail(it) },
            label = { Text("Professional Cargo Email") },
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Color.White,
                unfocusedBorderColor = Color(0xFF222222),
                focusedLabelColor = Color.White,
                unfocusedLabelColor = Color.Gray
            ),
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(14.dp))

        OutlinedTextField(
            value = formState.signInPassword,
            onValueChange = { viewModel.updateSignInPassword(it) },
            label = { Text("Safety Passcode") },
            visualTransformation = PasswordVisualTransformation(),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Color.White,
                unfocusedBorderColor = Color(0xFF222222),
                focusedLabelColor = Color.White,
                unfocusedLabelColor = Color.Gray
            ),
            modifier = Modifier.fillMaxWidth()
        )

        if (formState.errorMessage != null) {
            Text(
                text = formState.errorMessage,
                color = Color(0xFFFF453A),
                fontSize = 11.sp,
                modifier = Modifier.padding(top = 10.dp)
            )
        }

        Spacer(modifier = Modifier.height(28.dp))

        Button(
            onClick = { viewModel.submitSignIn(onSuccess) },
            colors = ButtonDefaults.buttonColors(
                containerColor = Color.White,
                contentColor = Color.Black
            ),
            shape = RoundedCornerShape(8.dp),
            modifier = Modifier.fillMaxWidth().height(48.dp),
            enabled = !formState.isLoading
        ) {
            Text("SECURE LOGIN", fontWeight = FontWeight.SemiBold, letterSpacing = 1.sp)
        }

        Spacer(modifier = Modifier.height(12.dp))

        OutlinedButton(
            onClick = { viewModel.submitGoogleSignIn(onSuccess) },
            colors = ButtonDefaults.outlinedButtonColors(
                contentColor = Color.White
            ),
            border = borderStroke(1.dp, Color(0xFF222222)),
            shape = RoundedCornerShape(8.dp),
            modifier = Modifier.fillMaxWidth().height(48.dp)
        ) {
            Text("SIGN IN WITH GOOGLE", fontWeight = FontWeight.Normal, letterSpacing = 0.5.sp)
        }

        Spacer(modifier = Modifier.height(24.dp))

        Text(
            text = "Back to Gateway",
            color = Color.Gray,
            fontSize = 12.sp,
            modifier = Modifier.clickable { viewModel.navigateTo(AuthScreenState.GATEWAY) }
        )
    }
}

@Composable
fun RegisterView(
    viewModel: AuthViewModel,
    formState: com.kalahari.loadmate.viewmodel.AuthFormState,
    onSuccess: (String) -> Unit
) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(28.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        ZebraLogo(size = 68.dp)
        Spacer(modifier = Modifier.height(16.dp))

        Text(
            text = "CLIENT REGISTRATION",
            fontSize = 15.sp,
            fontWeight = FontWeight.Medium,
            color = Color.White,
            letterSpacing = 2.sp
        )

        Spacer(modifier = Modifier.height(20.dp))

        OutlinedTextField(
            value = formState.registerName,
            onValueChange = { viewModel.updateRegisterName(it) },
            label = { Text("Full Name / Corporation") },
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Color.White,
                unfocusedBorderColor = Color(0xFF222222),
                focusedLabelColor = Color.White,
                unfocusedLabelColor = Color.Gray
            ),
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(10.dp))

        OutlinedTextField(
            value = formState.registerEmail,
            onValueChange = { viewModel.updateRegisterEmail(it) },
            label = { Text("Professional Email Address") },
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Color.White,
                unfocusedBorderColor = Color(0xFF222222),
                focusedLabelColor = Color.White,
                unfocusedLabelColor = Color.Gray
            ),
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(10.dp))

        OutlinedTextField(
            value = formState.registerPhone,
            onValueChange = { viewModel.updateRegisterPhone(it) },
            label = { Text("Active Phone (+267)") },
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Color.White,
                unfocusedBorderColor = Color(0xFF222222),
                focusedLabelColor = Color.White,
                unfocusedLabelColor = Color.Gray
            ),
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(10.dp))

        OutlinedTextField(
            value = formState.registerPassword,
            onValueChange = { viewModel.updateRegisterPassword(it) },
            label = { Text("Access Passcode (8+ Char)") },
            visualTransformation = PasswordVisualTransformation(),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Color.White,
                unfocusedBorderColor = Color(0xFF222222),
                focusedLabelColor = Color.White,
                unfocusedLabelColor = Color.Gray
            ),
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(16.dp))

        // Premium account type selector Segmented Toggle
        Text(
            text = "TRANSIT manifest class",
            fontSize = 9.sp,
            color = Color.Gray,
            letterSpacing = 1.sp,
            modifier = Modifier.align(Alignment.Start).padding(bottom = 6.dp)
        )
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(38.dp)
                .border(1.dp, Color(0xFF222222), RoundedCornerShape(6.dp))
                .clip(RoundedCornerShape(6.dp))
        ) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight()
                    .background(if (formState.registerAccountType == AccountType.PERSONAL) Color.White else Color.Transparent)
                    .clickable { viewModel.updateRegisterAccountType(AccountType.PERSONAL) },
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "Personal User",
                    color = if (formState.registerAccountType == AccountType.PERSONAL) Color.Black else Color.Gray,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium
                )
            }
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight()
                    .background(if (formState.registerAccountType == AccountType.COMMERCIAL) Color.White else Color.Transparent)
                    .clickable { viewModel.updateRegisterAccountType(AccountType.COMMERCIAL) },
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "Commercial Client",
                    color = if (formState.registerAccountType == AccountType.COMMERCIAL) Color.Black else Color.Gray,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium
                )
            }
        }

        if (formState.errorMessage != null) {
            Text(
                text = formState.errorMessage,
                color = Color(0xFFFF453A),
                fontSize = 11.sp,
                modifier = Modifier.padding(top = 10.dp)
            )
        }

        Spacer(modifier = Modifier.height(24.dp))

        Button(
            onClick = { viewModel.submitRegister(onSuccess) },
            colors = ButtonDefaults.buttonColors(
                containerColor = Color.White,
                contentColor = Color.Black
            ),
            shape = RoundedCornerShape(8.dp),
            modifier = Modifier.fillMaxWidth().height(48.dp),
            enabled = !formState.isLoading
        ) {
            Text("ESTABLISH MANIFEST", fontWeight = FontWeight.SemiBold, letterSpacing = 1.sp)
        }

        Spacer(modifier = Modifier.height(18.dp))

        Text(
            text = "Back to Gateway",
            color = Color.Gray,
            fontSize = 12.sp,
            modifier = Modifier.clickable { viewModel.navigateTo(AuthScreenState.GATEWAY) }
        )
    }
}

@Composable
fun ZebraLogo(size: Dp) {
    Box(
        modifier = Modifier
            .size(size)
            .background(Color(0xFF030712), shape = CircleShape)
            .border(1.dp, Color(0xFF1D5C8A), CircleShape),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier.padding(4.dp)
        ) {
            Text(
                text = "🦓",
                fontSize = (size.value * 0.35f).sp,
                lineHeight = (size.value * 0.35f).sp
            )
            Spacer(modifier = Modifier.height((size.value * 0.04f).dp))
            Text(
                text = "LoadMate+",
                color = Color.White,
                fontWeight = FontWeight.Bold,
                fontSize = (size.value * 0.12f).sp,
                letterSpacing = 0.5.sp,
                lineHeight = (size.value * 0.14f).sp
            )
            Text(
                text = "by Kalahari Cargo",
                color = Color(0xFF90CAF9),
                fontWeight = FontWeight.Medium,
                fontSize = (size.value * 0.07f).sp,
                letterSpacing = 0.2.sp,
                lineHeight = (size.value * 0.08f).sp
            )
        }
    }
}

fun borderStroke(width: Dp, color: Color): androidx.compose.foundation.BorderStroke {
    return androidx.compose.foundation.BorderStroke(width, color)
}
