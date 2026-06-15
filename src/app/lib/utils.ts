import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const VITE_API_URL = import.meta.env.VITE_API_URL || '';
const API_BASE = VITE_API_URL ? VITE_API_URL.replace(/\/api\/?$/, '') : '';

export function resolveImageUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/') || url.startsWith('/')) {
    if (API_BASE) return `${API_BASE}${url}`;
    return url;
  }
  return url;
}

export function isValidImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  if (url.startsWith('http://') || url.startsWith('https://')) return true;
  if (url.startsWith('/uploads/')) return true;
  if (url.startsWith('/')) return true;
  return false;
}

export function normalizeProduct(p: any) {
  if (!p) return null;
  const rawImage = p.images?.[0] || p.image || '';
  const resolvedImage = resolveImageUrl(rawImage);
  const images = p.images?.length
    ? p.images.map((img: string) => resolveImageUrl(img)).filter(Boolean)
    : resolvedImage ? [resolvedImage] : [];

  const categoryName = typeof p.category === 'object' && p.category ? p.category.name : p.category || '';
  const categoryId = p.categoryId
    || (typeof p.category === 'object' && p.category ? p.category.id || p.category._id : null)
    || null;

  return {
    ...p,
    id: p._id || p.id,
    _id: p._id || p.id,
    image: resolvedImage,
    images,
    reviews: p.reviewsCount ?? p.reviews ?? 0,
    reviewsCount: p.reviewsCount ?? p.reviews ?? 0,
    category: categoryName,
    categoryId,
    originalPrice: p.originalPrice ?? p.price,
    price: Number(p.price || 0),
    stock: Number(p.stock ?? p.stockQuantity ?? 0),
    stockQuantity: Number(p.stock ?? p.stockQuantity ?? 0),
    rating: Number(p.rating || 0),
    featured: Boolean(p.featured),
    isPopular: Boolean(p.isPopular),
    popularOrder: Number(p.popularOrder ?? p.popular_order ?? 0),
    isActive: p.isActive !== undefined ? p.isActive : p.status !== 'inactive',
    weight: p.weight || '',
    discount: p.discount || '',
    nutrition: p.nutrition || [],
    benefits: p.benefits || [],
    storage: p.storage || '',
    weights: (p.weights && Array.isArray(p.weights) && p.weights.length > 0) ? p.weights : [],
  };
}

export function getProductImage(product: any): string | null {
  if (!product) return null;
  if (product.images?.[0]) return resolveImageUrl(product.images[0]);
  if (product.image) return resolveImageUrl(product.image);
  return null;
}

export function formatINR(value: number) {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function getWeightSpecificPrice(product: any, selectedWeight?: string): number {
  if (selectedWeight && product?.weights && Array.isArray(product.weights) && product.weights.length > 0) {
    const match = product.weights.find((w: any) => String(w.weight) === String(selectedWeight));
    if (match && match.price) return Number(match.price);
  }
  return Number(product?.price || 0);
}

export function getWeightSpecificOriginalPrice(product: any, selectedWeight?: string): number {
  if (selectedWeight && product?.weights && Array.isArray(product.weights) && product.weights.length > 0) {
    const match = product.weights.find((w: any) => String(w.weight) === String(selectedWeight));
    if (match && match.originalPrice) return Number(match.originalPrice);
  }
  return Number(product?.originalPrice || product?.price || 0);
}

export function getWeightOptions(product: any): any[] {
  if (product?.weights && Array.isArray(product.weights) && product.weights.length > 0) {
    return product.weights;
  }
  if (product?.weight) {
    if (typeof product.weight === 'string' && product.weight.includes(',')) {
      return product.weight.split(',').map((w: string) => w.trim()).filter(Boolean).map((weight: string) => ({ weight }));
    }
    return [{ weight: product.weight, price: product.price, originalPrice: product.originalPrice }];
  }
  return [];
}
