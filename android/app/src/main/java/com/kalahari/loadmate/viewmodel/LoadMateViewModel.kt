package com.kalahari.loadmate.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

// UI state structures
data class AuthState(
    val email: String? = null,
    val isAuthenticated: Boolean = false,
    val isLoading: Boolean = false,
    val hasZebraPermission: Boolean = false
)

data class TransportTask(
    val id: String,
    val cargo: String,
    val origin: String,
    val destination: String,
    val weight: String,
    val status: String, // "REQUEST", "ASSIGNED", "TRANSIT", "ARRIVED", "COMPLETED"
    val timestamp: String
)

data class FleetTruck(
    val id: String,
    val company: String,
    val rate: String,
    val type: String, // Heavy, Refrigerated, Tipper, Box Carrier
    val rating: Double,
    val trustScore: Int
)

data class SupplyMessage(
    val senderName: String,
    val text: String,
    val time: String,
    val isFromUser: Boolean,
    val isEncrypted: Boolean = true
)

data class InvoiceDoc(
    val id: String,
    val title: String,
    val category: String, // "Invoice", "POD", "Clearance"
    val size: String,
    val date: String
)

class LoadMateViewModel : ViewModel() {

    private val _authState = MutableStateFlow(AuthState())
    val authState: StateFlow<AuthState> = _authState.asStateFlow()

    private val _isCommercialView = MutableStateFlow(false)
    val isCommercialView: StateFlow<Boolean> = _isCommercialView.asStateFlow()

    private val _activeTasks = MutableStateFlow<List<TransportTask>>(emptyList())
    val activeTasks: StateFlow<List<TransportTask>> = _activeTasks.asStateFlow()

    private val _fleetTrucks = MutableStateFlow<List<FleetTruck>>(emptyList())
    val fleetTrucks: StateFlow<List<FleetTruck>> = _fleetTrucks.asStateFlow()

    private val _chatFeed = MutableStateFlow<List<SupplyMessage>>(emptyList())
    val chatFeed: StateFlow<List<SupplyMessage>> = _chatFeed.asStateFlow()

    private val _vaultDocs = MutableStateFlow<List<InvoiceDoc>>(emptyList())
    val vaultDocs: StateFlow<List<InvoiceDoc>> = _vaultDocs.asStateFlow()

    private val _escrowBalance = MutableStateFlow(24500.0)
    val escrowBalance: StateFlow<Double> = _escrowBalance.asStateFlow()

    init {
        loadMockData()
    }

    private fun loadMockData() {
        viewModelScope.launch(Dispatchers.Default) {
            _activeTasks.value = listOf(
                TransportTask("TX-902", "Refined Botswana Salt", "Sua Pan", "Durban Corridor", "22 MT", "TRANSIT", "04 Jun, 12:30"),
                TransportTask("TX-344", "Bulk Coals", "Morupule Mine", "Gaborone East", "34 MT", "REQUEST", "04 Jun, 09:12"),
                TransportTask("TX-881", "Medicinals & Supps", "O.R. Tambo", "Francistown Central", "5 MT", "COMPLETED", "03 Jun, 15:45")
            )

            _fleetTrucks.value = listOf(
                FleetTruck("TR-102", "Kalahari Logistics Group", "P8,500/day", "Heavy", 4.9, 98),
                FleetTruck("TR-544", "Mmamashia Cold Storage", "P6,200/day", "Refrigerated", 4.7, 95),
                FleetTruck("TR-392", "Okavango Tipper Carriers", "P9,100/day", "Tipper", 4.5, 91),
                FleetTruck("TR-881", "Naledi Express Couriers", "P3,900/day", "Box Carrier", 4.8, 96)
            )

            _chatFeed.value = listOf(
                SupplyMessage("Central Freight Dispatcher", "The Ramatlabama borders checks are slow today. Approx 4.5 hrs delay on cross-border nodes.", "16:15", false),
                SupplyMessage("Owner Driver (You)", "Acknowledged. Sealed GPS tracker payload is locked with the ex-ante biometric escrow keys.", "16:18", true)
            )

            _vaultDocs.value = listOf(
                InvoiceDoc("DOC-112", "E-Invoice-TX-881.pdf", "Invoice", "184 KB", "03 Jun, 2026"),
                InvoiceDoc("DOC-908", "ProofOfDelivery_KanyeExpress.pdf", "POD", "482 KB", "02 Jun, 2026"),
                InvoiceDoc("DOC-344", "SADC_Transit_Clearance_SuaPan.pdf", "Clearance", "1.2 MB", "01 Jun, 2026")
            )
        }
    }

    fun handleGoogleLogin(email: String) {
        viewModelScope.launch(Dispatchers.Default) {
            _authState.value = _authState.value.copy(isLoading = true)
            delay(1500) // Simulated background dispatcher processing network latency
            _authState.value = AuthState(
                email = email,
                isAuthenticated = true,
                isLoading = false,
                hasZebraPermission = true
            )
        }
    }

    fun toggleViewMode() {
        _isCommercialView.value = !_isCommercialView.value
    }

    fun stepForwardTask(taskId: String) {
        viewModelScope.launch(Dispatchers.Default) {
            val updated = _activeTasks.value.map { task ->
                if (task.id == taskId) {
                    val nextStatus = when (task.status) {
                        "REQUEST" -> "ASSIGNED"
                        "ASSIGNED" -> "TRANSIT"
                        "TRANSIT" -> "ARRIVED"
                        "ARRIVED" -> "COMPLETED"
                        else -> task.status
                    }
                    task.copy(status = nextStatus)
                } else {
                    task
                }
            }
            _activeTasks.value = updated
        }
    }

    fun postNewMessage(text: String) {
        viewModelScope.launch(Dispatchers.Default) {
            val userMsg = SupplyMessage("Owner Driver (You)", text, "Just Now", true)
            _chatFeed.value = _chatFeed.value + userMsg
            
            delay(1200) // typing wait simulation
            val replyMsg = SupplyMessage(
                "Central Freight Dispatcher", 
                "Received and decrypted under TLS payload. Continuing automated GPS geo-fenced verification loops.", 
                "Just Now", 
                false
            )
            _chatFeed.value = _chatFeed.value + replyMsg
        }
    }

    fun releaseEscrowFunds(amount: Double) {
        viewModelScope.launch(Dispatchers.Default) {
            if (_escrowBalance.value >= amount) {
                _escrowBalance.value = _escrowBalance.value - amount
            }
        }
    }
}
