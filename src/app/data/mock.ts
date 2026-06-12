const availableImageFiles = [
  'California Almonds.png',
  'Cranberries.png',
  'Goji Berries.png',
  'Kashmiri Walnuts.png',
  'Mamra Almonds.png',
  'Medjool Dates.png',
  'Rosted Cashews.png',
  'Strawberries.png',
  'Turkish Figs.png',
  'W180 Cashews.png',
  'W240 cashews.png',
];

const normalizeFileKey = (value: string) =>
  value.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '');

const imageAliases: Record<string, string> = {
  [normalizeFileKey('Roasted Masala Cashews')]: 'Rosted Cashews.png',
  [normalizeFileKey('W240 Roasted Masala Cashews')]: 'Rosted Cashews.png',
  [normalizeFileKey('California Walnuts')]: 'Kashmiri Walnuts.png',
  [normalizeFileKey('Blueberries')]: 'Cranberries.png',
  [normalizeFileKey('Goji Berries')]: 'Goji Berries.png',
  [normalizeFileKey('Strawberries')]: 'Strawberries.png',
};

const imageFileByKey = availableImageFiles.reduce<Record<string, string>>((acc, file) => {
  acc[normalizeFileKey(file)] = file;
  return acc;
}, {});

export function productImage(name: string) {
  const key = normalizeFileKey(name);
  const file = imageFileByKey[key] || imageAliases[key];
  return file ? `/${encodeURIComponent(file)}` : null;
}

const categoryMeta: Record<string, { name: string; icon: string }> = {
  cashews: { name: 'Cashews', icon: 'Leaf' },
  walnuts: { name: 'Walnuts', icon: 'Shell' },
  dates: { name: 'Dates', icon: 'CalendarDays' },
  figs: { name: 'Figs', icon: 'PackageOpen' },
  'dry-berries': { name: 'Dry Berries', icon: 'Grape' },
};

const productCatalog = [
  ['w180-cashews', 'W180 Cashews', 'cashews', 1299, 1599, '19%', 4.8, 760, 'Jumbo'],
  ['roasted-masala-cashews', 'Roasted Masala Cashews', 'cashews', 749, 949, '21%', 4.6, 1450, 'Masala'],
  ['w240-roasted-masala-cashews', 'W240 Roasted Masala Cashews', 'cashews', 1199, 1499, '20%', 4.9, 890, 'Premium'],
  ['w240-cashews', 'W240 Cashews', 'cashews', 1199, 1499, '20%', 4.9, 890, 'Premium'],

  ['kashmiri-walnuts', 'Kashmiri Walnuts', 'walnuts', 799, 999, '20%', 4.7, 760, 'Natural'],
  ['california-walnuts', 'California Walnuts', 'walnuts', 849, 1099, '23%', 4.7, 620, 'Premium'],

  ['medjool-dates', 'Medjool Dates', 'dates', 649, 799, '19%', 4.8, 624, 'Premium'],

  ['turkish-figs', 'Turkish Figs', 'figs', 949, 1249, '24%', 4.7, 480, 'Imported'],

  ['cranberries', 'Cranberries', 'dry-berries', 529, 699, '24%', 4.7, 810, 'Antioxidant'],
  ['blueberries', 'Blueberries', 'dry-berries', 699, 899, '22%', 4.8, 640, 'Premium'],
  ['goji-berries', 'Goji Berries', 'dry-berries', 749, 999, '25%', 4.7, 510, 'Superfood'],
  ['strawberries', 'Strawberries', 'dry-berries', 599, 799, '25%', 4.6, 580, 'Sweet'],
] as const;

function createProduct(row: (typeof productCatalog)[number]) {
  const [id, name, categoryId, price, originalPrice, discount, rating, reviews, badge] = row;
  const image = productImage(name);
  if (!image) return null;

  const category = categoryMeta[categoryId].name;
  const tags = [
    badge.toLowerCase(),
  ].filter(Boolean);

  return {
    _id: id,
    id,
    name,
    category,
    categoryId,
    price,
    originalPrice,
    discount,
    weight: '500g',
    weights: ['250g', '500g', '1kg'],
    rating,
    reviews,
    badge,
    tags,
    image,
    images: [image],
    hasImage: true,
    description: `Premium quality ${name.toLowerCase()} carefully selected for freshness and rich flavour.`,
    nutrition: ['Rich in nutrients', 'Dietary fiber', 'Natural energy', 'Essential minerals'],
    benefits: ['Supports daily nutrition', 'Natural snack option', 'Perfect for gifting'],
    storage: 'Store in an airtight container in a cool, dry place.',
  };
}

export const products = productCatalog.map(createProduct).filter(Boolean) as NonNullable<ReturnType<typeof createProduct>>[];

export const categories = [
  { _id: 'all', id: 'all', name: 'All', icon: 'LayoutGrid', image: products[0]?.image || '/dry1.png', count: products.length },
  ...Object.entries(categoryMeta)
    .map(([id, meta]) => {
      const categoryProducts = products.filter((product) => product.categoryId === id);
      if (categoryProducts.length === 0) return null;
      return {
        _id: id,
        id,
        name: meta.name,
        icon: meta.icon,
        image: categoryProducts[0].image,
        count: categoryProducts.length,
      };
    })
    .filter(Boolean),
] as Array<{ _id: string; id: string; name: string; icon: string; image: string; count: number }>;

export const cartItems = products.slice(0, 2).map((product) => ({ product, quantity: 1 }));

export const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry',
];
