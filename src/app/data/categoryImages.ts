export const categoryFallbacks: Record<string, string> = {
  almonds: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=900&q=80',
  cashews: 'https://images.unsplash.com/photo-1563412885-139e4045eb22?auto=format&fit=crop&w=900&q=80',
  pistachios: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=900&q=80',
  walnuts: 'https://images.unsplash.com/photo-1573049004188-5df7bc387da5?auto=format&fit=crop&w=900&q=80',
  raisins: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=900&q=80',
  dates: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=900&q=80',
  figs: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=80',
  apricots: 'https://images.unsplash.com/photo-1600181958266-5820923c72a5?auto=format&fit=crop&w=900&q=80',
  makhana: 'https://images.unsplash.com/photo-QuK3rrNtGeo?auto=format&fit=crop&w=900&q=80',
  'mixed-nuts': 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=900&q=80',
  'gift-boxes': 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
  organic: 'https://images.unsplash.com/photo-1606923829579-0cb981a83e2e?auto=format&fit=crop&w=900&q=80',
  hazelnuts: 'https://images.unsplash.com/photo-1574497632418-3c8cfb42c58e?auto=format&fit=crop&w=900&q=80',
  peanuts: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=900&q=80',
  macadamia: 'https://images.unsplash.com/photo-1594498638080-78709f1e1a84?auto=format&fit=crop&w=900&q=80',
  prunes: 'https://images.unsplash.com/photo-1596313296027-af8ce4d18764?auto=format&fit=crop&w=900&q=80',
  cranberries: 'https://images.unsplash.com/photo-1584432810602-6a367c8b4e9e?auto=format&fit=crop&w=900&q=80',
  'pumpkin-seeds': 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=900&q=80',
  'sunflower-seeds': 'https://images.unsplash.com/photo-1519735642095-fa993550dc21?auto=format&fit=crop&w=900&q=80',
  flaxseeds: 'https://images.unsplash.com/photo-1604868140195-b1de25ee7afd?auto=format&fit=crop&w=900&q=80',
  'chia-seeds': 'https://images.unsplash.com/photo-1604336766670-7f1b7b4d8a8a?auto=format&fit=crop&w=900&q=80',
};

export function getCategoryFallback(categoryId?: string): string {
  if (categoryId && categoryFallbacks[categoryId]) {
    return categoryFallbacks[categoryId];
  }
  return categoryFallbacks['almonds'];
}

export function isValidImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  if (url.startsWith('/')) return true;
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}
