import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

interface CartItem {
  _id: string;
  product: any;
  quantity: number;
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
  } catch (e) {
    console.error('[Cart Debug] Failed to save cart:', e);
  }
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const isLoggedIn = !!user;

  // Load cart from localStorage on mount
  useEffect(() => {
    const stored = loadCart();
    console.log('[Cart Debug] Loaded cart from localStorage:', stored.length, 'items');
    setItems(
      stored.map((item: any) => ({
        _id: `cart_${item.productId || item._id || item.product?._id || item.product?.id}`,
        product: item.product || {},
        quantity: item.quantity || 1,
      }))
    );
    setLoading(false);
  }, []);

  // When login state changes, try to sync localStorage cart to server
  useEffect(() => {
    if (isLoggedIn) {
      const stored = loadCart();
      if (stored.length > 0) {
        console.log('[Cart Debug] User logged in, syncing', stored.length, 'items to server...');
        syncToServer(stored);
      }
      // Also try to fetch server cart and merge with local
      fetchServerCart();
    }
  }, [isLoggedIn]);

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
        setItems(
          stored.map((item: any) => ({
            _id: `cart_${item.productId || item._id || item.product?._id || item.product?.id}`,
            product: item.product || {},
            quantity: item.quantity || 1,
          }))
        );
      }
    } catch (err) {
      console.log('[Cart Debug] Server cart fetch skipped (expected if products not on server)');
    }
  }, [isLoggedIn]);

  const syncToServer = useCallback(async (localItems: any[]) => {
    try {
      await cartService.mergeCart(
        localItems.map((item: any) => ({
          productId: item.productId || item._id || item.product?._id || item.product?.id,
          quantity: item.quantity || 1,
        }))
      );
      console.log('[Cart Debug] Server sync successful');
    } catch (err) {
      console.log('[Cart Debug] Server sync skipped (expected if products not on server)');
    }
  }, []);

  const addToCart = useCallback(
    async (productId: string, product?: any, quantity = 1) => {
      console.log('[Cart Debug] addToCart:', { productId, quantity, isLoggedIn });

      const stored = loadCart();
      const existingIndex = stored.findIndex(
        (item: any) => (item.productId || item._id || item.product?._id || item.product?.id) === productId
      );

      if (existingIndex > -1) {
        stored[existingIndex].quantity += quantity;
      } else {
        stored.push({ productId, product, quantity });
      }

      saveCart(stored);
      const mapped = stored.map((item: any) => ({
        _id: `cart_${item.productId || item._id || item.product?._id || item.product?.id}`,
        product: item.product || {},
        quantity: item.quantity || 1,
      }));
      setItems(mapped);
      console.log('[Cart Debug] Cart updated locally, total items:', stored.length);

      // Best-effort server sync for logged-in users
      if (isLoggedIn) {
        syncToServer(stored);
      }
    },
    [isLoggedIn, syncToServer]
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      console.log('[Cart Debug] updateQuantity:', { itemId, quantity });

      const stored = loadCart();
      const idToMatch = itemId.replace('cart_', '');
      const index = stored.findIndex(
        (item: any) =>
          `cart_${item.productId || item._id || item.product?._id || item.product?.id}` === itemId ||
          item.productId === idToMatch ||
          item._id === idToMatch
      );

      if (index === -1) return;

      if (quantity < 1) {
        stored.splice(index, 1);
      } else {
        stored[index].quantity = quantity;
      }

      saveCart(stored);
      setItems(
        stored.map((item: any) => ({
          _id: `cart_${item.productId || item._id || item.product?._id || item.product?.id}`,
          product: item.product || {},
          quantity: item.quantity || 1,
        }))
      );

      if (isLoggedIn) {
        syncToServer(stored);
      }
    },
    [isLoggedIn, syncToServer]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      console.log('[Cart Debug] removeItem:', { itemId });

      const stored = loadCart();
      const idToMatch = itemId.replace('cart_', '');
      const filtered = stored.filter(
        (item: any) =>
          `cart_${item.productId || item._id || item.product?._id || item.product?.id}` !== itemId &&
          item.productId !== idToMatch &&
          item._id !== idToMatch
      );

      saveCart(filtered);
      setItems(
        filtered.map((item: any) => ({
          _id: `cart_${item.productId || item._id || item.product?._id || item.product?.id}`,
          product: item.product || {},
          quantity: item.quantity || 1,
        }))
      );

      if (isLoggedIn) {
        syncToServer(filtered);
      }
    },
    [isLoggedIn, syncToServer]
  );

  const clearCart = useCallback(async () => {
    console.log('[Cart Debug] clearCart');
    localStorage.removeItem(CART_KEY);
    setItems([]);

    if (isLoggedIn) {
      try {
        await cartService.clearCart();
      } catch {
        console.log('[Cart Debug] Server clear skipped');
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
