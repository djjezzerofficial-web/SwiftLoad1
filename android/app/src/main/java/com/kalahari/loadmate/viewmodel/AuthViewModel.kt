package com.kalahari.loadmate.viewmodel

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

enum class AuthScreenState {
    SPLASH,
    GATEWAY,   // Option to choose Sign In vs Create Account
    SIGN_IN,
    REGISTER
}

enum class AccountType {
    PERSONAL,
    COMMERCIAL
}

data class AuthFormState(
    val isLoading: Boolean = false,
    val errorMessage: String? = null,
    
    // Sign-In credentials
    val signInEmail: String = "",
    val signInPassword: String = "",
    
    // Registration particulars
    val registerName: String = "",
    val registerEmail: String = "",
    val registerPhone: String = "",
    val registerPassword: String = "",
    val registerAccountType: AccountType = AccountType.PERSONAL
)

class AuthViewModel : ViewModel() {
    private val _screenState = MutableStateFlow(AuthScreenState.SPLASH)
    val screenState: StateFlow<AuthScreenState> = _screenState.asStateFlow()

    private val _formState = MutableStateFlow(AuthFormState())
    val formState: StateFlow<AuthFormState> = _formState.asStateFlow()

    private val _isAuthenticated = MutableStateFlow(false)
    val isAuthenticated: StateFlow<Boolean> = _isAuthenticated.asStateFlow()

    private val _userEmail = MutableStateFlow<String?>(null)
    val userEmail: StateFlow<String?> = _userEmail.asStateFlow()

    fun navigateTo(state: AuthScreenState) {
        _screenState.value = state
        _formState.value = _formState.value.copy(errorMessage = null)
    }

    fun updateSignInEmail(value: String) {
        _formState.value = _formState.value.copy(signInEmail = value)
    }

    fun updateSignInPassword(value: String) {
        _formState.value = _formState.value.copy(signInPassword = value)
    }

    fun updateRegisterName(value: String) {
        _formState.value = _formState.value.copy(registerName = value)
    }

    fun updateRegisterEmail(value: String) {
        _formState.value = _formState.value.copy(registerEmail = value)
    }

    fun updateRegisterPhone(value: String) {
        _formState.value = _formState.value.copy(registerPhone = value)
    }

    fun updateRegisterPassword(value: String) {
        _formState.value = _formState.value.copy(registerPassword = value)
    }

    fun updateRegisterAccountType(value: AccountType) {
        _formState.value = _formState.value.copy(registerAccountType = value)
    }

    fun clearError() {
        _formState.value = _formState.value.copy(errorMessage = null)
    }

    fun submitSignIn(onSuccess: (String) -> Unit) {
        val currentState = _formState.value
        if (currentState.signInEmail.isBlank() || currentState.signInPassword.isBlank()) {
            _formState.value = currentState.copy(errorMessage = "Access credentials cannot be blank.")
            return
        }
        _formState.value = currentState.copy(isLoading = true, errorMessage = null)
        
        // Simulating immediate execution transition
        _isAuthenticated.value = true
        _userEmail.value = currentState.signInEmail
        _formState.value = _formState.value.copy(isLoading = false)
        onSuccess(currentState.signInEmail)
    }

    fun submitRegister(onSuccess: (String) -> Unit) {
        val currentState = _formState.value
        if (currentState.registerName.isBlank() || currentState.registerEmail.isBlank() || 
            currentState.registerPhone.isBlank() || currentState.registerPassword.isBlank()) {
            _formState.value = currentState.copy(errorMessage = "All registration fields are required.")
            return
        }
        _formState.value = currentState.copy(isLoading = true, errorMessage = null)
        
        // Simulating registration completion and authentication success
        _isAuthenticated.value = true
        _userEmail.value = currentState.registerEmail
        _formState.value = _formState.value.copy(isLoading = false)
        onSuccess(currentState.registerEmail)
    }

    fun submitGoogleSignIn(onSuccess: (String) -> Unit) {
        _formState.value = _formState.value.copy(isLoading = true, errorMessage = null)
        val targetEmail = "carrier@kalahari.co.bw"
        _isAuthenticated.value = true
        _userEmail.value = targetEmail
        _formState.value = _formState.value.copy(isLoading = false)
        onSuccess(targetEmail)
    }

    fun signOut() {
        _isAuthenticated.value = false
        _userEmail.value = null
        _screenState.value = AuthScreenState.GATEWAY
        _formState.value = AuthFormState()
    }
}
