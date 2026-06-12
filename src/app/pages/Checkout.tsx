import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import {
  ArrowLeft, Banknote, CreditCard, Landmark, MapPin, ShieldCheck,
  Smartphone, Truck, ChevronRight, Check, Lock,
  Wallet, WalletCards,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { getProductImage } from '../lib/utils';
import { getCategoryFallback } from '../data/categoryImages';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { orderService } from '../services/orderService';
import { cn } from '../lib/utils';

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

interface Address {
  _id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  label: 'home' | 'work' | 'other';
}

const paymentMethods = [
  { id: 'upi', label: 'UPI', icon: Smartphone, desc: 'Pay via UPI apps' },
  { id: 'credit-card', label: 'Credit Card', icon: CreditCard, desc: 'Visa, Mastercard, RuPay' },
  { id: 'debit-card', label: 'Debit Card', icon: WalletCards, desc: 'All major banks' },
  { id: 'net-banking', label: 'Net Banking', icon: Landmark, desc: 'SBI, HDFC, ICICI & more' },
  { id: 'wallet', label: 'Wallet', icon: Wallet, desc: 'Paytm, Mobikwik, Freecharge' },
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote, desc: 'Pay when delivered' },
];

export function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [placing, setPlacing] = useState(false);

  const selectedAddress = (location.state as any)?.selectedAddress as Address | null;

  useEffect(() => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/login');
    }
    if (!selectedAddress) {
      toast.error('Please select a delivery address');
      navigate('/cart');
    }
  }, [user, selectedAddress, navigate]);

  const shipping = items.length > 0 ? (subtotal >= 999 ? 0 : 79) : 0;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  const codPayment = paymentMethod === 'cod';

  const estimatedDelivery = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 4);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }, []);

  const loadRazorpayScript = (): Promise<boolean> =>
    new Promise((resolve) => {
      if ((window as any).Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const placeOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address');
      navigate('/cart');
      return;
    }
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setPlacing(true);

    if (codPayment) {
      try {
        const res = await orderService.createOrder({
          shippingAddress: {
            fullName: selectedAddress.fullName,
            phone: selectedAddress.phone,
            addressLine1: selectedAddress.addressLine1,
            addressLine2: selectedAddress.addressLine2 || '',
            city: selectedAddress.city,
            state: selectedAddress.state,
            pincode: selectedAddress.pincode,
          },
          paymentMethod: 'cod',
        });
        const orderId = res.data.order._id;
        localStorage.setItem('last_order', JSON.stringify({
          orderId,
          estimatedDelivery,
          total,
          address: selectedAddress,
          paymentMethod,
        }));
        await clearCart();
        navigate(`/success?orderId=${orderId}`);
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to place order. Please try again.';
        toast.error(msg);
      } finally {
        setPlacing(false);
      }
      return;
    }

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast.error('Failed to load payment gateway. Please try again.');
      setPlacing(false);
      return;
    }

    try {
      const orderRes = await orderService.createRazorpayOrder({ amount: total, userId: user?._id, cartTotal: total });
      const order = orderRes.data;
      const razorpayKey = order.razorpayKeyId || RAZORPAY_KEY_ID;

      if (!razorpayKey) {
        toast.error('Payment gateway key is missing. Please try Cash on Delivery or contact support.');
        setPlacing(false);
        return;
      }

      const options = {
        key: razorpayKey,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'Nut Delight',
        description: 'Order Payment',
        order_id: order.id,
        notes: {
          userId: user?._id || '',
          orderAmount: String(total),
          checkoutOrderId: order.id,
        },
        handler: async function (response: any) {
          try {
            const verifyRes = await orderService.verifyAndCreateOrder({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              shippingAddress: {
                fullName: selectedAddress.fullName,
                phone: selectedAddress.phone,
                addressLine1: selectedAddress.addressLine1,
                addressLine2: selectedAddress.addressLine2 || '',
                city: selectedAddress.city,
                state: selectedAddress.state,
                pincode: selectedAddress.pincode,
              },
            });
            const createdOrderId = verifyRes.data.order._id;
            localStorage.setItem('last_order', JSON.stringify({
              orderId: createdOrderId,
              razorpayOrderId: response.razorpay_order_id,
              transactionId: response.razorpay_payment_id,
              paymentStatus: 'paid',
              estimatedDelivery,
              total,
              address: selectedAddress,
              paymentMethod,
            }));
            await clearCart();
            navigate(`/success?orderId=${createdOrderId}`);
          } catch (err: any) {
            const msg = err.response?.data?.message || 'Payment verified but failed to create order. Contact support.';
            toast.error(msg);
          } finally {
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => {
            localStorage.setItem('last_payment_attempt', JSON.stringify({
              razorpayOrderId: order.id,
              userId: user?._id,
              amount: total,
              paymentStatus: 'cancelled',
              cancelledAt: new Date().toISOString(),
            }));
            setPlacing(false);
            toast.info('Payment cancelled');
          },
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || '',
        },
        theme: {
          color: '#8B4513',
        },
      };

      const razor = new (window as any).Razorpay(options);
      razor.on('payment.failed', function (response: any) {
        localStorage.setItem('last_payment_attempt', JSON.stringify({
          razorpayOrderId: order.id,
          userId: user?._id,
          amount: total,
          paymentStatus: 'failed',
          reason: response.error?.description || response.error?.reason || 'Payment failed',
          failedAt: new Date().toISOString(),
        }));
        toast.error(response.error?.description || 'Payment failed');
        setPlacing(false);
      });
      razor.open();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to initiate payment. Please try again.';
      toast.error(msg);
      setPlacing(false);
    }
  };

  if (!selectedAddress) {
    return (
      <div className="bg-[#FFFDF7] min-h-full flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-[#FFFDF7] min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate('/cart')} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#f8f0df]">
            <ArrowLeft size={19} className="text-[#24160c]" />
          </button>
          <div>
            <p className="text-xs sm:text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">
              <Lock size={13} className="inline mr-1.5 -mt-0.5" />
              Secure checkout
            </p>
            <h1 className="text-xl sm:text-3xl font-black text-[#24160c]">Payment</h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_420px] gap-6 items-start">
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl border border-[#8B4513]/10 p-4 sm:p-5 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#f8f0df] flex items-center justify-center">
                  <MapPin size={20} className="text-[#8B4513]" />
                </div>
                <div>
                  <h2 className="font-black text-sm text-[#24160c]">Delivery Address</h2>
                </div>
                <button onClick={() => navigate('/cart')} className="ml-auto text-xs font-black text-[#8B4513] hover:underline">
                  Change
                </button>
              </div>
              <div className="rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-4">
                <p className="font-bold text-[#24160c]">{selectedAddress.fullName}</p>
                <p className="text-sm text-[#6f5a48] mt-1 leading-relaxed">
                  {selectedAddress.addressLine1}
                  {selectedAddress.addressLine2 ? `, ${selectedAddress.addressLine2}` : ''}
                  <br />
                  {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                </p>
                <p className="text-xs text-[#9a8c7f] mt-1">Phone: {selectedAddress.phone}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl border border-[#8B4513]/10 p-4 sm:p-5 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#D4A017]/10 flex items-center justify-center">
                  <Smartphone size={20} className="text-[#D4A017]" />
                </div>
                <h2 className="font-black text-sm text-[#24160c]">Payment Method</h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  const selected = paymentMethod === method.id;
                  return (
                    <label
                      key={method.id}
                      className={cn(
                        'relative flex items-center gap-3 rounded-2xl border-2 p-4 cursor-pointer transition-all',
                        selected
                          ? 'border-[#8B4513] bg-[#FFFDF7] ring-2 ring-[#D4A017]/20'
                          : 'border-[#8B4513]/10 bg-white hover:border-[#8B4513]/30'
                      )}
                    >
                      <input
                        type="radio"
                        name="payment-method"
                        value={method.id}
                        checked={selected}
                        onChange={() => setPaymentMethod(method.id)}
                        className="sr-only"
                      />
                      <div className={cn(
                        'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0',
                        selected ? 'border-[#8B4513]' : 'border-[#c4b8a8]'
                      )}>
                        {selected && <div className="w-2.5 h-2.5 rounded-full bg-[#8B4513]" />}
                      </div>
                      <Icon size={22} className={selected ? 'text-[#8B4513]' : 'text-[#7b6a58]'} />
                      <div>
                        <p className={cn('text-sm font-black', selected ? 'text-[#24160c]' : 'text-[#6f5a48]')}>
                          {method.label}
                        </p>
                        <p className="text-[10px] text-[#9a8c7f]">{method.desc}</p>
                      </div>
                      {selected && (
                        <Check size={16} className="absolute top-3 right-3 text-[#8B4513]" />
                      )}
                    </label>
                  );
                })}
              </div>

              {paymentMethod === 'upi' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-5 rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-4"
                >
                  <h3 className="text-sm font-black text-[#24160c] mb-3">Popular UPI Apps</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
                    {[
                      { name: 'Google Pay', color: 'bg-blue-50 text-blue-600' },
                      { name: 'PhonePe', color: 'bg-purple-50 text-purple-600' },
                      { name: 'Paytm', color: 'bg-cyan-50 text-cyan-600' },
                      { name: 'BHIM', color: 'bg-green-50 text-green-600' },
                    ].map(({ name, color }) => (
                      <div key={name} className={`rounded-xl ${color} border border-transparent p-3 text-center text-xs font-bold`}>
                        {name}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[#9a8c7f]">
                    You will be redirected to Razorpay to complete the payment via UPI.
                  </p>
                </motion.div>
              )}

              {(paymentMethod === 'credit-card' || paymentMethod === 'debit-card') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-5 rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-4"
                >
                  <p className="text-xs text-[#9a8c7f]">
                    Your card details will be securely collected by Razorpay at checkout. We never see or store your card information.
                  </p>
                </motion.div>
              )}

              {paymentMethod === 'net-banking' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-5 rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-4"
                >
                  <p className="text-xs text-[#9a8c7f]">
                    You will be redirected to your bank\'s net banking portal via Razorpay.
                  </p>
                </motion.div>
              )}

              {codPayment && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-5 rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#4CAF50]/10 flex items-center justify-center shrink-0">
                      <Banknote size={18} className="text-[#4CAF50]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#24160c]">Pay with Cash on Delivery</h3>
                      <p className="text-xs text-[#6f5a48] mt-0.5">
                        Pay in cash when your order is delivered. A nominal COD fee of ₹10 may apply.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>

            <div className="flex items-center gap-4 py-2 text-xs text-[#9a8c7f]">
              <div className="flex items-center gap-1.5">
                <Lock size={12} /> Secure payment
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={12} /> 100% protection
              </div>
              <div className="flex items-center gap-1.5">
                <Truck size={12} /> Free shipping above ₹999
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-32 space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white rounded-[32px] border border-[#8B4513]/10 p-5 sm:p-6 shadow-sm"
            >
              <h2 className="text-lg font-black text-[#24160c] mb-4">Order Summary</h2>

              <div className="space-y-3 max-h-48 overflow-y-auto pr-1 -mr-1">
                {items.map((item) => (
                  <div key={item._id} className="flex gap-3">
                    <img
                      src={getProductImage(item.product)}
                      alt={item.product.name}
                      onError={(e) => { (e.target as HTMLImageElement).src = getCategoryFallback(item.product.categoryId); }}
                      className="w-12 h-12 rounded-xl object-cover bg-[#f8f0df] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#24160c] line-clamp-1">{item.product.name}</p>
                      <p className="text-xs text-[#6f5a48]">Qty {item.quantity} &bull; {item.product.weight || '500g'}</p>
                    </div>
                    <p className="text-sm font-black text-[#24160c] shrink-0">
                      {formatINR((item.product.price || 0) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="h-px bg-[#8B4513]/10 my-4" />

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6f5a48]">Subtotal</span>
                  <span className="font-bold text-[#24160c]">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6f5a48]">Shipping</span>
                  <span className={cn('font-bold', shipping === 0 ? 'text-[#4CAF50]' : 'text-[#24160c]')}>
                    {shipping === 0 ? 'Free' : formatINR(shipping)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6f5a48]">GST (5%)</span>
                  <span className="font-bold text-[#24160c]">{formatINR(tax)}</span>
                </div>
                <div className="h-px bg-[#8B4513]/10 my-3" />
                <div className="flex justify-between items-end">
                  <span className="font-black text-lg text-[#24160c]">Total</span>
                  <span className="font-black text-2xl sm:text-3xl text-[#8B4513]">{formatINR(total)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4 rounded-xl bg-[#f8f0df] p-3 text-xs">
                <Truck size={15} className="text-[#8B4513] shrink-0" />
                <span className="text-[#6f5a48]">
                  Estimated delivery by <strong className="text-[#24160c]">{estimatedDelivery}</strong>
                </span>
              </div>

              <button
                onClick={placeOrder}
                disabled={placing}
                className="mt-4 w-full bg-[#8B4513] text-white rounded-full py-4 font-black flex items-center justify-center gap-2 shadow-lg hover:bg-[#6f3610] transition-all hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
              >
                {placing ? (
                  <><div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" /> Placing Order</>
                ) : (
                  <>Place Order &bull; {formatINR(total)} <ChevronRight size={18} /></>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 mt-3 text-[10px] text-[#9a8c7f]">
                <ShieldCheck size={12} />
                Your payment info is secure with 256-bit encryption
              </div>
            </motion.div>
          </aside>
        </div>
      </div>
    </div>
  );
}
