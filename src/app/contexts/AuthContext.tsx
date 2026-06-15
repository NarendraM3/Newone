import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { authService } from '../services/authService';
import { wishlistService } from '../services/wishlistService';

interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  mobileNumber?: string;
  avatar?: string;
  role: 'customer' | 'admin';
  wishlist: string[];
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<any>;
  register: (name: string, email: string, password: string, phone?: string, firebaseIdToken?: string) => Promise<void>;
  firebaseLogin: (idToken: string, profile?: { name?: string | null; email?: string | null; avatar?: string | null }) => Promise<any>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(() => !!localStorage.getItem('token'));

  const syncWishlistFromServer = useCallback(async () => {
    try {
      const res = await wishlistService.getWishlist();
      const serverList = res.data || [];
      const localList = JSON.parse(localStorage.getItem('user_wishlist') || '[]');
      const merged = [...serverList];
      for (const item of localList) {
        if (!merged.some((m: any) => (m._id || m.id) === (item._id || item.id))) {
          merged.push(item);
        }
      }
      localStorage.setItem('user_wishlist', JSON.stringify(merged));
      window.dispatchEvent(new Event('wishlist-updated'));
    } catch {}
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    authService.getProfile()
      .then(res => {
        const profile = res.data?.user || res.data;
        setUser(profile);
        localStorage.setItem('user', JSON.stringify(profile));
        syncWishlistFromServer();
      })
      .catch(() => {
        // Keep existing user data from localStorage on failure.
        // The API interceptor handles token refresh on actual API calls.
        // Only clear if we get a 401 that refresh couldn't resolve.
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          try { setUser(JSON.parse(storedUser)); } catch { /* ignore */ }
        }
      })
      .finally(() => setIsLoading(false));

    const handleLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
    };
    const handleUnauthorized = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
    };
    window.addEventListener('auth:logout', handleLogout);
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:logout', handleLogout);
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [token, syncWishlistFromServer]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authService.login({ email, password });
    const { token: newToken, refreshToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setToken(newToken);
    syncWishlistFromServer();
    return res.data;
  }, [syncWishlistFromServer]);

  const register = useCallback(async (name: string, email: string, password: string, phone?: string, firebaseIdToken?: string) => {
    const res = await authService.register({ name, email, password, phone, firebaseIdToken });
    const { token: newToken, refreshToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setToken(newToken);
    syncWishlistFromServer();
  }, [syncWishlistFromServer]);

  const firebaseLogin = useCallback(async (
    idToken: string,
    profile: { name?: string | null; email?: string | null; avatar?: string | null } = {},
  ) => {
    const res = await authService.firebaseLogin({ idToken, ...profile });
    const { token: newToken, refreshToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setToken(newToken);
    syncWishlistFromServer();
    return res.data;
  }, [syncWishlistFromServer]);

  const logout = useCallback(() => {
    authService.logout().catch(() => {});
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('app_cart');
    localStorage.removeItem('user_wishlist');
    setToken(null);
    setUser(null);
    window.dispatchEvent(new Event('wishlist-updated'));
  }, []);

  const updateUser = useCallback((data: Partial<User>) => {
    setUser(prev => {
      if (!prev) return null;
      const next = { ...prev, ...data };
      localStorage.setItem('user', JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, firebaseLogin, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
