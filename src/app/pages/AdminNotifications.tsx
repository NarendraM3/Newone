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
    <div className="p-3 sm:p-4 lg:p-6 space-y-2">
      <div>
        <h1 className="text-xl font-black text-[#FFFDF7] drop-shadow">Notification Center</h1>
        <p className="text-xs text-white/70">New orders, stock alerts, and customer registrations</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden divide-y divide-gray-100">
        {notifications.map(notification => {
          const Icon = icons[notification.type] || Bell;
          return (
            <div key={notification.id} className="p-2.5 flex items-start gap-2">
              <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                <Icon size={15} className="text-gray-700" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-gray-950">{notification.title}</p>
                <p className="text-xs text-gray-500">{notification.message}</p>
                {notification.createdAt && <p className="text-[10px] text-gray-400 mt-0.5">{new Date(notification.createdAt).toLocaleString('en-IN')}</p>}
              </div>
            </div>
          );
        })}
        {!notifications.length && <p className="p-6 text-center text-xs text-gray-400">No notifications</p>}
      </div>
    </div>
  );
}
