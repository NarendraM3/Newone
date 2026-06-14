import { useState, useEffect, useCallback, useRef } from 'react';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { normalizeProduct, resolveImageUrl } from '../lib/utils';

export function useCatalog() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const mountedRef = useRef(true);

  const refresh = useCallback(() => setRefreshKey(k => k + 1), []);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      productService.getProducts({ limit: 200 }),
      categoryService.getCategories(),
    ])
      .then(([prodRes, catRes]) => {
        if (cancelled) return;
        const items = (prodRes.data.products || []).map(normalizeProduct);
        setProducts(items);
        setCategories((catRes.data || []).map((category: any) => ({
          ...category,
          id: category.id || category._id,
          _id: category._id || category.id,
          image: resolveImageUrl(category.image || category.icon || ''),
          icon: resolveImageUrl(category.icon || ''),
        })));
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('useCatalog: Failed to fetch products/categories', err);
          setProducts([]);
          setCategories([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [refreshKey]);

  useEffect(() => {
    const handler = () => {
      if (mountedRef.current) refresh();
    };
    window.addEventListener('catalog:refresh', handler);
    window.addEventListener('focus', handler);
    return () => {
      window.removeEventListener('catalog:refresh', handler);
      window.removeEventListener('focus', handler);
    };
  }, [refresh]);

  return { products, categories, loading, refresh };
}

export function useProduct(id?: string) {
  const [product, setProduct] = useState<any | null>(null);
  const [loading, setLoading] = useState(!!id);

  const fetchProduct = useCallback((productId: string) => {
    if (!productId) { setProduct(null); setLoading(false); return; }
    setLoading(true);
    productService.getProductById(productId)
      .then(res => setProduct(normalizeProduct(res.data)))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!id) { setProduct(null); setLoading(false); return; }
    fetchProduct(id);
  }, [id, fetchProduct]);

  useEffect(() => {
    if (!id) return;
    const handler = () => fetchProduct(id);
    window.addEventListener('catalog:refresh', handler);
    return () => window.removeEventListener('catalog:refresh', handler);
  }, [id, fetchProduct]);

  return { product, loading, refresh: () => id && fetchProduct(id) };
}
