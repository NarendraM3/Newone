import { useEffect, useState } from 'react';
import { AlertTriangle, Bell, Package, UserPlus } from 'lucide-react';
import { adminService } from '../services/adminService';

const icons: Record<string, any> = {
  new_order: Package,
  low_stock: AlertTriangle,
  out_of_stock: AlertTriangle,
  new_customer: UserPlus,
};

export function AdminNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    adminService.getNotifications().then(res => setNotifications(res.data.notifications || []));
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5">
      <div>
        <h1 className="text-2xl font-black text-gray-950">Notification Center</h1>
        <p className="text-sm text-gray-500 mt-1">New orders, stock alerts, and customer registrations</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden divide-y divide-gray-100">
        {notifications.map(notification => {
          const Icon = icons[notification.type] || Bell;
          return (
            <div key={notification.id} className="p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                <Icon size={18} className="text-gray-700" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-black text-gray-950">{notification.title}</p>
                <p className="text-sm text-gray-500 mt-1">{notification.message}</p>
                {notification.createdAt && <p className="text-[11px] text-gray-400 mt-2">{new Date(notification.createdAt).toLocaleString('en-IN')}</p>}
              </div>
            </div>
          );
        })}
        {!notifications.length && <p className="p-8 text-center text-sm text-gray-400">No notifications</p>}
      </div>
    </div>
  );
}
