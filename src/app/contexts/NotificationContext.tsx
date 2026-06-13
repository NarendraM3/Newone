import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

export type NotificationType = 'new_product' | 'sale_offer' | 'discount' | 'order_update';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

interface NotificationContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  dismissNotification: (id: string) => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  isOpen: boolean;
  openNotifications: () => void;
  closeNotifications: () => void;
}

const initialNotifications: AppNotification[] = [
  {
    id: '1',
    type: 'new_product',
    title: 'New Arrival: Premium California Almonds',
    message: 'We have added premium quality California almonds to our collection. Try them today!',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    read: false,
  },
  {
    id: '2',
    type: 'sale_offer',
    title: 'Monsoon Sale - Up to 40% Off',
    message: 'Enjoy huge discounts on selected dry fruits and nuts. Limited period offer!',
    timestamp: new Date(Date.now() - 1000 * 60 * 120),
    read: false,
  },
  {
    id: '3',
    type: 'discount',
    title: 'Extra 10% Off on Cashews',
    message: 'Use code CASHEW10 for an additional 10% discount on all cashew products.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
    read: true,
  },
  {
    id: '4',
    type: 'order_update',
    title: 'Order #ND1002 Shipped',
    message: 'Your order has been shipped and will arrive in 3-5 business days.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
    read: false,
  },
  {
    id: '5',
    type: 'new_product',
    title: 'Organic Pistachios Now Available',
    message: 'We now stock organic pistachios sourced directly from farms in Iran.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48),
    read: true,
  },
  {
    id: '6',
    type: 'discount',
    title: 'Weekend Flash Sale: 25% Off',
    message: 'This weekend only! Get 25% off on all orders above ₹999. No coupon needed.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72),
    read: true,
  },
];

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const addNotification = useCallback((notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: AppNotification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
  }, []);

  const openNotifications = useCallback(() => setIsOpen(true), []);
  const closeNotifications = useCallback(() => setIsOpen(false), []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        dismissNotification,
        addNotification,
        isOpen,
        openNotifications,
        closeNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
