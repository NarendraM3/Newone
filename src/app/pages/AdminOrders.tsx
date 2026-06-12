import { useEffect, useState } from 'react';
import { ChevronDown, Package, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../services/adminService';
import { cn } from '../lib/utils';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const money = (value: number) => `Rs ${Number(value || 0).toLocaleString('en-IN')}`;

export function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = () => {
    setLoading(true);
    adminService.getOrders({ limit: 100, status: statusFilter || undefined })
      .then(res => setOrders(res.data.orders || []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [statusFilter]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await adminService.updateOrderStatus(id, status, `Order marked ${status.replace(/_/g, ' ')}`);
      toast.success('Order status updated');
      fetchOrders();
    } catch {
      toast.error('Failed to update order');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-950">Order Management</h1>
          <p className="text-sm text-gray-500 mt-1">Confirm, process, ship, deliver, or cancel orders</p>
        </div>
        <div className="relative">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="min-h-11 rounded-xl bg-white border border-gray-200 px-3 pr-9 text-sm font-semibold outline-none">
            <option value="">All Orders</option>
            {STATUSES.map(status => <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>)}
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="py-20 flex justify-center"><div className="w-8 h-8 border-4 border-gray-900 border-t-transparent rounded-full animate-spin" /></div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <Package size={42} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-400">No orders found</p>
          </div>
        ) : orders.map(order => (
          <div key={order.id || order._id} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 grid gap-3 lg:grid-cols-[1fr_auto] lg:items-start border-b border-gray-100">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-black text-gray-950">#{String(order.id || order._id).slice(-6).toUpperCase()}</h2>
                  <span className={cn(
                    'text-[11px] font-black px-2 py-1 rounded-full capitalize',
                    order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' :
                      order.status === 'cancelled' ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-700'
                  )}>
                    {order.status?.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[11px] font-black px-2 py-1 rounded-full bg-blue-50 text-blue-700 capitalize">
                    {order.paymentDetails?.status || 'pending'}
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-700 mt-2">{order.shippingAddress?.fullName || order.user?.name || 'Customer'}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1"><Phone size={13} /> {order.shippingAddress?.phone || order.user?.phone || 'No phone'}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {[order.shippingAddress?.addressLine1, order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.pincode].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="lg:text-right">
                <p className="text-xl font-black text-gray-950">{money(order.total)}</p>
                <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
              </div>
            </div>

            <div className="p-4 grid gap-4 xl:grid-cols-[1fr_260px]">
              <div className="space-y-2">
                {(order.items || []).map((item: any) => (
                  <div key={item._id || item.name} className="flex justify-between gap-3 rounded-xl bg-gray-50 px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">{item.name || item.product?.name || 'Product'}</p>
                      <p className="text-xs text-gray-500">Qty {item.quantity}</p>
                    </div>
                    <p className="text-sm font-black text-gray-900">{money(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-1 gap-2">
                {STATUSES.filter(status => status !== 'pending').map(status => (
                  <button
                    key={status}
                    onClick={() => updateStatus(order.id || order._id, status)}
                    disabled={order.status === status}
                    className="min-h-11 rounded-xl bg-gray-950 text-white text-xs font-bold capitalize disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    {status.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
