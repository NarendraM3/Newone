package com.retailshop

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import androidx.appcompat.app.AppCompatActivity
import com.retailshop.databinding.ActivitySplashBinding
import com.retailshop.repository.AuthRepository

class SplashActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySplashBinding
    private val authRepository = AuthRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySplashBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // Delay for 2 seconds then navigate
        Handler(Looper.getMainLooper()).postDelayed({
            checkLoginAndNavigate()
        }, 2000)
    }

    private fun checkLoginAndNavigate() {
        if (authRepository.isLoggedIn()) {
            startActivity(Intent(this, MainActivity::class.java))
        } else {
            // Requirement says: If Not Logged In -> Login Screen
            // In my fragment design, Login is a destination in nav_graph.
            // I'll start MainActivity and it will decide or I can have LoginActivity.
            // Let's stick to starting MainActivity and let it handle navigation if needed.
            // OR start MainActivity with a flag to show Login.
            val intent = Intent(this, MainActivity::class.java)
            intent.putExtra("SHOW_LOGIN", true)
            startActivity(intent)
        }
        finish()
    }
}