import { useState } from 'react';
import {
  Bell, Package, Tag, BadgePercent, Truck, X, CheckCheck, Trash2, Clock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNotifications, type AppNotification, type NotificationType } from '../contexts/NotificationContext';

const notificationConfig: Record<NotificationType, { icon: typeof Bell; bg: string; label: string }> = {
  new_product: { icon: Package, bg: 'bg-blue-50 text-blue-600', label: 'New Product' },
  sale_offer: { icon: Tag, bg: 'bg-amber-50 text-amber-600', label: 'Sale' },
  discount: { icon: BadgePercent, bg: 'bg-green-50 text-green-600', label: 'Discount' },
  order_update: { icon: Truck, bg: 'bg-purple-50 text-purple-600', label: 'Order Update' },
};

function formatTimeAgo(date: Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

function NotificationItem({ notification }: { notification: AppNotification }) {
  const { markAsRead, dismissNotification } = useNotifications();
  const cfg = notificationConfig[notification.type];
  const Icon = cfg.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className={`rounded-xl sm:rounded-2xl p-3 sm:p-4 transition-all cursor-pointer ${
        notification.read
          ? 'bg-white border border-[#8B4513]/8'
          : 'bg-[#FFFDF7] border border-[#8B4513]/15'
      }`}
      onClick={() => markAsRead(notification.id)}
    >
      <div className="flex items-start gap-2 sm:gap-3">
        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${cfg.bg}`}>
          <Icon size={15} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 sm:gap-2 mb-0 sm:mb-0.5">
            <span className="text-[8px] sm:text-[10px] font-bold text-[#7b6a58] uppercase tracking-wider">{cfg.label}</span>
            <span className="text-[8px] sm:text-[10px] text-[#9a8c7f] flex items-center gap-1 ml-auto">
              <Clock size={8} />
              {formatTimeAgo(notification.timestamp)}
            </span>
          </div>
          <h4 className={`text-xs sm:text-sm ${notification.read ? 'font-semibold' : 'font-black'} text-[#24160c] leading-tight`}>
            {notification.title}
          </h4>
          {notification.message && (
            <p className="text-[10px] sm:text-xs text-[#6f5a48] mt-0.5 sm:mt-1 leading-relaxed">{notification.message}</p>
          )}
        </div>
        {!notification.read && (
          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#8B4513] shrink-0 mt-1.5 sm:mt-2" />
        )}
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2 mt-1.5 sm:mt-2 pt-1.5 sm:pt-2 border-t border-[#8B4513]/5">
        <button
          onClick={(e) => { e.stopPropagation(); dismissNotification(notification.id); }}
          className="flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-[10px] font-bold text-[#9a8c7f] hover:text-red-500 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full hover:bg-red-50 transition-colors"
        >
          <Trash2 size={9} /> Dismiss
        </button>
      </div>
    </motion.div>
  );
}

export function NotificationsPopup() {
  const { notifications, unreadCount, isOpen, closeNotifications, markAllAsRead } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filtered = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50"
            onClick={closeNotifications}
          />
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative bg-white w-full sm:max-w-lg sm:mx-4 rounded-t-2xl sm:rounded-3xl shadow-2xl max-h-[85vh] flex flex-col"
          >
            <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-3 sm:p-5 border-b border-[#8B4513]/10 rounded-t-2xl sm:rounded-t-3xl">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="relative">
                  <Bell size={18} className="text-[#24160c]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1.5 bg-[#d4183d] text-white text-[7px] font-black h-3 min-w-3 px-0.5 rounded-full flex items-center justify-center ring-2 ring-white">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </div>
                <h2 className="text-sm sm:text-lg font-black text-[#24160c]">Notifications</h2>
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="flex items-center gap-1 text-[9px] sm:text-[10px] font-bold text-[#8B4513] bg-[#FFFDF7] px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full hover:bg-[#f8f0df] transition-colors"
                  >
                    <CheckCheck size={11} /> Mark All Read
                  </button>
                )}
                <button
                  onClick={closeNotifications}
                  className="w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center hover:bg-[#f8f0df] transition-colors"
                >
                  <X size={16} className="text-[#6f5a48]" />
                </button>
              </div>
            </div>

            {/* Filter tabs */}
            <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 pt-2 sm:pt-3 pb-1.5 sm:pb-2">
              <button
                onClick={() => setFilter('all')}
                className={`text-[10px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full transition-all ${
                  filter === 'all'
                    ? 'bg-[#8B4513] text-white'
                    : 'bg-[#f8f0df] text-[#6f5a48]'
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`text-[10px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full transition-all ${
                  filter === 'unread'
                    ? 'bg-[#8B4513] text-white'
                    : 'bg-[#f8f0df] text-[#6f5a48]'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>

            {/* Notifications list */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-5 pt-1.5 sm:pt-2 space-y-2 sm:space-y-2.5">
              {filtered.length === 0 ? (
                <div className="text-center py-8 sm:py-12">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-[#f8f0df] mx-auto flex items-center justify-center mb-2 sm:mb-4">
                    <Bell size={20} className="text-[#8B4513]" />
                  </div>
                  <h3 className="font-black text-sm sm:text-base text-[#24160c] mb-0.5 sm:mb-1">All caught up!</h3>
                  <p className="text-xs sm:text-sm text-[#6f5a48]">
                    {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
                  </p>
                </div>
              ) : (
                <AnimatePresence>
                  {filtered.map(n => (
                    <NotificationItem key={n.id} notification={n} />
                  ))}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
