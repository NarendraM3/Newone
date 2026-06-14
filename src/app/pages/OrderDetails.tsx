import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  ChevronLeft, Package, MapPin, CreditCard, Truck,
  CheckCircle2, Clock, AlertCircle, ShoppingBag
} from 'lucide-react';
import { orderService } from '../services/orderService';
import { cn, resolveImageUrl, formatINR } from '../lib/utils';

const TRACKING_ORDER = ['placed', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

const statusLabels: Record<string, string> = {
  pending: 'Pending', placed: 'Placed', confirmed: 'Confirmed',
  processing: 'Processing', packed: 'Packed', shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled',
};

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700', placed: 'bg-[#8B4513]/10 text-[#8B4513]',
  confirmed: 'bg-[#D4A017]/10 text-[#D4A017]', processing: 'bg-blue-50 text-blue-700',
  packed: 'bg-indigo-50 text-indigo-700', shipped: 'bg-purple-50 text-purple-700',
  out_for_delivery: 'bg-amber-50 text-amber-700', delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
};

const paymentStatusColors: Record<string, string> = {
  paid: 'text-green-600', pending: 'text-amber-600', failed: 'text-red-600', refunded: 'text-purple-600',
};

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(ts: string) {
  if (!ts) return '';
  const d = new Date(ts);
  const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  const date = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return `${time}, ${date}`;
}

function formatPaymentMethod(method: string) {
  const map: Record<string, string> = {
    cod: 'Cash on Delivery', razorpay: 'Online Payment',
    upi: 'UPI', 'credit-card': 'Credit Card',
    'debit-card': 'Debit Card', 'net-banking': 'Net Banking',
  };
  return map[method] || method || 'N/A';
}

export function OrderDetails() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    orderService.getOrderById(orderId)
      .then(res => setOrder(res.data))
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false));
  }, [orderId, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-screen bg-[#FFFDF7]">
        <div className="w-8 h-8 border-3 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-screen bg-[#FFFDF7] px-6">
        <Package size={48} className="text-gray-300 mb-4" />
        <h2 className="text-lg font-bold text-gray-900 mb-2">Order not found</h2>
        <button onClick={() => navigate('/orders')} className="bg-[#8B4513] text-white font-semibold rounded-xl py-3 px-8 active:bg-[#6d3710] transition-colors">
          View Orders
        </button>
      </div>
    );
  }

  const currentStatusIndex = TRACKING_ORDER.indexOf(order.status);
  const tracking = order.tracking || [];
  const items = order.items || [];
  const address = order.shippingAddress || {};
  const displayId = `ORD-${String(order._id).slice(-6).toUpperCase()}`;

  const steps = TRACKING_ORDER.map((status, idx) => {
    const event = tracking.find((t: any) => t.status === status);
    const isCompleted = idx <= currentStatusIndex;
    const isCurrent = idx === currentStatusIndex;
    return {
      status,
      label: event?.label || status.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
      description: event?.description || '',
      timestamp: event?.timestamp || null,
      completed: isCompleted,
      current: isCurrent,
    };
  });

  return (
    <div className="min-h-full flex flex-col bg-[#FFFDF7]">
      <div className="bg-white/95 backdrop-blur-sm pt-safe pb-2.5 px-4 sticky top-0 z-30 border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-gray-900 active:bg-gray-100 transition-colors">
          <ChevronLeft size={22} />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Order Details</h1>
        <span className={cn("ml-auto text-[11px] font-semibold px-2.5 py-1 rounded-full", statusStyles[order.status] || 'bg-gray-50 text-gray-600')}>
          {statusLabels[order.status] || order.status}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto pb-safe">
        <div className="max-w-lg mx-auto w-full px-3 pt-3 pb-4 space-y-2.5">

          {/* Order Info */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 font-medium">Order ID</p>
                <p className="text-sm font-bold text-gray-900">{displayId}</p>
              </div>
              <p className="text-[11px] text-gray-500">{formatDate(order.createdAt)}</p>
            </div>
          </div>

          {/* Items */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-gray-50 flex items-center gap-2">
              <ShoppingBag size={14} className="text-[#8B4513]" />
              <span className="text-sm font-bold text-gray-900">Items ({items.length})</span>
            </div>
            <div className="divide-y divide-gray-50">
              {items.map((item: any, idx: number) => {
                const imgSrc = item.image ? resolveImageUrl(item.image) : '';
                return (
                  <div key={item._id || idx} className="flex items-center gap-3 px-4 py-2.5">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 shrink-0">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            (e.target as HTMLImageElement).parentElement!.classList.add('flex', 'items-center', 'justify-center');
                            (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="text-gray-300"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg></div>';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <Package size={18} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Qty: {item.quantity}
                        {item.selectedWeight ? ` \u00b7 ${item.selectedWeight}` : item.weight ? ` \u00b7 ${item.weight}` : ''}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-gray-900 shrink-0">{formatINR(Number(item.price) * item.quantity)}</p>
                  </div>
                );
              })}
            </div>
            <div className="px-4 py-2.5 bg-gray-50/50 border-t border-gray-50 space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Subtotal</span>
                <span className="text-gray-700">{formatINR(Number(order.subtotal) || 0)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Shipping</span>
                <span className="text-gray-700">{Number(order.shippingCost) === 0 ? 'Free' : formatINR(Number(order.shippingCost))}</span>
              </div>
              {Number(order.tax) > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Tax</span>
                  <span className="text-gray-700">{formatINR(Number(order.tax))}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold pt-1.5 border-t border-gray-100 mt-1.5">
                <span className="text-gray-900">Total</span>
                <span className="text-gray-900">{formatINR(Number(order.total) || 0)}</span>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          {address.addressLine1 && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3">
              <div className="flex items-start gap-2 mb-1.5">
                <MapPin size={15} className="text-[#8B4513] mt-0.5 shrink-0" />
                <span className="text-sm font-bold text-gray-900">Shipping Address</span>
              </div>
              <div className="ml-7 space-y-0.5 text-sm text-gray-600">
                {address.fullName && <p className="font-medium text-gray-900">{address.fullName}</p>}
                {address.phone && <p>{address.phone}</p>}
                <p>{address.addressLine1}</p>
                {address.addressLine2 && <p>{address.addressLine2}</p>}
                <p>{[address.city, address.state].filter(Boolean).join(', ')} {address.pincode}</p>
                {address.landmark && <p className="text-gray-400">Landmark: {address.landmark}</p>}
              </div>
            </div>
          )}

          {/* Payment Details */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3">
            <div className="flex items-start gap-2 mb-1.5">
              <CreditCard size={15} className="text-[#8B4513] mt-0.5 shrink-0" />
              <span className="text-sm font-bold text-gray-900">Payment</span>
            </div>
            <div className="ml-7 space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Method</span>
                <span className="font-semibold text-gray-900">{formatPaymentMethod(order.paymentMethod)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Status</span>
                <span className={cn("font-semibold", paymentStatusColors[order.paymentDetails?.status] || 'text-gray-500')}>
                  {order.paymentDetails?.status ? order.paymentDetails.status.charAt(0).toUpperCase() + order.paymentDetails.status.slice(1) : 'Pending'}
                </span>
              </div>
              {order.paymentDate && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Paid on</span>
                  <span className="font-semibold text-gray-900">{formatDate(order.paymentDate)}</span>
                </div>
              )}
              {order.paymentDetails?.razorpayPaymentId && (
                <div className="text-xs text-gray-400 pt-1.5 border-t border-gray-50 mt-1.5">
                  Payment ID: {order.paymentDetails.razorpayPaymentId}
                </div>
              )}
            </div>
          </div>

          {/* Delivery Details */}
          {order.courierDetails?.trackingId && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3">
              <div className="flex items-start gap-2 mb-1.5">
                <Truck size={15} className="text-[#8B4513] mt-0.5 shrink-0" />
                <span className="text-sm font-bold text-gray-900">Delivery</span>
              </div>
              <div className="ml-7 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Courier</span>
                  <span className="font-semibold text-gray-900">{order.courierDetails.name || 'Standard'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tracking ID</span>
                  <span className="font-semibold text-gray-900">{order.courierDetails.trackingId}</span>
                </div>
                {order.courierDetails.estimatedDelivery && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Est. Delivery</span>
                    <span className="font-semibold text-gray-900">{formatDate(order.courierDetails.estimatedDelivery)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Order Timeline */}
          {order.status !== 'cancelled' ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3">
              <div className="flex items-start gap-2 mb-3">
                <Truck size={15} className="text-[#8B4513] mt-0.5 shrink-0" />
                <span className="text-sm font-bold text-gray-900">Order Timeline</span>
              </div>
              <div className="ml-1 relative">
                <div className="absolute left-[15px] top-2 bottom-2 w-[2px] bg-gray-100" />
                {steps.map((step) => (
                  <div key={step.status} className="flex gap-3 mb-4 last:mb-0 relative">
                    <div className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center z-10 relative shrink-0 transition-all",
                      step.completed ? "bg-[#8B4513] text-white" :
                      step.current ? "bg-[#8B4513]/10 border-2 border-[#8B4513] text-[#8B4513]" :
                      "bg-gray-50 text-gray-300 border border-gray-100"
                    )}>
                      {step.completed ? <CheckCircle2 size={13} /> :
                       step.current ? <div className="w-2.5 h-2.5 bg-[#8B4513] rounded-full animate-pulse" /> :
                       <Clock size={12} />}
                    </div>
                    <div className="pb-1 min-w-0">
                      <h3 className={cn("font-semibold text-sm", step.completed || step.current ? "text-gray-900" : "text-gray-400")}>
                        {step.label}
                      </h3>
                      {step.description && (
                        <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>
                      )}
                      {step.timestamp && (
                        <p className="text-gray-400 text-[11px] mt-0.5">{formatTime(step.timestamp)}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-red-50 rounded-xl border border-red-100 px-4 py-3 flex items-start gap-3">
              <AlertCircle size={18} className="text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-sm text-red-700">Order Cancelled</p>
                <p className="text-xs text-red-600 mt-0.5">This order has been cancelled.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
