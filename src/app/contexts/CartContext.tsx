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

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const isLoggedIn = !!user;

  useEffect(() => {
    if (isLoggedIn) {
      fetchCart();
    } else {
      setItems([]);
      setLoading(false);
    }
  }, [isLoggedIn]);

  const fetchCart = useCallback(async () => {
    if (!isLoggedIn) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await cartService.getCart();
      const cartItems = (res.data.items || []).map((item: any) => ({
        ...item,
        product: item.product || {},
      }));
      setItems(cartItems);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  const addToCart = useCallback(async (productId: string, product?: any, quantity = 1) => {
    if (!isLoggedIn) {
      throw new Error('LOGIN_REQUIRED');
    }
    await cartService.addToCart(productId, quantity);
    await fetchCart();
  }, [isLoggedIn, fetchCart]);

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    if (!isLoggedIn) return;
    await cartService.updateCartItem(itemId, quantity);
    await fetchCart();
  }, [isLoggedIn, fetchCart]);

  const removeItem = useCallback(async (itemId: string) => {
    if (!isLoggedIn) return;
    await cartService.removeFromCart(itemId);
    await fetchCart();
  }, [isLoggedIn, fetchCart]);

  const clearCart = useCallback(async () => {
    if (!isLoggedIn) return;
    await cartService.clearCart();
    await fetchCart();
  }, [isLoggedIn, fetchCart]);

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + (i.product.price || 0) * i.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider value={{ items, itemCount, loading, addToCart, updateQuantity, removeItem, clearCart, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
