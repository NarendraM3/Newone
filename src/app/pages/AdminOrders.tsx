import { useEffect, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Package } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../services/adminService';
import { cn } from '../lib/utils';

const STATUSES = ['placed', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLORS: Record<string, string> = {
  placed: 'bg-blue-50 text-blue-700',
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-indigo-50 text-indigo-700',
  processing: 'bg-cyan-50 text-cyan-700',
  shipped: 'bg-purple-50 text-purple-700',
  delivered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-red-50 text-red-600',
};

const money = (value: number) => `Rs ${Number(value || 0).toLocaleString('en-IN')}`;

export function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 1 });

  const fetchOrders = (p?: number) => {
    setLoading(true);
    const currentPage = p ?? page;
    adminService.getOrders({ page: currentPage, limit: 20, status: statusFilter || undefined })
      .then(res => {
        setOrders(res.data.orders || []);
        setPagination(res.data.pagination || { page: 1, limit: 20, total: 0, pages: 1 });
      })
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setPage(1);
    fetchOrders(1);
  }, [statusFilter]);

  const goToPage = (p: number) => {
    setPage(p);
    fetchOrders(p);
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await adminService.updateOrderStatus(id, status, `Order marked ${status.replace(/_/g, ' ')}`);
      toast.success('Status updated');
      fetchOrders();
    } catch {
      toast.error('Failed to update order');
    } finally {
      setUpdatingId(null);
    }
  };

  const getPaymentLabel = (method?: string) => {
    switch (method) {
      case 'cod': return 'COD';
      case 'upi': return 'UPI';
      case 'credit-card': return 'Card';
      case 'debit-card': return 'Card';
      case 'net-banking': return 'Net Banking';
      default: return method || 'N/A';
    }
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-3">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#FFFDF7] drop-shadow">Orders</h1>
          <p className="text-xs text-white/80">{pagination.total} total orders</p>
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="h-8 rounded-lg bg-white border border-gray-200 px-2.5 pr-7 text-[11px] font-semibold outline-none focus:border-gray-400 appearance-none cursor-pointer"
          >
            <option value="">All Status</option>
            {STATUSES.map(status => (
              <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>
            ))}
          </select>
          <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Loading */}
      {loading && orders.length === 0 ? (
        <div className="py-12 flex justify-center">
          <div className="w-6 h-6 border-[3px] border-gray-900 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl py-12 text-center">
          <Package size={30} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm text-gray-400">No orders found</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-hidden rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  <th className="text-left font-semibold text-gray-500 py-2 px-2.5">Order</th>
                  <th className="text-left font-semibold text-gray-500 py-2 px-2.5">Customer</th>
                  <th className="text-right font-semibold text-gray-500 py-2 px-2.5">Total</th>
                  <th className="text-left font-semibold text-gray-500 py-2 px-2.5">Payment</th>
                  <th className="text-left font-semibold text-gray-500 py-2 px-2.5">Date</th>
                  <th className="text-left font-semibold text-gray-500 py-2 px-2.5">Status</th>
                  <th className="text-left font-semibold text-gray-500 py-2 px-2.5">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id || order._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-2 px-2.5">
                      <span className="font-bold text-gray-900">#{String(order.id || order._id).slice(-6).toUpperCase()}</span>
                    </td>
                    <td className="py-2 px-2.5">
                      <div className="font-medium text-gray-800 truncate max-w-[160px]">
                        {order.shippingAddress?.fullName || order.user?.name || 'Customer'}
                      </div>
                      <div className="text-gray-400 truncate max-w-[160px]">
                        {order.shippingAddress?.phone || order.user?.phone || '—'}
                      </div>
                    </td>
                    <td className="py-2 px-2.5 text-right">
                      <span className="font-bold text-gray-900">{money(order.total)}</span>
                    </td>
                    <td className="py-2 px-2.5">
                      <span className="inline-block rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                        {getPaymentLabel(order.paymentMethod)}
                      </span>
                    </td>
                    <td className="py-2 px-2.5">
                      <span className="text-gray-500 whitespace-nowrap text-[11px]">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="py-2 px-2.5">
                      <span className={cn(
                        'inline-block rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize',
                        STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'
                      )}>
                        {order.status?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-2 px-2.5">
                      <select
                        value=""
                        onChange={e => {
                          if (e.target.value) updateStatus(order.id || order._id, e.target.value);
                          e.target.value = '';
                        }}
                        disabled={updatingId === (order.id || order._id)}
                        className="h-7 rounded-lg bg-white border border-gray-200 px-1.5 text-[10px] font-medium outline-none focus:border-gray-400 appearance-none cursor-pointer disabled:opacity-50 min-w-[80px]"
                      >
                        <option value="" disabled>Change</option>
                        {STATUSES.filter(s => s !== 'pending').map(status => (
                          <option key={status} value={status} disabled={order.status === status}>
                            {status.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-1.5">
            {orders.map(order => (
              <div key={order.id || order._id} className="bg-white border border-gray-200 rounded-lg px-2.5 py-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-gray-900 text-[11px]">
                    #{String(order.id || order._id).slice(-6).toUpperCase()}
                  </span>
                  <span className={cn(
                    'rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize',
                    STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'
                  )}>
                    {order.status?.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-gray-800 truncate">
                      {order.shippingAddress?.fullName || order.user?.name || 'Customer'}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {order.shippingAddress?.phone || order.user?.phone || '—'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-gray-900 whitespace-nowrap">{money(order.total)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                      {getPaymentLabel(order.paymentMethod)}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </span>
                  </div>
                  <select
                    value=""
                    onChange={e => {
                      if (e.target.value) updateStatus(order.id || order._id, e.target.value);
                      e.target.value = '';
                    }}
                    disabled={updatingId === (order.id || order._id)}
                    className="h-6 rounded-lg bg-white border border-gray-200 px-1.5 text-[10px] font-medium outline-none focus:border-gray-400 appearance-none cursor-pointer disabled:opacity-50 text-gray-600"
                  >
                    <option value="" disabled>Change</option>
                    {STATUSES.filter(s => s !== 'pending').map(status => (
                      <option key={status} value={status} disabled={order.status === status}>
                        {status.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between pt-2.5 border-t border-gray-100">
              <p className="text-[11px] text-gray-500">
                Page {pagination.page} of {pagination.pages}
                <span className="ml-1">({pagination.total} orders)</span>
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1}
                  className="h-8 w-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white disabled:opacity-30 hover:bg-gray-50 transition-colors"
                >
                  <ChevronLeft size={14} className="text-gray-600" />
                </button>
                {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                  const start = Math.max(1, Math.min(page - 2, pagination.pages - 4));
                  const p = start + i;
                  if (p > pagination.pages) return null;
                  return (
                    <button
                      key={p}
                      onClick={() => goToPage(p)}
                      className={cn(
                        'h-8 min-w-[32px] flex items-center justify-center rounded-lg text-xs font-semibold transition-colors',
                        p === page
                          ? 'bg-gray-900 text-white'
                          : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                      )}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= pagination.pages}
                  className="h-8 w-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white disabled:opacity-30 hover:bg-gray-50 transition-colors"
                >
                  <ChevronRight size={14} className="text-gray-600" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
