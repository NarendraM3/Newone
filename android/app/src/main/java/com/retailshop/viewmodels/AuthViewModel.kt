package com.retailshop.viewmodels

import androidx.lifecycle.ViewModel
import com.retailshop.repository.AuthRepository

class AuthViewModel : ViewModel() {
    private val repository = AuthRepository()

    fun isLoggedIn() = repository.isLoggedIn()

    fun logout() {
        repository.logout()
    }
}