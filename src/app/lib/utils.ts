import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getCategoryFallback, isValidImageUrl } from '../data/categoryImages';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function normalizeProduct(p: any) {
  const categoryId = p.categoryId || (typeof p.category === 'object' && p.category ? p.category._id || p.category.id : p.category) || '';
  const rawImage = p.images?.[0] || p.image || '';
  const resolvedImage = isValidImageUrl(rawImage) ? rawImage : getCategoryFallback(categoryId);

  return {
    ...p,
    id: p._id || p.id,
    image: resolvedImage,
    images: p.images?.length ? p.images : (resolvedImage ? [resolvedImage] : []),
    reviews: p.reviewsCount ?? p.reviews ?? 0,
    category: typeof p.category === 'object' && p.category ? p.category.name : p.category || '',
    categoryId,
    originalPrice: p.originalPrice ?? p.price,
  };
}

export function getProductImage(product: any): string {
  const raw = product.images?.[0] || product.image || '';
  if (isValidImageUrl(raw)) return raw;
  return getCategoryFallback(product.categoryId);
}
