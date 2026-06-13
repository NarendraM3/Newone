import bcrypt from 'bcryptjs';
import pool from './config/db.js';

const categories = [
  { name: 'Almonds', icon: 'Nut', display_order: 1 },
  { name: 'Cashews', icon: 'Nut', display_order: 2 },
  { name: 'Walnuts', icon: 'Nut', display_order: 3 },
  { name: 'Dates', icon: 'CalendarDays', display_order: 4 },
  { name: 'Figs', icon: 'Cherry', display_order: 5 },
  { name: 'Raisins', icon: 'Grape', display_order: 6 },
  { name: 'Berries', icon: 'Apple', display_order: 7 },
  { name: 'Seeds', icon: 'Sprout', display_order: 8 },
  { name: 'Gift Boxes', icon: 'Gift', display_order: 9 },
  { name: 'Premium Dry Fruits', icon: 'Star', display_order: 10 },
  { name: 'Combo Packs', icon: 'Package', display_order: 11 },
  { name: 'Healthy Snacks', icon: 'Heart', display_order: 12 },
];

const products = [
  // Almonds
  {
    name: 'California Almonds (Raw)',
    price: 499.00,
    originalPrice: 599.00,
    rating: 4.8,
    reviewsCount: 3200,
    images: ['https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600'],
    description: 'Premium raw California almonds, rich in protein, fiber and healthy fats. Perfect for daily snacking.',
    stock: 500,
    discount: '17%',
    tags: ['almonds', 'raw', 'california', 'nuts'],
    categoryName: 'Almonds',
    weight: '500g'
  },
  {
    name: 'Mamra Almonds (Giri)',
    price: 899.00,
    originalPrice: 1099.00,
    rating: 4.9,
    reviewsCount: 1800,
    images: ['https://images.unsplash.com/photo-1567599757702-2e3f0d26d052?w=600'],
    description: 'Premium Mamra almonds from Iran, known for their rich flavor and high oil content.',
    stock: 200,
    discount: '18%',
    tags: ['almonds', 'mamra', 'premium', 'imported'],
    categoryName: 'Almonds',
    weight: '250g'
  },
  {
    name: 'Roasted Almonds (Salted)',
    price: 449.00,
    originalPrice: 549.00,
    rating: 4.7,
    reviewsCount: 2400,
    images: ['https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600'],
    description: 'Crunchy roasted almonds with a light salted seasoning. Ready-to-eat healthy snack.',
    stock: 400,
    discount: '18%',
    tags: ['almonds', 'roasted', 'salted', 'snack'],
    categoryName: 'Almonds',
    weight: '500g'
  },

  // Cashews
  {
    name: 'W180 Cashews (Premium)',
    price: 799.00,
    originalPrice: 949.00,
    rating: 4.9,
    reviewsCount: 4500,
    images: ['https://images.unsplash.com/photo-1563412885-139e4045eb22?w=600'],
    description: 'Premium W180 cashews, whole and creamy. The finest grade cashews for gifting and daily use.',
    stock: 400,
    discount: '16%',
    tags: ['cashews', 'w180', 'premium', 'whole'],
    categoryName: 'Cashews',
    weight: '500g'
  },
  {
    name: 'Roasted Cashews (Salted)',
    price: 699.00,
    originalPrice: 849.00,
    rating: 4.8,
    reviewsCount: 3800,
    images: ['https://images.unsplash.com/photo-1563412885-139e4045eb22?w=600'],
    description: 'Oven roasted cashews with a touch of salt. Perfect crunchy snack for any time.',
    stock: 350,
    discount: '18%',
    tags: ['cashews', 'roasted', 'salted', 'snack'],
    categoryName: 'Cashews',
    weight: '500g'
  },
  {
    name: 'Cashew Halves & Pieces',
    price: 549.00,
    originalPrice: 649.00,
    rating: 4.6,
    reviewsCount: 2100,
    images: ['https://images.unsplash.com/photo-1563412885-139e4045eb22?w=600'],
    description: 'Budget-friendly cashew halves and pieces, perfect for cooking, baking and daily use.',
    stock: 600,
    discount: '15%',
    tags: ['cashews', 'halves', 'pieces', 'cooking'],
    categoryName: 'Cashews',
    weight: '500g'
  },

  // Walnuts
  {
    name: 'Akhrot Walnuts (Whole)',
    price: 649.00,
    originalPrice: 799.00,
    rating: 4.7,
    reviewsCount: 2800,
    images: ['https://images.unsplash.com/photo-1573049004188-5df7bc387da5?w=600'],
    description: 'Whole walnuts with shells, naturally sourced. Rich in omega-3 fatty acids.',
    stock: 300,
    discount: '19%',
    tags: ['walnuts', 'akhrot', 'whole', 'omega'],
    categoryName: 'Walnuts',
    weight: '500g'
  },
  {
    name: 'Walnut Halves (Kernel)',
    price: 899.00,
    originalPrice: 1099.00,
    rating: 4.8,
    reviewsCount: 1900,
    images: ['https://images.unsplash.com/photo-1573049004188-5df7bc387da5?w=600'],
    description: 'Premium walnut halves, shelled and ready to eat. Perfect for salads and desserts.',
    stock: 250,
    discount: '18%',
    tags: ['walnuts', 'halves', 'kernel', 'shelled'],
    categoryName: 'Walnuts',
    weight: '250g'
  },
  {
    name: 'Organic Walnuts',
    price: 799.00,
    originalPrice: 999.00,
    rating: 4.9,
    reviewsCount: 1200,
    images: ['https://images.unsplash.com/photo-1573049004188-5df7bc387da5?w=600'],
    description: 'Certified organic walnuts, free from pesticides. Highest quality kernels.',
    stock: 200,
    discount: '20%',
    tags: ['walnuts', 'organic', 'premium'],
    categoryName: 'Walnuts',
    weight: '500g'
  },

  // Dates
  {
    name: 'Medjool Dates (Premium)',
    price: 599.00,
    originalPrice: 749.00,
    rating: 4.9,
    reviewsCount: 5600,
    images: ['https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=600'],
    description: 'Premium Medjool dates, large and succulent. The king of dates, naturally sweet.',
    stock: 400,
    discount: '20%',
    tags: ['dates', 'medjool', 'premium', 'sweet'],
    categoryName: 'Dates',
    weight: '500g'
  },
  {
    name: 'Khajoor (Dried Dates)',
    price: 299.00,
    originalPrice: 349.00,
    rating: 4.7,
    reviewsCount: 6800,
    images: ['https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=600'],
    description: 'Natural dried khajoor dates, rich in iron and fiber. Perfect healthy sweet snack.',
    stock: 600,
    discount: '14%',
    tags: ['dates', 'khajoor', 'dried', 'natural'],
    categoryName: 'Dates',
    weight: '500g'
  },
  {
    name: 'Seedless Dates',
    price: 399.00,
    originalPrice: 499.00,
    rating: 4.8,
    reviewsCount: 3400,
    images: ['https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=600'],
    description: 'Soft and juicy seedless dates, deseeded for convenience. Ready to eat.',
    stock: 450,
    discount: '20%',
    tags: ['dates', 'seedless', 'soft', 'convenient'],
    categoryName: 'Dates',
    weight: '500g'
  },

  // Figs
  {
    name: 'Anjeer (Dried Figs)',
    price: 849.00,
    originalPrice: 999.00,
    rating: 4.8,
    reviewsCount: 2900,
    images: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600'],
    description: 'Premium dried anjeer figs, naturally sweet and rich in fiber. Imported quality.',
    stock: 250,
    discount: '15%',
    tags: ['figs', 'anjeer', 'dried', 'fiber'],
    categoryName: 'Figs',
    weight: '500g'
  },
  {
    name: 'Turkish Dried Figs',
    price: 949.00,
    originalPrice: 1149.00,
    rating: 4.7,
    reviewsCount: 1500,
    images: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600'],
    description: 'Premium Turkish figs, large and succulent. Known for exceptional sweetness and texture.',
    stock: 200,
    discount: '17%',
    tags: ['figs', 'turkish', 'imported', 'premium'],
    categoryName: 'Figs',
    weight: '500g'
  },
  {
    name: 'Organic Figs',
    price: 699.00,
    originalPrice: 849.00,
    rating: 4.6,
    reviewsCount: 900,
    images: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600'],
    description: 'Certified organic dried figs, naturally grown without pesticides.',
    stock: 180,
    discount: '18%',
    tags: ['figs', 'organic', 'natural'],
    categoryName: 'Figs',
    weight: '250g'
  },

  // Raisins
  {
    name: 'Golden Raisins',
    price: 349.00,
    originalPrice: 419.00,
    rating: 4.7,
    reviewsCount: 4200,
    images: ['https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=600'],
    description: 'Premium golden raisins, sun-dried and naturally sweet. Perfect for baking and snacking.',
    stock: 500,
    discount: '17%',
    tags: ['raisins', 'golden', 'dried', 'sweet'],
    categoryName: 'Raisins',
    weight: '500g'
  },
  {
    name: 'Black Raisins (Kishmish)',
    price: 299.00,
    originalPrice: 369.00,
    rating: 4.8,
    reviewsCount: 5100,
    images: ['https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=600'],
    description: 'Natural black raisins, rich in iron and antioxidants. Traditional Indian kishmish.',
    stock: 600,
    discount: '19%',
    tags: ['raisins', 'black', 'kishmish', 'iron'],
    categoryName: 'Raisins',
    weight: '500g'
  },
  {
    name: 'Green Raisins',
    price: 329.00,
    originalPrice: 399.00,
    rating: 4.6,
    reviewsCount: 2800,
    images: ['https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=600'],
    description: 'Premium green raisins, large and juicy. Handpicked for quality.',
    stock: 400,
    discount: '18%',
    tags: ['raisins', 'green', 'premium', 'juicy'],
    categoryName: 'Raisins',
    weight: '500g'
  },

  // Berries
  {
    name: 'Dried Cranberries',
    price: 449.00,
    originalPrice: 549.00,
    rating: 4.7,
    reviewsCount: 3100,
    images: ['https://images.unsplash.com/photo-1584432810602-6a367c8b4e9e?w=600'],
    description: 'Sweetened dried cranberries, perfect for salads, baking and trail mixes.',
    stock: 350,
    discount: '18%',
    tags: ['berries', 'cranberries', 'dried', 'salad'],
    categoryName: 'Berries',
    weight: '500g'
  },
  {
    name: 'Goji Berries',
    price: 549.00,
    originalPrice: 699.00,
    rating: 4.8,
    reviewsCount: 1400,
    images: ['https://images.unsplash.com/photo-1584432810602-6a367c8b4e9e?w=600'],
    description: 'Premium dried goji berries, packed with antioxidants and vitamins.',
    stock: 200,
    discount: '21%',
    tags: ['berries', 'goji', 'superfood', 'antioxidants'],
    categoryName: 'Berries',
    weight: '250g'
  },
  {
    name: 'Mixed Dried Berries',
    price: 499.00,
    originalPrice: 599.00,
    rating: 4.6,
    reviewsCount: 1800,
    images: ['https://images.unsplash.com/photo-1584432810602-6a367c8b4e9e?w=600'],
    description: 'A delicious blend of cranberries, blueberries and goji berries.',
    stock: 300,
    discount: '17%',
    tags: ['berries', 'mixed', 'blend', 'trail'],
    categoryName: 'Berries',
    weight: '500g'
  },

  // Seeds
  {
    name: 'Pumpkin Seeds',
    price: 349.00,
    originalPrice: 429.00,
    rating: 4.7,
    reviewsCount: 2200,
    images: ['https://images.unsplash.com/photo-1514733670139-4d87a1941d55?w=600'],
    description: 'Raw pumpkin seeds, rich in magnesium, zinc and protein. Healthy daily snack.',
    stock: 400,
    discount: '19%',
    tags: ['seeds', 'pumpkin', 'protein', 'magnesium'],
    categoryName: 'Seeds',
    weight: '500g'
  },
  {
    name: 'Sunflower Seeds',
    price: 249.00,
    originalPrice: 299.00,
    rating: 4.6,
    reviewsCount: 3500,
    images: ['https://images.unsplash.com/photo-1519735642095-fa993550dc21?w=600'],
    description: 'Hulled sunflower seeds, perfect for snacking, salads and baking.',
    stock: 500,
    discount: '17%',
    tags: ['seeds', 'sunflower', 'snack', 'salad'],
    categoryName: 'Seeds',
    weight: '500g'
  },
  {
    name: 'Chia Seeds',
    price: 399.00,
    originalPrice: 499.00,
    rating: 4.8,
    reviewsCount: 4200,
    images: ['https://images.unsplash.com/photo-1604336766670-7f1b7b4d8a8a?w=600'],
    description: 'Premium chia seeds, rich in omega-3, fiber and protein. Superfood for smoothies.',
    stock: 350,
    discount: '20%',
    tags: ['seeds', 'chia', 'superfood', 'omega'],
    categoryName: 'Seeds',
    weight: '500g'
  },
  {
    name: 'Flax Seeds (Alsi)',
    price: 199.00,
    originalPrice: 249.00,
    rating: 4.5,
    reviewsCount: 5800,
    images: ['https://images.unsplash.com/photo-1604868140195-b1de25ee7afd?w=600'],
    description: 'Whole brown flax seeds, rich in omega-3 fatty acids and dietary fiber.',
    stock: 600,
    discount: '20%',
    tags: ['seeds', 'flax', 'alsi', 'omega'],
    categoryName: 'Seeds',
    weight: '500g'
  },

  // Gift Boxes
  {
    name: 'Premium Dry Fruits Gift Hamper',
    price: 1299.00,
    originalPrice: 1699.00,
    rating: 4.9,
    reviewsCount: 890,
    images: ['https://images.unsplash.com/photo-1512909006721-3d6018887383?w=600'],
    description: 'Elegant gift hamper with almonds, cashews, walnuts, dates and figs. Perfect for festive gifting.',
    stock: 100,
    discount: '24%',
    tags: ['gift', 'hamper', 'premium', 'festive'],
    categoryName: 'Gift Boxes',
    weight: '1kg'
  },
  {
    name: 'Festive Special Gift Box',
    price: 1999.00,
    originalPrice: 2599.00,
    rating: 4.9,
    reviewsCount: 650,
    images: ['https://images.unsplash.com/photo-1512909006721-3d6018887383?w=600'],
    description: 'Luxury festive gift box with assorted dry fruits, nuts and premium dates.',
    stock: 75,
    discount: '23%',
    tags: ['gift', 'festive', 'luxury', 'assorted'],
    categoryName: 'Gift Boxes',
    weight: '2kg'
  },
  {
    name: 'Corporate Gift Box',
    price: 999.00,
    originalPrice: 1249.00,
    rating: 4.8,
    reviewsCount: 430,
    images: ['https://images.unsplash.com/photo-1512909006721-3d6018887383?w=600'],
    description: 'Professional corporate gifting box with premium dry fruits selection. Customizable.',
    stock: 150,
    discount: '20%',
    tags: ['gift', 'corporate', 'business', 'premium'],
    categoryName: 'Gift Boxes',
    weight: '1kg'
  },

  // Premium Dry Fruits
  {
    name: 'Mixed Premium Nuts',
    price: 899.00,
    originalPrice: 1099.00,
    rating: 4.8,
    reviewsCount: 2100,
    images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600'],
    description: 'Handpicked selection of almonds, cashews, walnuts and pecans. Premium quality mix.',
    stock: 300,
    discount: '18%',
    tags: ['premium', 'mixed', 'nuts', 'assorted'],
    categoryName: 'Premium Dry Fruits',
    weight: '1kg'
  },
  {
    name: 'Royal Dry Fruits Collection',
    price: 1499.00,
    originalPrice: 1899.00,
    rating: 4.9,
    reviewsCount: 1200,
    images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600'],
    description: 'The finest selection of premium dry fruits including exotic varieties.',
    stock: 150,
    discount: '21%',
    tags: ['premium', 'royal', 'exotic', 'collection'],
    categoryName: 'Premium Dry Fruits',
    weight: '1kg'
  },

  // Combo Packs
  {
    name: 'Nuts & Berries Combo',
    price: 799.00,
    originalPrice: 999.00,
    rating: 4.7,
    reviewsCount: 1600,
    images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600'],
    description: 'Perfect combo of almonds, cashews, cranberries and goji berries.',
    stock: 250,
    discount: '20%',
    tags: ['combo', 'nuts', 'berries', 'mix'],
    categoryName: 'Combo Packs',
    weight: '1kg'
  },
  {
    name: 'Dry Fruits Variety Pack',
    price: 999.00,
    originalPrice: 1299.00,
    rating: 4.8,
    reviewsCount: 1900,
    images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600'],
    description: 'Variety pack with 6 different dry fruits. Perfect for family snacking.',
    stock: 200,
    discount: '23%',
    tags: ['combo', 'variety', 'family', 'pack'],
    categoryName: 'Combo Packs',
    weight: '1.5kg'
  },
  {
    name: 'Healthy Snack Combo',
    price: 699.00,
    originalPrice: 849.00,
    rating: 4.7,
    reviewsCount: 2200,
    images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600'],
    description: 'Healthy dry fruits snack pack with raisins, seeds and berries mix.',
    stock: 300,
    discount: '18%',
    tags: ['combo', 'healthy', 'snack', 'mix'],
    categoryName: 'Combo Packs',
    weight: '1kg'
  },

  // Healthy Snacks
  {
    name: 'Roasted Makhana (Fox Nuts)',
    price: 299.00,
    originalPrice: 369.00,
    rating: 4.8,
    reviewsCount: 7200,
    images: ['https://images.unsplash.com/photo-QuK3rrNtGeo?w=600'],
    description: 'Crunchy roasted makhana, lightly salted. A healthy and tasty snack alternative.',
    stock: 500,
    discount: '19%',
    tags: ['snacks', 'makhana', 'roasted', 'healthy'],
    categoryName: 'Healthy Snacks',
    weight: '500g'
  },
  {
    name: 'Protein Trail Mix',
    price: 449.00,
    originalPrice: 549.00,
    rating: 4.7,
    reviewsCount: 3400,
    images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600'],
    description: 'High-protein trail mix with nuts, seeds and dried fruits. Energy boost on the go.',
    stock: 400,
    discount: '18%',
    tags: ['snacks', 'trailmix', 'protein', 'energy'],
    categoryName: 'Healthy Snacks',
    weight: '500g'
  },
  {
    name: 'Dry Fruit Energy Bars',
    price: 349.00,
    originalPrice: 429.00,
    rating: 4.6,
    reviewsCount: 1500,
    images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600'],
    description: 'Handcrafted energy bars with nuts, dates and seeds. No added sugar.',
    stock: 350,
    discount: '19%',
    tags: ['snacks', 'energy', 'bars', 'healthy'],
    categoryName: 'Healthy Snacks',
    weight: '360g',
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
        'INSERT INTO categories (name, icon, display_order) VALUES ($1, $2, $3) ON CONFLICT (name) DO UPDATE SET icon = EXCLUDED.icon, display_order = EXCLUDED.display_order RETURNING id, name',
        [cat.name, cat.icon, cat.display_order]
      );
      categoryMap[cat.name] = rows[0].id;
    }
    console.log(`Seeded ${categories.length} categories`);

    let productCount = 0;
    for (const p of products) {
      const { categoryName, ...rest } = p;
      const categoryId = categoryMap[categoryName] || categoryMap['Almonds'];
      await client.query(
        `INSERT INTO products (name, description, price, original_price, images, category_id, stock, rating, reviews_count, discount, tags, weight)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          rest.name, rest.description, rest.price,
          rest.originalPrice || null, rest.images, categoryId,
          rest.stock, rest.rating, rest.reviewsCount,
          rest.discount || null, rest.tags || [], rest.weight || '',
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
