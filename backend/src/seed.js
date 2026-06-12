import bcrypt from 'bcryptjs';
import pool from './config/db.js';

const categories = [
  { name: 'Grocery', icon: 'ShoppingCart' },
  { name: 'Dairy & Eggs', icon: 'Milk' },
  { name: 'Snacks', icon: 'Candy' },
  { name: 'Beverages', icon: 'CupSoda' },
  { name: 'Fruits & Veg', icon: 'Apple' },
  { name: 'Electronics', icon: 'Smartphone' },
  { name: 'Fashion', icon: 'Shirt' },
  { name: 'Home', icon: 'Home' },
  { name: 'Beauty', icon: 'Sparkles' },
];

const products = [
  // Grocery / Staples
  {
    name: 'Fortune Sunlite Refined Sunflower Oil',
    price: 155.00,
    originalPrice: 175.00,
    rating: 4.8,
    reviewsCount: 5400,
    images: ['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600'],
    description: 'Fortune Sunlite Refined Sunflower Oil is a light, healthy and nutritious cooking oil.',
    stock: 500,
    discount: '11%',
    tags: ['oil', 'staples', 'grocery'],
    categoryName: 'Grocery'
  },
  {
    name: 'Aashirvaad Select Sharbati Atta',
    price: 280.00,
    originalPrice: 320.00,
    rating: 4.9,
    reviewsCount: 8900,
    images: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600'],
    description: 'Aashirvaad Select is a premium quality atta made from the King of Wheat.',
    stock: 300,
    discount: '12%',
    tags: ['atta', 'staples', 'flour'],
    categoryName: 'Grocery'
  },
  {
    name: 'TATA Salt - Vaccum Evaporated',
    price: 28.00,
    originalPrice: 28.00,
    rating: 4.9,
    reviewsCount: 15000,
    images: ['https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=600'],
    description: 'Desh Ka Namak - Tata Salt offers a consistent salty taste.',
    stock: 1000,
    discount: null,
    tags: ['salt', 'staples'],
    categoryName: 'Grocery'
  },

  // Dairy & Eggs
  {
    name: 'Amul Taaza Homogenised Toned Milk',
    price: 72.00,
    originalPrice: 72.00,
    rating: 4.7,
    reviewsCount: 12000,
    images: ['https://images.unsplash.com/photo-1563636619-e9107da5a76a?w=600'],
    description: 'Amul Taaza Toned Milk is fresh and healthy milk.',
    stock: 200,
    discount: null,
    tags: ['milk', 'dairy'],
    categoryName: 'Dairy & Eggs'
  },
  {
    name: 'Amul Butter - Pasteurized',
    price: 275.00,
    originalPrice: 280.00,
    rating: 4.9,
    reviewsCount: 9500,
    images: ['https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600'],
    description: 'Amul Butter is made from the finest fresh cream.',
    stock: 150,
    discount: '2%',
    tags: ['butter', 'dairy'],
    categoryName: 'Dairy & Eggs'
  },
  {
    name: 'Farm Fresh White Eggs - Pack of 6',
    price: 55.00,
    originalPrice: 65.00,
    rating: 4.6,
    reviewsCount: 4500,
    images: ['https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=600'],
    description: 'Farm fresh white eggs, high in protein and nutrition.',
    stock: 100,
    discount: '15%',
    tags: ['eggs', 'protein', 'dairy'],
    categoryName: 'Dairy & Eggs'
  },

  // Snacks & Beverages
  {
    name: "Lay's Classic Salted Potato Chips",
    price: 20.00,
    originalPrice: 20.00,
    rating: 4.5,
    reviewsCount: 20000,
    images: ['https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600'],
    description: "Lay's Classic Salted Potato Chips are made from best quality potatoes.",
    stock: 800,
    discount: null,
    tags: ['chips', 'snacks', 'lays'],
    categoryName: 'Snacks'
  },
  {
    name: 'Coca-Cola Soft Drink 750ml',
    price: 45.00,
    originalPrice: 50.00,
    rating: 4.7,
    reviewsCount: 15000,
    images: ['https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600'],
    description: 'Refresh yourself with the great taste of Coca-Cola.',
    stock: 400,
    discount: '10%',
    tags: ['drink', 'beverages', 'coke'],
    categoryName: 'Beverages'
  },
  {
    name: 'Cadbury Dairy Milk Silk Chocolate',
    price: 80.00,
    originalPrice: 85.00,
    rating: 4.9,
    reviewsCount: 12000,
    images: ['https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=600'],
    description: 'The classic taste of Cadbury chocolates enriched with the goodness of milk.',
    stock: 600,
    discount: '6%',
    tags: ['chocolate', 'snacks', 'sweet'],
    categoryName: 'Snacks'
  },

  // Fruits & Veg
  {
    name: 'Fresh Banana (Robusta) - 1kg',
    price: 48.00,
    originalPrice: 60.00,
    rating: 4.5,
    reviewsCount: 8000,
    images: ['https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=600'],
    description: 'Fresh and ripe bananas, high in potassium and energy.',
    stock: 100,
    discount: '20%',
    tags: ['fruit', 'banana', 'fresh'],
    categoryName: 'Fruits & Veg'
  },
  {
    name: 'Onion (Pyaj) - 1kg',
    price: 35.00,
    originalPrice: 45.00,
    rating: 4.4,
    reviewsCount: 15000,
    images: ['https://images.unsplash.com/photo-1508747703725-719777637510?w=600'],
    description: 'Fresh pink onions, perfect for every kitchen.',
    stock: 200,
    discount: '22%',
    tags: ['vegetable', 'onion', 'fresh'],
    categoryName: 'Fruits & Veg'
  },

  // Electronics
  {
    name: 'Sony WH-1000XM5 Wireless Headphones',
    price: 24990.00,
    originalPrice: 34990.00,
    rating: 4.8,
    reviewsCount: 1240,
    images: ['https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600'],
    description: 'Industry leading noise canceling with two processors and 8 microphones.',
    stock: 50,
    discount: '28%',
    tags: ['headphones', 'wireless', 'noise-cancelling', 'sony'],
    categoryName: 'Electronics'
  },
  {
    name: 'Minimalist Smart Watch Pro',
    price: 4999.00,
    originalPrice: 7999.00,
    rating: 4.6,
    reviewsCount: 856,
    images: ['https://images.unsplash.com/photo-1660844817855-3ecc7ef21f12?w=600'],
    description: 'Track your fitness, heart rate, and notifications.',
    stock: 100,
    discount: '37%',
    tags: ['smartwatch', 'wearable', 'fitness', 'minimalist'],
    categoryName: 'Electronics'
  },
  {
    name: 'Urban Explorer Sneakers',
    price: 2999.00,
    originalPrice: 4500.00,
    rating: 4.9,
    reviewsCount: 2100,
    images: ['https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600'],
    description: 'Comfort meets style with these versatile urban sneakers.',
    stock: 200,
    discount: '33%',
    tags: ['sneakers', 'shoes', 'fashion', 'urban'],
    categoryName: 'Fashion'
  },
  {
    name: 'Classic Leather Backpack',
    price: 1899.00,
    originalPrice: 2499.00,
    rating: 4.7,
    reviewsCount: 432,
    images: ['https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=600'],
    description: 'Premium handcrafted leather backpack with dedicated laptop compartment.',
    stock: 75,
    discount: '24%',
    tags: ['backpack', 'leather', 'accessories', 'travel'],
    categoryName: 'Beauty'
  },
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query('DELETE FROM reviews');
    await client.query('DELETE FROM order_tracking');
    await client.query('DELETE FROM order_items');
    await client.query('DELETE FROM orders');
    await client.query('DELETE FROM cart_items');
    await client.query('DELETE FROM user_wishlist');
    await client.query('DELETE FROM addresses');
    await client.query('DELETE FROM products');
    await client.query('DELETE FROM categories');
    await client.query('DELETE FROM users');

    const adminPassword = await bcrypt.hash('Admin@123', 12);
    const guestPassword = await bcrypt.hash('Guest@123', 12);

    await client.query(
      `INSERT INTO users (name, email, password, role, is_verified) VALUES ($1, $2, $3, $4, true) ON CONFLICT (email) DO NOTHING`,
      ['Admin', 'admin@nutdelight.com', adminPassword, 'admin']
    );
    await client.query(
      `INSERT INTO users (name, email, password, role, is_verified) VALUES ($1, $2, $3, $4, true) ON CONFLICT (email) DO NOTHING`,
      ['Guest User', 'guest@nutdelight.app', guestPassword, 'customer']
    );
    console.log('Created/verified admin (admin@nutdelight.com) and guest users');

    const categoryMap = {};
    for (const cat of categories) {
      const { rows } = await client.query(
        'INSERT INTO categories (name, icon) VALUES ($1, $2) ON CONFLICT (name) DO UPDATE SET icon = EXCLUDED.icon RETURNING id, name',
        [cat.name, cat.icon]
      );
      categoryMap[cat.name] = rows[0].id;
    }
    console.log(`Seeded ${categories.length} categories`);

    let productCount = 0;
    for (const p of products) {
      const { categoryName, ...rest } = p;
      const categoryId = categoryMap[categoryName] || categoryMap['Electronics'];
      await client.query(
        `INSERT INTO products (name, description, price, original_price, images, category_id, stock, rating, reviews_count, discount, tags)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          rest.name, rest.description, rest.price,
          rest.originalPrice || null, rest.images, categoryId,
          rest.stock, rest.rating, rest.reviewsCount,
          rest.discount || null, rest.tags || [],
        ]
      );
      productCount++;
    }
    console.log(`Seeded ${productCount} products`);

    await client.query('COMMIT');
    console.log('Seed complete!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
