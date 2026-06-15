import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { cartService } from '../services/cartService';
import { productService } from '../services/productService';
import { getWeightSpecificPrice, normalizeProduct } from '../lib/utils';
import { useAuth } from './AuthContext';

interface CartItem {
  _id: string;
  product: any;
  quantity: number;
  selectedWeight?: string;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  loading: boolean;
  addToCart: (productId: string, product?: any, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  subtotal: number;
  refreshCart: () => Promise<void>;
}

const CART_KEY = 'app_cart';

function loadCart(): any[] {
  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveCart(items: any[]) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // Silently fail
  }
}

function getStoredProductId(item: any) {
  return String(item.productId || item._id || item.product?._id || item.product?.id || '');
}

function mapStoredItems(items: any[]): CartItem[] {
  return items
    .filter((item: any) => getStoredProductId(item))
    .map((item: any) => {
      const product = normalizeProduct(item.product || {});
      const pid = getStoredProductId(item);
      const weight = item.selectedWeight || '';
      return {
        _id: `cart_${pid}${weight ? '_' + weight.replace(/\s+/g, '') : ''}`,
        product: product || { id: pid, _id: pid },
        quantity: item.quantity || 1,
        selectedWeight: weight,
      };
    });
}

function mapServerItems(serverItems: any[]): CartItem[] {
  return serverItems
    .filter((item: any) => item.product && (item.product._id || item.product.id))
    .map((item: any) => {
      const product = normalizeProduct(item.product);
      const pid = String(item.product._id || item.product.id);
      const weight = item.selectedWeight || '';
      return {
        _id: `cart_${pid}${weight ? '_' + weight.replace(/\s+/g, '') : ''}`,
        product: product || { id: pid, _id: pid },
        quantity: item.quantity || 1,
        selectedWeight: weight,
      };
    });
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const isLoggedIn = !!user;

  const fetchServerCart = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await cartService.getCart();
      const serverItems = (res.data.items || []).filter((i: any) => i.product && i.product._id);
      // Always update state from server (server is source of truth when logged in)
      if (serverItems.length > 0) {
        const mapped = mapServerItems(serverItems);
        setItems(mapped);
        // Update localStorage cache
        const cacheItems = serverItems.map((item: any) => ({
          productId: item.product._id,
          product: item.product,
          quantity: item.quantity,
          selectedWeight: item.selectedWeight || '',
        }));
        saveCart(cacheItems);
      } else {
        setItems([]);
        localStorage.removeItem(CART_KEY);
      }
    } catch (err) {
      console.error('[CART] Failed to fetch server cart:', err);
      // Fall back to localStorage on error
      const stored = loadCart();
      setItems(mapStoredItems(stored));
    }
  }, [isLoggedIn]);

  const syncToServer = useCallback(async (localItems: any[]) => {
    if (!isLoggedIn) return;
    try {
      await cartService.mergeCart(
        localItems.map((item: any) => ({
          productId: item.productId || item._id || item.product?._id || item.product?.id,
          quantity: item.quantity || 1,
          selectedWeight: item.selectedWeight || '',
        }))
      );
      // Re-fetch the merged cart from server to ensure consistency
      await fetchServerCart();
    } catch (err) {
      console.error('[CART] Failed to sync to server:', err);
    }
  }, [isLoggedIn, fetchServerCart]);

  const reconcileCartWithCatalog = useCallback(async () => {
    const stored = loadCart();
    if (stored.length === 0) {
      if (!isLoggedIn) setItems([]);
      return;
    }

    try {
      const res = await productService.getProducts({ limit: 500 });
      const activeProducts = (res.data.products || []).map(normalizeProduct).filter(Boolean);
      const productMap = new Map(activeProducts.map((product: any) => [String(product.id || product._id), product]));
      const reconciled = stored
        .map((item: any) => {
          const productId = getStoredProductId(item);
          const product = productMap.get(productId);
          if (!product) return null;
          return { productId, product, quantity: item.quantity || 1 };
        })
        .filter(Boolean);

      saveCart(reconciled);
      if (!isLoggedIn) {
        setItems(mapStoredItems(reconciled));
      }
      if (isLoggedIn) syncToServer(reconciled);
    } catch {
      if (!isLoggedIn) setItems(mapStoredItems(stored));
    }
  }, [isLoggedIn, syncToServer]);

  // Load cart from localStorage on mount, then fetch from server if logged in
  useEffect(() => {
    const stored = loadCart();
    setItems(mapStoredItems(stored));
    setLoading(false);

    if (isLoggedIn) {
      fetchServerCart();
    } else {
      reconcileCartWithCatalog();
    }
  }, [isLoggedIn]); // eslint-disable-line react-hooks/exhaustive-deps

  // When login state changes, sync localStorage cart to server
  useEffect(() => {
    if (isLoggedIn) {
      const stored = loadCart();
      if (stored.length > 0) {
        syncToServer(stored);
      } else {
        fetchServerCart();
      }
    }
  }, [isLoggedIn]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handler = () => {
      if (isLoggedIn) {
        fetchServerCart();
      } else {
        reconcileCartWithCatalog();
      }
    };
    window.addEventListener('catalog:refresh', handler);
    window.addEventListener('focus', handler);
    return () => {
      window.removeEventListener('catalog:refresh', handler);
      window.removeEventListener('focus', handler);
    };
  }, [isLoggedIn, fetchServerCart, reconcileCartWithCatalog]);

  const addToCart = useCallback(
    async (productId: string, product?: any, quantity = 1) => {
      const selectedWeight = product?.selectedWeight || product?.weight || '';

      if (isLoggedIn) {
        // For logged-in users: add to server first (blocking)
        try {
          await cartService.addToCart(productId, quantity, selectedWeight);
          // Re-fetch entire cart from server to stay in sync
          await fetchServerCart();
          console.log(`[CART] Added to server cart: product=${productId}, qty=${quantity}, weight=${selectedWeight}`);
        } catch (err) {
          console.error('[CART] Failed to add to server cart:', err);
          throw new Error('Failed to add item to cart. Please try again.');
        }
      } else {
        // For guest users: localStorage only
        const stored = loadCart();
        const existingIndex = stored.findIndex(
          (item: any) => {
            const id = item.productId || item._id || item.product?._id || item.product?.id;
            const itemWeight = item.selectedWeight || '';
            return String(id) === String(productId) && itemWeight === selectedWeight;
          }
        );

        if (existingIndex > -1) {
          stored[existingIndex].quantity += quantity;
        } else {
          stored.push({ productId, product, quantity, selectedWeight });
        }

        saveCart(stored);
        setItems(mapStoredItems(stored));
      }
    },
    [isLoggedIn, fetchServerCart]
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (isLoggedIn) {
        // For logged-in users: update on server
        try {
          const stored = loadCart();
          const idToMatch = itemId.replace('cart_', '');
          const index = stored.findIndex(
            (item: any) => {
              const pid = item.productId || item._id || item.product?._id || item.product?.id;
              const weight = item.selectedWeight || '';
              const cartId = `cart_${pid}${weight ? '_' + weight.replace(/\s+/g, '') : ''}`;
              return cartId === itemId || item.productId === idToMatch || item._id === idToMatch;
            }
          );

          if (index === -1) return;

          const productId = stored[index].productId || stored[index]._id || stored[index].product?._id || stored[index].product?.id;
          const selectedWeight = stored[index].selectedWeight || '';

          await cartService.addToCart(productId, quantity >= 1 ? quantity : 0, selectedWeight);
          if (quantity < 1) {
            // Remove item by finding it on server
            const serverCart = await cartService.getCart();
            const serverItem = (serverCart.data.items || []).find(
              (si: any) => String(si.product?._id || si.product?.id) === String(productId) && (si.selectedWeight || '') === selectedWeight
            );
            if (serverItem) {
              await cartService.removeFromCart(serverItem._id || serverItem.id);
            }
          }
          await fetchServerCart();
        } catch (err) {
          console.error('[CART] Failed to update server cart:', err);
        }
      } else {
        // Guest users: localStorage only
        const stored = loadCart();
        const idToMatch = itemId.replace('cart_', '');
        const index = stored.findIndex(
          (item: any) => {
            const pid = item.productId || item._id || item.product?._id || item.product?.id;
            const weight = item.selectedWeight || '';
            const cartId = `cart_${pid}${weight ? '_' + weight.replace(/\s+/g, '') : ''}`;
            return cartId === itemId || item.productId === idToMatch || item._id === idToMatch;
          }
        );

        if (index === -1) return;

        if (quantity < 1) {
          stored.splice(index, 1);
        } else {
          stored[index].quantity = quantity;
        }

        saveCart(stored);
        setItems(mapStoredItems(stored));
      }
    },
    [isLoggedIn, fetchServerCart]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      if (isLoggedIn) {
        try {
          const stored = loadCart();
          const idToMatch = itemId.replace('cart_', '');
          const index = stored.findIndex(
            (item: any) => {
              const pid = item.productId || item._id || item.product?._id || item.product?.id;
              const weight = item.selectedWeight || '';
              const cartId = `cart_${pid}${weight ? '_' + weight.replace(/\s+/g, '') : ''}`;
              return cartId === itemId || item.productId === idToMatch || item._id === idToMatch;
            }
          );

          if (index === -1) return;

          const productId = stored[index].productId || stored[index]._id || stored[index].product?._id || stored[index].product?.id;
          const selectedWeight = stored[index].selectedWeight || '';

          // Find the server cart item by product_id and weight
          const serverCart = await cartService.getCart();
          const serverItem = (serverCart.data.items || []).find(
            (si: any) => String(si.product?._id || si.product?.id) === String(productId) && (si.selectedWeight || '') === selectedWeight
          );
          if (serverItem) {
            await cartService.removeFromCart(serverItem._id || serverItem.id);
          }
          await fetchServerCart();
        } catch (err) {
          console.error('[CART] Failed to remove from server cart:', err);
        }
      } else {
        const stored = loadCart();
        const idToMatch = itemId.replace('cart_', '');
        const filtered = stored.filter(
          (item: any) => {
            const pid = item.productId || item._id || item.product?._id || item.product?.id;
            const weight = item.selectedWeight || '';
            const cartId = `cart_${pid}${weight ? '_' + weight.replace(/\s+/g, '') : ''}`;
            return cartId !== itemId && item.productId !== idToMatch && item._id !== idToMatch;
          }
        );

        saveCart(filtered);
        setItems(mapStoredItems(filtered));
      }
    },
    [isLoggedIn, fetchServerCart]
  );

  const clearCart = useCallback(async () => {
    localStorage.removeItem(CART_KEY);
    setItems([]);

    if (isLoggedIn) {
      try {
        await cartService.clearCart();
        console.log('[CART] Server cart cleared');
      } catch (err) {
        console.error('[CART] Failed to clear server cart:', err);
      }
    }
  }, [isLoggedIn]);

  const refreshCart = useCallback(async () => {
    if (isLoggedIn) {
      await fetchServerCart();
    } else {
      const stored = loadCart();
      setItems(mapStoredItems(stored));
    }
  }, [isLoggedIn, fetchServerCart]);

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + getWeightSpecificPrice(i.product, i.selectedWeight) * i.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, itemCount, loading, addToCart, updateQuantity, removeItem, clearCart, subtotal, refreshCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
