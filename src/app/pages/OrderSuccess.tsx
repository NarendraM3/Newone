import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { ArrowRight, CheckCircle2, Package, Truck } from 'lucide-react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { orderService } from '../services/orderService';

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

export function OrderSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || '';
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      orderService.getOrderById(orderId)
        .then(res => setOrder(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.3 }, colors: ['#8B4513', '#D4A017', '#4CAF50'] });
  }, [orderId]);

  const displayID = order?._id
    ? `ORD-${String(order._id).slice(-6).toUpperCase()}`
    : orderId
      ? `ORD-${orderId.slice(-6).toUpperCase()}`
      : '';

  const estimatedDelivery = order?.courierDetails?.estimatedDelivery
    ? new Date(order.courierDetails.estimatedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '3-5 business days';

  return (
    <div className="bg-[#FFFDF7] min-h-[calc(100vh-160px)] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl bg-white rounded-[36px] border border-[#8B4513]/10 shadow-xl p-6 sm:p-10 text-center"
      >
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="w-24 h-24 rounded-full bg-[#8B4513]/10 text-[#8B4513] flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={52} />
            </div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-[#8B4513]">Order Confirmed</p>
            <h1 className="text-3xl sm:text-4xl font-black mt-2 text-[#24160c]">Order Placed Successfully!</h1>

            <div className="grid sm:grid-cols-2 gap-3 mt-8 text-left">
              <div className="rounded-3xl bg-[#FFFDF7] border border-[#8B4513]/10 p-5">
                <Package size={23} className="text-[#8B4513] mb-3" />
                <p className="text-xs text-[#6f5a48] font-bold">Order Number</p>
                <p className="font-black text-lg text-[#24160c]">{displayID}</p>
              </div>
              <div className="rounded-3xl bg-[#FFFDF7] border border-[#8B4513]/10 p-5">
                <Truck size={23} className="text-[#4CAF50] mb-3" />
                <p className="text-xs text-[#6f5a48] font-bold">Estimated Delivery</p>
                <p className="font-black text-lg text-[#24160c]">{estimatedDelivery}</p>
              </div>
            </div>

            {order && (
              <div className="mt-4 text-left rounded-3xl bg-[#FFFDF7] border border-[#8B4513]/10 p-5">
                <div className="flex justify-between text-sm">
                  <span className="text-[#6f5a48]">Items</span>
                  <span className="font-bold text-[#24160c]">{order.items?.length || 0}</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-[#6f5a48]">Total</span>
                  <span className="font-bold text-[#24160c]">{formatINR(order.total || 0)}</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-[#6f5a48]">Payment</span>
                  <span className="font-bold text-[#24160c] capitalize">
                    {order.paymentMethod === 'cod' ? 'Cash on Delivery' :
                     order.paymentMethod === 'upi' ? 'UPI' :
                     order.paymentMethod === 'card' ? 'Card' :
                     order.paymentMethod === 'net-banking' ? 'Net Banking' :
                     order.paymentMethod || '-'}
                  </span>
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => navigate(`/order/${orderId}`)}
                className="flex-1 bg-white border-2 border-[#8B4513] text-[#8B4513] rounded-full py-4 font-black hover:bg-[#8B4513]/5 transition-colors"
              >
                Track Order
              </button>
              <button
                onClick={() => navigate('/home')}
                className="flex-1 bg-[#8B4513] text-white rounded-full py-4 font-black flex items-center justify-center gap-2 shadow-lg hover:bg-[#6f3610] transition-colors"
              >
                Continue Shopping <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
