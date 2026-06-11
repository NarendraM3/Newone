package com.retailshop.models

data class Product(
    val id: String,
    val name: String,
    val weight: String,
    val price: Double,
    val discount: Int,
    val imageUrl: String
)