const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

export const categories = [
  { _id: 'all', id: 'all', name: 'All', icon: 'LayoutGrid', image: U('1599599810769-bcde5a160d32'), count: 65 },
  { _id: 'almonds', id: 'almonds', name: 'Almonds', icon: 'Nut', image: U('1508061253366-f7da158b6d46'), count: 5 },
  { _id: 'cashews', id: 'cashews', name: 'Cashews', icon: 'Leaf', image: U('1563412885-139e4045eb22'), count: 5 },
  { _id: 'pistachios', id: 'pistachios', name: 'Pistachios', icon: 'Sprout', image: U('1615485290382-441e4d049cb5'), count: 5 },
  { _id: 'walnuts', id: 'walnuts', name: 'Walnuts', icon: 'Shell', image: U('1573049004188-5df7bc387da5'), count: 5 },
  { _id: 'raisins', id: 'raisins', name: 'Raisins', icon: 'Grape', image: U('1599490659213-e2b9527bd087'), count: 5 },
  { _id: 'dates', id: 'dates', name: 'Dates', icon: 'CalendarDays', image: U('1601493700631-2b16ec4b4716'), count: 5 },
  { _id: 'figs', id: 'figs', name: 'Figs', icon: 'PackageOpen', image: U('1596040033229-a9821ebd058d'), count: 5 },
  { _id: 'apricots', id: 'apricots', name: 'Apricots', icon: 'Sun', image: U('1600181958266-5820923c72a5'), count: 5 },
  { _id: 'makhana', id: 'makhana', name: 'Makhana', icon: 'Wheat', image: U('QuK3rrNtGeo'), count: 5 },
  { _id: 'mixed-nuts', id: 'mixed-nuts', name: 'Mixed Nuts', icon: 'PackageOpen', image: U('1599599810769-bcde5a160d32'), count: 5 },
  { _id: 'gift-boxes', id: 'gift-boxes', name: 'Gift Boxes', icon: 'Gift', image: U('1512909006721-3d6018887383'), count: 5 },
  { _id: 'organic', id: 'organic', name: 'Organic', icon: 'BadgeCheck', image: U('1606923829579-0cb981a83e2e'), count: 5 },
];

const p = (id: string, name: string, cat: string, catId: string, price: number, origPrice: number, discount: string, rating: number, reviews: number, image: string, badge?: string) => ({
  _id: id, id, name, category: cat, categoryId: catId, price, originalPrice: origPrice, discount,
  weight: '500g', weights: ['250g', '500g', '1kg', '2kg'], rating, reviews, badge: badge || '',
  tags: ['best-seller', 'featured'],
  image, images: [image],
  description: `Premium quality ${name.toLowerCase()} carefully selected for freshness and rich flavor.`,
  nutrition: ['Rich in protein', 'Dietary fiber', 'Healthy fats', 'Essential minerals'],
  benefits: ['Supports daily nutrition', 'Natural energy source', 'Perfect for snacking'],
  storage: 'Store in an airtight container in a cool, dry place.',
});

export const products = [
  // ── ALMONDS ──
  p('almond-california', 'Premium California Almonds', 'Almonds', 'almonds', 699, 899, '22%', 4.9, 1842, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4EL-P_GUcpNWgGcJ8S2JapTqzpWjVtdioqw&s', 'Best Seller'),
  p('almond-mamra', 'Mamra Almonds', 'Almonds', 'almonds', 899, 1199, '25%', 4.8, 1240, 'https://vutas.in/wp-content/uploads/2025/02/mamra-almonds-premium-image-prompt-an-ul_bnB9820pTSqz1J70qT1jwg_rSIPirWmQ96iD0e1Qod1KQ.webp', 'Premium'),
  p('almond-gurbandi', 'Gurbandi Almonds', 'Almonds', 'almonds', 799, 999, '20%', 4.7, 980, U('1577805947697-89e18249d767'), 'Organic'),
  p('almond-roasted', 'Roasted Almonds', 'Almonds', 'almonds', 549, 699, '21%', 4.6, 1560, 'https://sangamsweets.in/cdn/shop/files/RoastedAlmondsSalt_PepperNew.webp?v=1745319529', 'Crunchy'),
  p('almond-salted', 'Salted Almonds', 'Almonds', 'almonds', 599, 749, '20%', 4.7, 1120, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSiCrlLercT1NDyglzKTh2MibUrXuP2rIjL_A&s', 'Popular'),

  // ── CASHEWS ──
  p('cashew-premium', 'Premium Cashews', 'Cashews', 'cashews', 899, 1099, '18%', 4.8, 1320, U('1563412885-139e4045eb22'), 'Top Rated'),
  p('cashew-w240', 'W240 Cashews', 'Cashews', 'cashews', 1199, 1499, '20%', 4.9, 890, U('O2GgNMUlqHU'), 'Jumbo'),
  p('cashew-w320', 'W320 Cashews', 'Cashews', 'cashews', 999, 1299, '23%', 4.7, 1100, U('dQZtRyfKM_Q'), 'Premium'),
  p('cashew-roasted', 'Roasted Cashews', 'Cashews', 'cashews', 749, 949, '21%', 4.6, 1450, U('DuekXh1hrGg'), 'Crunchy'),
  p('cashew-salted', 'Salted Cashews', 'Cashews', 'cashews', 799, 999, '20%', 4.7, 980, U('iqkSDjYnEBo'), 'Popular'),

  // ── PISTACHIOS ──
  p('pistachio-premium', 'Premium Pistachios', 'Pistachios', 'pistachios', 1199, 1499, '20%', 4.9, 1048, U('1615485290382-441e4d049cb5'), 'Luxury'),
  p('pistachio-roasted', 'Roasted Pistachios', 'Pistachios', 'pistachios', 999, 1249, '20%', 4.7, 870, U('pSQvKNeyv1o'), 'Crunchy'),
  p('pistachio-salted', 'Salted Pistachios', 'Pistachios', 'pistachios', 1049, 1299, '19%', 4.6, 920, U('opmrr7r3thg'), 'Popular'),
  p('pistachio-california', 'California Pistachios', 'Pistachios', 'pistachios', 1299, 1599, '19%', 4.8, 760, U('IB_IRXyl0j4'), 'Imported'),
  p('pistachio-iranian', 'Iranian Pistachios', 'Pistachios', 'pistachios', 1399, 1799, '22%', 4.9, 650, U('1615485290382-441e4d049cb5'), 'Premium'),

  // ── WALNUTS ──
  p('walnut-kernels', 'Walnut Kernels', 'Walnuts', 'walnuts', 799, 999, '20%', 4.6, 760, U('1573049004188-5df7bc387da5')),
  p('walnut-whole', 'Whole Walnuts', 'Walnuts', 'walnuts', 699, 899, '22%', 4.5, 680, U('1701014159304-7a1c58fd6265'), 'Natural'),
  p('walnut-organic', 'Organic Walnuts', 'Walnuts', 'walnuts', 899, 1199, '25%', 4.8, 540, U('1582794543139-8ac9cb0f7b11'), 'Organic'),
  p('walnut-premium', 'Premium Walnuts', 'Walnuts', 'walnuts', 849, 1099, '23%', 4.7, 620, U('OMmreP1OIfY'), 'Premium'),
  p('walnut-light', 'Light Walnut Kernels', 'Walnuts', 'walnuts', 749, 949, '21%', 4.5, 490, U('j_7kYmhYkKk'), 'Light'),

  // ── RAISINS ──
  p('raisin-afghan', 'Afghan Raisins', 'Raisins', 'raisins', 449, 599, '25%', 4.7, 890, U('1599490659213-e2b9527bd087'), 'Sweet'),
  p('raisin-black', 'Black Raisins', 'Raisins', 'raisins', 399, 549, '27%', 4.5, 720, U('2-gYuTl3in4'), 'Natural'),
  p('raisin-golden', 'Golden Raisins', 'Raisins', 'raisins', 499, 649, '23%', 4.6, 650, U('Zpnjb-GiNlo'), 'Premium'),
  p('raisin-green', 'Green Raisins', 'Raisins', 'raisins', 429, 579, '26%', 4.4, 580, U('K4B3MDgT0iE'), 'Fresh'),
  p('raisin-seedless', 'Premium Seedless Raisins', 'Raisins', 'raisins', 529, 699, '24%', 4.8, 810, U('1599490659213-e2b9527bd087'), 'Best Seller'),

  // ── DATES ──
  p('dates-medjool', 'Medjool Dates', 'Dates', 'dates', 649, 799, '19%', 4.8, 624, U('1601493700631-2b16ec4b4716'), 'Premium'),
  p('dates-ajwa', 'Ajwa Dates', 'Dates', 'dates', 899, 1199, '25%', 4.9, 430, U('mJ9Ly-ISA4o'), 'Luxury'),
  p('dates-kimia', 'Kimia Dates', 'Dates', 'dates', 549, 699, '21%', 4.6, 520, U('kHnEHQ5zdPo'), 'Soft'),
  p('dates-safawi', 'Safawi Dates', 'Dates', 'dates', 599, 749, '20%', 4.7, 380, U('1601493700631-2b16ec4b4716'), 'Natural'),
  p('dates-arabian', 'Premium Arabian Dates', 'Dates', 'dates', 749, 949, '21%', 4.8, 460, U('mJ9Ly-ISA4o'), 'Premium'),

  // ── FIGS ──
  p('figs-dried', 'Dried Figs (Anjeer)', 'Figs', 'figs', 849, 1099, '23%', 4.8, 567, U('1596040033229-a9821ebd058d'), 'Sweet'),
  p('figs-turkish', 'Turkish Figs', 'Figs', 'figs', 949, 1249, '24%', 4.7, 480, U('WY4Os5Vd83g'), 'Imported'),
  p('figs-organic', 'Organic Figs', 'Figs', 'figs', 899, 1149, '22%', 4.6, 390, U('yvEl8b1EIeA'), 'Organic'),
  p('figs-premium', 'Premium Figs', 'Figs', 'figs', 999, 1299, '23%', 4.9, 340, U('1596040033229-a9821ebd058d'), 'Premium'),
  p('figs-jumbo', 'Jumbo Figs', 'Figs', 'figs', 1099, 1399, '21%', 4.8, 290, U('WY4Os5Vd83g'), 'Jumbo'),

  // ── APRICOTS ──
  p('apricot-dried', 'Dried Apricots', 'Apricots', 'apricots', 749, 999, '25%', 4.6, 423, U('1600181958266-5820923c72a5'), 'Premium'),
  p('apricot-turkish', 'Turkish Apricots', 'Apricots', 'apricots', 849, 1099, '23%', 4.7, 350, U('eeKlXNr0770'), 'Imported'),
  p('apricot-organic', 'Organic Apricots', 'Apricots', 'apricots', 799, 1049, '24%', 4.5, 280, U('IdCq6YZ3vFM'), 'Organic'),
  p('apricot-premium', 'Premium Apricots', 'Apricots', 'apricots', 899, 1149, '22%', 4.8, 310, U('1600181958266-5820923c72a5'), 'Premium'),
  p('apricot-khubani', 'Khubani Apricots', 'Apricots', 'apricots', 789, 1029, '23%', 4.7, 260, U('eeKlXNr0770'), 'Natural'),

  // ── MAKHANA ──
  p('makhana-classic', 'Classic Makhana', 'Makhana', 'makhana', 449, 599, '25%', 4.7, 891, U('QuK3rrNtGeo'), 'Crunchy'),
  p('makhana-periperi', 'Peri Peri Makhana', 'Makhana', 'makhana', 499, 649, '23%', 4.6, 720, U('2QI2u5uQjto'), 'Spicy'),
  p('makhana-cheese', 'Cheese Makhana', 'Makhana', 'makhana', 529, 679, '22%', 4.5, 580, U('QuK3rrNtGeo'), 'Cheesy'),
  p('makhana-pudina', 'Pudina Makhana', 'Makhana', 'makhana', 479, 629, '24%', 4.4, 490, U('2QI2u5uQjto'), 'Minty'),
  p('makhana-himalayan', 'Himalayan Salt Makhana', 'Makhana', 'makhana', 559, 709, '21%', 4.8, 630, U('QuK3rrNtGeo'), 'Premium'),

  // ── MIXED NUTS ──
  p('mixed-royal', 'Royal Mixed Nuts', 'Mixed Nuts', 'mixed-nuts', 999, 1299, '23%', 4.8, 980, U('1599599810769-bcde5a160d32'), 'Best Seller'),
  p('mixed-trail', 'Healthy Trail Mix', 'Mixed Nuts', 'mixed-nuts', 749, 949, '21%', 4.6, 720, U('1599599810769-bcde5a160d32'), 'Healthy'),
  p('mixed-energy', 'Energy Mix', 'Mixed Nuts', 'mixed-nuts', 849, 1049, '19%', 4.7, 640, U('1599599810769-bcde5a160d32'), 'Energy'),
  p('mixed-premium', 'Premium Nut Blend', 'Mixed Nuts', 'mixed-nuts', 1099, 1399, '21%', 4.9, 510, U('1599599810769-bcde5a160d32'), 'Premium'),
  p('mixed-healthy', 'Healthy Nut Mix', 'Mixed Nuts', 'mixed-nuts', 899, 1149, '22%', 4.7, 430, U('1599599810769-bcde5a160d32'), 'Healthy'),

  // ── GIFT BOXES ──
  p('gift-festival', 'Festival Gift Box', 'Gift Boxes', 'gift-boxes', 1499, 1999, '25%', 4.9, 560, U('1512909006721-3d6018887383'), 'Festive'),
  p('gift-luxury', 'Luxury Gift Hamper', 'Gift Boxes', 'gift-boxes', 2499, 3299, '24%', 4.9, 312, U('APSZtT67IzI'), 'Luxury'),
  p('gift-corporate', 'Corporate Gift Box', 'Gift Boxes', 'gift-boxes', 1999, 2599, '23%', 4.8, 420, U('oDZNX2YsZfM'), 'Corporate'),
  p('gift-wedding', 'Wedding Gift Box', 'Gift Boxes', 'gift-boxes', 2999, 3999, '25%', 4.9, 280, U('1512909006721-3d6018887383'), 'Wedding'),
  p('gift-premium', 'Premium Dry Fruit Hamper', 'Gift Boxes', 'gift-boxes', 3499, 4499, '22%', 4.9, 190, U('APSZtT67IzI'), 'Premium'),

  // ── ORGANIC ──
  p('organic-almonds', 'Organic Almonds', 'Organic', 'organic', 849, 1099, '23%', 4.8, 540, U('1508061253366-f7da158b6d46'), 'Organic'),
  p('organic-cashews', 'Organic Cashews', 'Organic', 'organic', 999, 1299, '23%', 4.7, 420, U('1563412885-139e4045eb22'), 'Organic'),
  p('organic-raisins', 'Organic Raisins', 'Organic', 'organic', 549, 749, '27%', 4.6, 380, U('1599490659213-e2b9527bd087'), 'Organic'),
  p('organic-walnuts', 'Organic Walnuts', 'Organic', 'organic', 949, 1249, '24%', 4.8, 310, U('1573049004188-5df7bc387da5'), 'Organic'),
  p('organic-mixed', 'Organic Mixed Nuts', 'Organic', 'organic', 1099, 1399, '21%', 4.7, 290, U('1599599810769-bcde5a160d32'), 'Organic'),
];

export const cartItems = [
  { product: products[0], quantity: 1 },
  { product: products[2], quantity: 2 },
];

export const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry',
];
