import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ChevronLeft, Package, ChevronRight, Clock, AlertCircle } from 'lucide-react';
import { orderService } from '../services/orderService';
import { cn, resolveImageUrl, formatINR } from '../lib/utils';
import { motion } from 'motion/react';
import { hapticService } from '../services/hapticService';

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  placed: 'bg-[#8B4513]/10 text-[#8B4513] border-[#8B4513]/20',
  confirmed: 'bg-[#D4A017]/10 text-[#D4A017] border-[#D4A017]/20',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  packed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  out_for_delivery: 'bg-amber-50 text-amber-700 border-amber-200',
  delivered: 'bg-green-50 text-green-700 border-green-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  placed: 'Placed',
  confirmed: 'Confirmed',
  processing: 'Processing',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const paymentStatusColors: Record<string, string> = {
  paid: 'text-green-600 bg-green-50',
  pending: 'text-amber-600 bg-amber-50',
  failed: 'text-red-600 bg-red-50',
  refunded: 'text-purple-600 bg-purple-50',
};

function OrderCard({ order, onClick, onTrack }: { order: any; onClick: () => void; onTrack: () => void }) {
  const items = order.items || [];
  const firstItem = items[0];
  const extraCount = items.length - 1;
  const imgSrc = firstItem?.image ? resolveImageUrl(firstItem.image) : '';

  function formatDate(dateStr: string) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function formatPaymentMethod(method: string) {
    const map: Record<string, string> = {
      cod: 'COD',
      razorpay: 'Online',
      upi: 'UPI',
      'credit-card': 'Card',
      'debit-card': 'Card',
      'net-banking': 'Net Banking',
    };
    return map[method] || method || 'N/A';
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden active:scale-[0.98] transition-transform"
    >
      <button onClick={onClick} className="w-full text-left block p-3">
        <div className="flex items-start gap-3">
          <div className="relative shrink-0">
            {imgSrc ? (
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                <img
                  src={imgSrc}
                  alt={firstItem?.name || 'Product'}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).parentElement!.classList.add('flex', 'items-center', 'justify-center');
                    (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="text-gray-300"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg></div>';
                  }}
                />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-300">
                <Package size={24} />
              </div>
            )}
            {extraCount > 0 && (
              <div className="absolute -bottom-1 -right-1 bg-[#8B4513] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none shadow-sm border-2 border-white">
                +{extraCount}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-1">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {firstItem?.name || 'Order'}
                </p>
                {items.length > 0 && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    Qty: {items.reduce((s: number, i: any) => s + i.quantity, 0)} item{(items.reduce((s: number, i: any) => s + i.quantity, 0)) !== 1 ? 's' : ''}
                    {firstItem?.selectedWeight ? ` · ${firstItem.selectedWeight}` : firstItem?.weight ? ` · ${firstItem.weight}` : ''}
                  </p>
                )}
                {extraCount > 0 && (
                  <p className="text-xs text-[#8B4513] font-medium mt-0.5">
                    +{extraCount} more item{extraCount > 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <span className={cn(
                "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                statusStyles[order.status] || 'bg-gray-50 text-gray-600 border-gray-200'
              )}>
                {statusLabels[order.status] || order.status}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
              <Clock size={12} className="shrink-0" />
              <span>{formatDate(order.createdAt)}</span>
              {order.paymentDate && order.paymentDetails?.status === 'paid' && (
                <span className="text-green-600">· Paid {formatDate(order.paymentDate)}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-50">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-gray-900">{formatINR(Number(order.total) || 0)}</span>
            <span className={cn(
              "text-[10px] font-medium px-1.5 py-0.5 rounded",
              order.paymentMethod === 'cod' ? 'bg-orange-50 text-orange-700' : 'bg-blue-50 text-blue-700'
            )}>
              {formatPaymentMethod(order.paymentMethod)}
            </span>
            <span className={cn(
              "text-[10px] font-medium px-1.5 py-0.5 rounded",
              paymentStatusColors[order.paymentDetails?.status] || 'bg-gray-50 text-gray-500'
            )}>
              {order.paymentDetails?.status ? order.paymentDetails.status.charAt(0).toUpperCase() + order.paymentDetails.status.slice(1) : 'Pending'}
            </span>
          </div>
          <ChevronRight size={16} className="text-gray-300 shrink-0" />
        </div>
      </button>

              <button
                onClick={(e) => { e.stopPropagation(); onClick(); }}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-[#8B4513]/5 text-[#8B4513] font-semibold text-sm border-t border-gray-50 active:bg-[#8B4513]/10 transition-colors"
              >
                Track Order
                <ChevronRight size={14} />
              </button>
    </motion.div>
  );
}

export function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function fetchOrders(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await orderService.getUserOrders({ limit: 50 });
      setOrders(res.data.orders || []);
      if (isRefresh) hapticService.impact();
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    (window as any)._startYOrders = touch.screenY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    const startY = (window as any)._startYOrders || 0;
    const diff = touch.screenY - startY;
    if (diff > 150 && window.scrollY === 0) {
      fetchOrders(true);
    }
  };

  return (
    <div
      className="min-h-full flex flex-col bg-[#FFFDF7]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {refreshing && (
        <div className="fixed top-4 left-0 w-full flex justify-center z-50 pointer-events-none">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white shadow-lg rounded-full p-2"
          >
            <div className="w-5 h-5 border-2 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
          </motion.div>
        </div>
      )}

      <div className="bg-white/95 backdrop-blur-sm pt-safe pb-3 px-4 sticky top-0 z-30 border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-gray-900 active:bg-gray-100 transition-colors">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-lg font-bold text-gray-900">My Orders</h1>
        {orders.length > 0 && (
          <span className="text-xs text-gray-400 font-medium ml-auto">{orders.length} order{orders.length !== 1 ? 's' : ''}</span>
        )}
      </div>

      <div className="flex-1 px-3 py-4 space-y-3 overflow-y-auto max-w-lg mx-auto w-full pb-safe">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-3 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 px-6">
            <div className="w-20 h-20 bg-[#8B4513]/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package size={32} className="text-[#8B4513]/40" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">No orders yet</h2>
            <p className="text-sm text-gray-500 mb-6">Your order history will appear here</p>
            <button
              onClick={() => navigate('/home')}
              className="bg-[#8B4513] text-white font-semibold rounded-xl py-3 px-8 active:bg-[#6d3710] transition-colors shadow-sm"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          orders.filter(Boolean).map((order: any) => (
            <OrderCard
              key={order._id}
              order={order}
              onClick={() => navigate(`/order/${order._id}`)}
              onTrack={() => navigate(`/tracking?orderId=${order._id}`)}
            />
          ))
        )}
      </div>
    </div>
  );
}
