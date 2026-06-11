package com.retailshop.fragments

import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.fragment.app.viewModels
import androidx.navigation.fragment.findNavController
import com.retailshop.R
import com.retailshop.databinding.FragmentHomeBinding
import com.retailshop.models.Category
import com.retailshop.models.Product
import com.retailshop.viewmodels.AuthViewModel

class HomeFragment : Fragment() {

    private var _binding: FragmentHomeBinding? = null
    private val binding get() = _binding!!
    private val authViewModel: AuthViewModel by viewModels()

    private val sliderHandler = Handler(Looper.getMainLooper())
    private val sliderRunnable = object : Runnable {
        override fun run() {
            _binding?.let {
                var currentItem = it.bannerViewPager.currentItem
                currentItem++
                val adapter = it.bannerViewPager.adapter
                if (adapter != null && currentItem >= adapter.itemCount) {
                    currentItem = 0
                }
                it.bannerViewPager.setCurrentItem(currentItem, true)
                sliderHandler.postDelayed(this, 3000)
            }
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentHomeBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.profileImage.setOnClickListener {
            if (authViewModel.isLoggedIn()) {
                findNavController().navigate(R.id.profileFragment)
            } else {
                findNavController().navigate(R.id.loginFragment)
            }
        }
        
        setupCategories()
        setupPopularProducts()
        setupBannerSlider()
    }

    private fun setupBannerSlider() {
        val images = listOf(
            R.drawable.ic_home,
            R.drawable.ic_home,
            R.drawable.ic_home
        )
        binding.bannerViewPager.adapter = com.retailshop.adapters.BannerAdapter(images)
        sliderHandler.removeCallbacks(sliderRunnable)
        sliderHandler.postDelayed(sliderRunnable, 3000)
    }

    private fun setupCategories() {
        val categories = listOf(
            Category("1", "Almonds", ""),
            Category("2", "Cashews", ""),
            Category("3", "Walnuts", ""),
            Category("4", "Pistachios", ""),
            Category("5", "Raisins", ""),
            Category("6", "Dates", ""),
            Category("7", "Mixed Nuts", ""),
            Category("8", "Gift Boxes", "")
        )
        binding.rvCategories.layoutManager = androidx.recyclerview.widget.GridLayoutManager(context, 4)
        binding.rvCategories.adapter = com.retailshop.adapters.CategoryAdapter(categories)
    }

    private fun setupPopularProducts() {
        val products = listOf(
            Product("1", "Premium Almonds", "500g", 499.0, 20, ""),
            Product("2", "Cashew Nuts", "250g", 299.0, 15, ""),
            Product("3", "Organic Walnuts", "200g", 349.0, 10, ""),
            Product("4", "Pistachio Roasted", "250g", 399.0, 25, "")
        )
        binding.rvPopularProducts.adapter = com.retailshop.adapters.ProductAdapter(products)
    }

    override fun onDestroyView() {
        sliderHandler.removeCallbacks(sliderRunnable)
        super.onDestroyView()
        _binding = null
    }
}