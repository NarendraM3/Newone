import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { cartService } from '../services/cartService';
import { productService } from '../services/productService';
import { normalizeProduct } from '../lib/utils';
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
      if (serverItems.length > 0) {
        const stored = loadCart();
        // Merge server items into local cart (server items override)
        for (const sItem of serverItems) {
          const pid = sItem.product._id.toString();
          const localIdx = stored.findIndex(
            (li: any) => (li.productId || li.product?._id || li.product?.id) === pid
          );
          if (localIdx > -1) {
            stored[localIdx].quantity = Math.max(stored[localIdx].quantity, sItem.quantity);
          } else {
            stored.push({ productId: pid, product: sItem.product, quantity: sItem.quantity });
          }
        }
        saveCart(stored);
        setItems(mapStoredItems(stored));
      }
    } catch {
      // Server cart fetch skipped
    }
  }, [isLoggedIn]);

  const syncToServer = useCallback(async (localItems: any[]) => {
    try {
      await cartService.mergeCart(
        localItems.map((item: any) => ({
          productId: item.productId || item._id || item.product?._id || item.product?.id,
          quantity: item.quantity || 1,
          selectedWeight: item.selectedWeight || '',
        }))
      );
    } catch {
      // Server sync skipped
    }
  }, []);

  const reconcileCartWithCatalog = useCallback(async () => {
    const stored = loadCart();
    if (stored.length === 0) {
      setItems([]);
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
      setItems(mapStoredItems(reconciled));
      if (isLoggedIn) syncToServer(reconciled);
    } catch {
      setItems(mapStoredItems(stored));
    }
  }, [isLoggedIn, syncToServer]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const stored = loadCart();
    setItems(mapStoredItems(stored));
    setLoading(false);
    reconcileCartWithCatalog();
  }, [reconcileCartWithCatalog]);

  // When login state changes, try to sync localStorage cart to server
  useEffect(() => {
    if (isLoggedIn) {
      const stored = loadCart();
      if (stored.length > 0) {
        syncToServer(stored);
      }
      fetchServerCart();
    }
  }, [isLoggedIn, syncToServer, fetchServerCart]);

  useEffect(() => {
    const handler = () => reconcileCartWithCatalog();
    window.addEventListener('catalog:refresh', handler);
    window.addEventListener('focus', handler);
    return () => {
      window.removeEventListener('catalog:refresh', handler);
      window.removeEventListener('focus', handler);
    };
  }, [reconcileCartWithCatalog]);

  const addToCart = useCallback(
    async (productId: string, product?: any, quantity = 1) => {
      const selectedWeight = product?.selectedWeight || product?.weight || '';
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

      // Best-effort server sync for logged-in users
      if (isLoggedIn) {
        syncToServer(stored);
      }
    },
    [isLoggedIn, syncToServer]
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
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

      if (isLoggedIn) {
        syncToServer(stored);
      }
    },
    [isLoggedIn, syncToServer]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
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

      if (isLoggedIn) {
        syncToServer(filtered);
      }
    },
    [isLoggedIn, syncToServer]
  );

  const clearCart = useCallback(async () => {
    localStorage.removeItem(CART_KEY);
    setItems([]);

    if (isLoggedIn) {
      try {
        await cartService.clearCart();
      } catch {
        // Server clear skipped
      }
    }
  }, [isLoggedIn]);

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, itemCount, loading, addToCart, updateQuantity, removeItem, clearCart, subtotal }}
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
