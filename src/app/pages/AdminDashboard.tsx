import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { AlertTriangle, IndianRupee, Package, Plus, ReceiptText, ShoppingBag, Tags, TrendingUp, Users } from 'lucide-react';
import { adminService } from '../services/adminService';
import { cn } from '../lib/utils';

const money = (value: number) => `Rs ${Number(value || 0).toLocaleString('en-IN')}`;

export function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats()
      .then(res => setData(res.data))
      .catch(() => navigate('/login', { replace: true }))
      .finally(() => setLoading(false));
  }, [navigate]);

  const stats = data?.stats || {};
  const overviewCards = [
    { label: 'Total Products', value: stats.totalProducts ?? 0, icon: ShoppingBag },
    { label: 'Total Orders', value: stats.totalOrders ?? 0, icon: Package },
    { label: 'Total Revenue', value: money(stats.totalRevenue), icon: IndianRupee },
    { label: 'Total Customers', value: stats.totalCustomers ?? 0, icon: Users },
  ];
  const stockCards = [
    { label: 'In Stock', value: stats.inStockProducts ?? 0, icon: Package, tone: 'emerald' },
    { label: 'Low Stock', value: stats.lowStockProducts ?? 0, icon: AlertTriangle, tone: 'amber' },
    { label: 'Out Of Stock', value: stats.outOfStockProducts ?? 0, icon: AlertTriangle, tone: 'red' },
    { label: "Today's Revenue", value: money(stats.todayRevenue), icon: TrendingUp, tone: 'gold' },
    { label: 'Monthly Revenue', value: money(stats.monthlyRevenue), icon: TrendingUp, tone: 'gold' },
  ];
  const orderSeries = useMemo(() => Object.entries(data?.ordersByStatus || {}), [data]);
  const maxOrders = Math.max(1, ...orderSeries.map(([, count]) => Number(count)));
  const salesSeries = [
    { label: 'Today', value: Number(stats.todayRevenue || 0) },
    { label: 'Month', value: Number(stats.monthlyRevenue || 0) },
    { label: 'Total', value: Number(stats.totalRevenue || 0) },
  ];
  const maxSales = Math.max(1, ...salesSeries.map(item => item.value));

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#D4A017]">Admin Control</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#FFFDF7] drop-shadow">Dashboard Overview</h1>
          <p className="text-sm text-white/80 mt-1">Live store metrics from the shared commerce database</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 w-fit">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Live Sync
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-8 h-8 border-4 border-[#D4A017] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            {overviewCards.map(card => (
              <div key={card.label} className="bg-white/95 border border-white/40 rounded-2xl p-4 shadow-sm">
                <card.icon size={21} className="text-[#8B4513] mb-3" />
                <p className="text-xl font-black text-[#24160c] break-words">{card.value}</p>
                <p className="text-xs font-semibold text-[#7b6a58] mt-1">{card.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
            {stockCards.map(card => (
              <div key={card.label} className="bg-white/90 border border-white/40 rounded-2xl p-4 shadow-sm">
                <card.icon
                  size={20}
                  className={cn(
                    'mb-3',
                    card.tone === 'emerald' ? 'text-emerald-600' :
                      card.tone === 'amber' ? 'text-amber-600' :
                        card.tone === 'red' ? 'text-red-600' : 'text-[#D4A017]'
                  )}
                />
                <p className="text-lg font-black text-[#24160c] break-words">{card.value}</p>
                <p className="text-xs font-semibold text-[#7b6a58] mt-1">{card.label}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <section className="bg-white/95 border border-white/40 rounded-2xl shadow-sm p-4">
              <h2 className="font-black text-[#24160c] mb-4">Sales Chart</h2>
              <div className="h-52 flex items-end gap-4">
                {salesSeries.map(item => (
                  <div key={item.label} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full rounded-t-2xl bg-[#D4A017]" style={{ height: `${Math.max(12, (item.value / maxSales) * 180)}px` }} />
                    <span className="text-xs font-bold text-[#7b6a58]">{item.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white/95 border border-white/40 rounded-2xl shadow-sm p-4">
              <h2 className="font-black text-[#24160c] mb-4">Orders Chart</h2>
              <div className="space-y-3">
                {orderSeries.map(([status, count]) => (
                  <div key={status}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-[#7b6a58] capitalize">{status.replace(/_/g, ' ')}</span>
                      <span className="font-black text-[#24160c]">{count as number}</span>
                    </div>
                    <div className="h-3 rounded-full bg-[#f8f0df] overflow-hidden">
                      <div
                        className={cn('h-full rounded-full', status === 'delivered' ? 'bg-emerald-500' : status === 'cancelled' ? 'bg-red-500' : 'bg-[#8B4513]')}
                        style={{ width: `${Math.max(8, (Number(count) / maxOrders) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {!orderSeries.length && <p className="text-sm text-[#9a8c7f]">No order data yet</p>}
              </div>
            </section>
          </div>

          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-4">
            <section className="bg-white/95 border border-white/40 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-[#8B4513]/10 flex items-center justify-between">
                <h2 className="font-black text-[#24160c]">Recent Orders</h2>
                <button onClick={() => navigate('/admin/orders')} className="text-xs font-bold text-[#8B4513]">View All</button>
              </div>
              <div className="divide-y divide-[#8B4513]/10">
                {(data?.recentOrders || []).map((order: any) => (
                  <div key={order.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#24160c] truncate">#{String(order.id).slice(-6).toUpperCase()}</p>
                      <p className="text-xs text-[#7b6a58] truncate">{order.shippingAddress?.fullName || order.user?.name || 'Customer'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-[#24160c]">{money(order.total)}</p>
                      <p className="text-[11px] font-bold text-[#7b6a58] capitalize">{order.status?.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                ))}
                {!data?.recentOrders?.length && <p className="p-4 text-sm text-[#9a8c7f]">No orders yet</p>}
              </div>
            </section>

            <section className="bg-white/95 border border-white/40 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-[#8B4513]/10 flex items-center justify-between">
                <h2 className="font-black text-[#24160c]">Recent Products</h2>
                <button onClick={() => navigate('/admin/products')} className="text-xs font-bold text-[#8B4513]">Manage</button>
              </div>
              <div className="divide-y divide-[#8B4513]/10">
                {(data?.lowStockProducts || []).slice(0, 5).map((product: any) => (
                  <div key={product.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#24160c] truncate">{product.name}</p>
                      <p className="text-xs text-[#7b6a58] truncate">Stock {product.stock}</p>
                    </div>
                    <p className="text-sm font-black text-[#8B4513]">{money(product.price)}</p>
                  </div>
                ))}
                {!data?.lowStockProducts?.length && <p className="p-4 text-sm text-[#9a8c7f]">No recent stock alerts</p>}
              </div>
            </section>
          </div>

          <section className="bg-white/95 border border-white/40 rounded-2xl shadow-sm p-4">
            <h2 className="font-black text-[#24160c] mb-3">Quick Actions</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                [Plus, 'Add Product', '/admin/products'],
                [ReceiptText, 'Manage Orders', '/admin/orders'],
                [Tags, 'Manage Categories', '/admin/categories'],
              ].map(([Icon, label, to]: any) => (
                <button key={label} onClick={() => navigate(to)} className="min-h-12 rounded-full bg-[#8B4513] text-white font-black flex items-center justify-center gap-2 shadow-lg shadow-[#8B4513]/20">
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
