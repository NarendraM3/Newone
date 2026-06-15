import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, Banknote, CreditCard, Landmark, MapPin, ShieldCheck,
  Smartphone, Truck, ChevronRight, Check, Lock, Tag, Percent,
  CircleDot, Loader2, X,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { getProductImage, getWeightSpecificPrice, normalizeProduct } from '../lib/utils';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { cartService } from '../services/cartService';
import { orderService } from '../services/orderService';
import { shippingService } from '../services/shippingService';
import { AddressModal } from '../components/AddressModal';
import { cn } from '../lib/utils';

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
  {
    id: 'upi', label: 'UPI', icon: Smartphone, desc: 'Google Pay, PhonePe, Paytm',
    badge: 'Popular',
  },
  {
    id: 'card', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, RuPay',
  },
  {
    id: 'net-banking', label: 'Wallet / Net Banking', icon: Landmark, desc: 'SBI, HDFC, ICICI & more',
  },
  {
    id: 'cod', label: 'Cash on Delivery', icon: Banknote, desc: 'Pay when delivered',
  },
];

const upiApps = [
  { name: 'Google Pay', color: 'bg-[#f8f0df] text-[#8B4513] border-[#8B4513]/20' },
  { name: 'PhonePe', color: 'bg-[#f8f0df] text-[#8B4513] border-[#8B4513]/20' },
  { name: 'Paytm', color: 'bg-[#f8f0df] text-[#8B4513] border-[#8B4513]/20' },
];

export function Checkout() {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { clearCart, refreshCart } = useCart();
  const [backendCartItems, setBackendCartItems] = useState<any[]>([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [placing, setPlacing] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [pincodeChecking, setPincodeChecking] = useState(false);
  const [pincodeError, setPincodeError] = useState('');
  const [pincodeServiceable, setPincodeServiceable] = useState(false);
  const [pincodeChecked, setPincodeChecked] = useState(false);

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discount: number;
    message: string;
  } | null>(null);
  const [promoApplying, setPromoApplying] = useState(false);
  const [razorpayKey, setRazorpayKey] = useState('');
  const [configLoading, setConfigLoading] = useState(true);

  // Fetch cart from backend on mount - single source of truth
  useEffect(() => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/login');
      return;
    }

    const fetchCart = async () => {
      try {
        console.log('[CHECKOUT] Fetching cart from backend');
        const res = await cartService.getCart();
        const items = res.data.items || [];
        console.log(`[CHECKOUT] Cart fetched: ${items.length} items`);
        if (items.length === 0) {
          console.error('[CHECKOUT] Cart is empty on backend');
          toast.error('Your cart is empty. Please add items before checkout.');
          navigate('/cart');
          return;
        }
        // Filter out items with missing product data
        const validItems = items.filter((i: any) => i.product && i.product._id);
        if (validItems.length === 0) {
          console.error('[CHECKOUT] No valid items in cart');
          toast.error('Your cart contains invalid items. Please refresh and try again.');
          navigate('/cart');
          return;
        }
        setBackendCartItems(validItems);
        setCartError(null);
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to load cart';
        console.error('[CHECKOUT] Cart fetch error:', msg);
        setCartError(msg);
        toast.error(msg);
      } finally {
        setCartLoading(false);
      }
    };

    fetchCart();
  }, [user, navigate]);

  useEffect(() => {
    if (!selectedAddress && !cartLoading && backendCartItems.length > 0) {
      setAddressModalOpen(true);
    }
  }, [selectedAddress, cartLoading, backendCartItems]);

  // Compute subtotal from backend cart items
  const subtotal = useMemo(
    () => backendCartItems.reduce((sum: number, item: any) => sum + getWeightSpecificPrice(item.product, item.selectedWeight) * item.quantity, 0),
    [backendCartItems]
  );

  useEffect(() => {
    orderService.getPaymentConfig()
      .then(res => setRazorpayKey(res.data.razorpayKeyId || ''))
      .catch(() => toast.error('Failed to load payment gateway'))
      .finally(() => setConfigLoading(false));
  }, []);

  const shipping = backendCartItems.length > 0 ? (subtotal >= 500 ? 0 : 40) : 0;
  const discountAmount = appliedPromo?.discount || 0;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const tax = Math.round(taxableAmount * 0.08);
  const total = Math.max(0, subtotal - discountAmount + shipping + tax);
  const codPayment = paymentMethod === 'cod';

  const estimatedDelivery = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 5);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }, []);

  const validatePincode = async (pincode: string) => {
    if (!/^\d{6}$/.test(pincode)) {
      setPincodeError('Enter a valid 6-digit pincode');
      setPincodeServiceable(false);
      setPincodeChecked(false);
      return;
    }
    setPincodeChecking(true);
    setPincodeError('');
    try {
      const res = await shippingService.checkPincode(pincode);
      const data = res.data;
      if (data.serviceable) {
        setPincodeServiceable(true);
        setPincodeError('');
      } else {
        setPincodeServiceable(false);
        setPincodeError('✗ Delivery Not Available for this pincode');
        toast.error('Delivery Not Available for this pincode');
      }
      setPincodeChecked(true);
    } catch {
      setPincodeError('Failed to check pincode availability');
      setPincodeServiceable(false);
    } finally {
      setPincodeChecking(false);
    }
  };

  useEffect(() => {
    if (selectedAddress?.pincode) {
      validatePincode(selectedAddress.pincode);
    }
  }, [selectedAddress?._id]);

  const handleApplyPromo = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) return;
    setPromoApplying(true);
    try {
      const res = await orderService.validatePromoCode(code, subtotal, user?._id || user?.id);
      const data = res.data;
      setAppliedPromo({
        code: data.code,
        discount: data.discount,
        message: data.message,
      });
      toast.success(data.message);
      setPromoCode('');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid promo code';
      toast.error(msg);
    } finally {
      setPromoApplying(false);
    }
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoCode('');
  };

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
      toast.error('Please select a shipping address');
      return;
    }
    if (backendCartItems.length === 0) {
      console.error('[CHECKOUT] Cart is empty at order placement');
      toast.error('Your cart is empty. Please add items before placing order.');
      return;
    }
    if (!pincodeServiceable && pincodeChecked) {
      toast.error('Delivery Not Available for this pincode');
      return;
    }

    setPlacing(true);
    console.log(`[CHECKOUT] Placing order: paymentMethod=${paymentMethod}, items=${backendCartItems.length}, total=${total}`);

    // Backend will fetch cart from database - do NOT send items in payload
    const orderPayload = {
      shippingAddress: {
        fullName: selectedAddress.fullName,
        phone: selectedAddress.phone,
        addressLine1: selectedAddress.addressLine1,
        addressLine2: selectedAddress.addressLine2 || '',
        city: selectedAddress.city,
        state: selectedAddress.state,
        pincode: selectedAddress.pincode,
      },
      paymentMethod: paymentMethod as any,
      deliveryInstructions: '',
      promoCode: appliedPromo?.code || undefined,
      discountAmount: discountAmount || 0,
    };

    if (codPayment) {
      try {
        const res = await orderService.createOrder(orderPayload);
        const orderId = res.data.order._id;
        localStorage.setItem('last_order', JSON.stringify({
          orderId,
          estimatedDelivery,
          total,
          address: selectedAddress,
          paymentMethod,
        }));
        toast.success('Order placed');
        await clearCart();
        navigate(`/success?orderId=${orderId}`);
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to place order';
        toast.error(msg);
      } finally {
        setPlacing(false);
      }
      return;
    }

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast.error('Failed to load payment gateway');
      setPlacing(false);
      return;
    }

    const storedToken = localStorage.getItem('token');
    console.log('[CHECKOUT] Token present in localStorage:', !!storedToken);
    console.log('[CHECKOUT] Token from context:', !!token);
    if (!storedToken && !token) {
      console.error('[CHECKOUT] No token found - redirecting to login');
      toast.error('Session expired. Please login again.');
      navigate('/login');
      return;
    }

    try {
      console.log('[CHECKOUT] Creating Razorpay order, total=' + total + ', userId=' + (user?._id || user?.id));
      const orderRes = await orderService.createRazorpayOrder({
        amount: total,
        userId: user?._id || user?.id,
        promoCode: appliedPromo?.code || undefined,
        discountAmount: discountAmount || 0,
      });
      console.log('[CHECKOUT] Razorpay order response:', JSON.stringify(orderRes.data));
      const order = orderRes.data;
      const key = order.key || order.razorpayKeyId || razorpayKey;

      if (!key) {
        toast.error('Failed to load payment gateway');
        setPlacing(false);
        return;
      }

      const displayID = `ORD-${String(order.id).slice(-6).toUpperCase()}`;

      const options = {
        key,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'Nut Delight',
        description: `Order #${displayID}`,
        order_id: order.id,
        notes: {
          userId: user?._id || '',
          orderAmount: String(total),
          checkoutOrderId: order.id,
          selectedPaymentMethod: paymentMethod,
        },
        handler: async function (response: any) {
          try {
            await orderService.verifyAndCreateOrder({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              shippingAddress: orderPayload.shippingAddress,
              paymentMethod,
              deliveryInstructions: '',
              promoCode: appliedPromo?.code,
              discountAmount: discountAmount || 0,
              userId: user?._id || user?.id,
            });
            toast.success('Payment received');
            toast.success('Order placed');
            localStorage.setItem('last_order', JSON.stringify({
              orderId: response.razorpay_order_id,
              razorpayOrderId: response.razorpay_order_id,
              transactionId: response.razorpay_payment_id,
              paymentStatus: 'paid',
              estimatedDelivery,
              total,
              address: selectedAddress,
              paymentMethod,
            }));
            await clearCart();
            navigate(`/success?orderId=${response.razorpay_order_id}`);
          } catch (err: any) {
            const msg = err.response?.data?.message || 'Payment verification failed';
            console.error('[CHECKOUT] Payment verification error:', err.response?.status, err.response?.data, err.message);
            toast.error(msg);
          } finally {
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => {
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
          color: '#A65A18',
        },
      };

      console.log('[CHECKOUT] Opening Razorpay popup with order_id:', order.id, 'key:', key, 'amount:', order.amount);
      const razor = new (window as any).Razorpay(options);
      razor.on('payment.failed', function () {
        toast.error('Payment verification failed');
        setPlacing(false);
      });
      razor.open();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to initiate payment';
      console.error('[CHECKOUT] Payment initiation error:', err.response?.status, err.response?.data, err.message);
      toast.error(msg);
      setPlacing(false);
    }
  };

  if (configLoading || cartLoading) {
    return (
      <div className="bg-[#FFFDF7] min-h-full flex items-center justify-center py-20">
        <div className="w-9 h-9 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (cartError) {
    return (
      <div className="bg-[#FFFDF7] min-h-full flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#8B4513]/10 p-6 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <X size={24} className="text-red-500" />
          </div>
          <h2 className="text-lg font-black text-[#24160c]">Failed to load cart</h2>
          <p className="text-sm text-[#6f5a48] mt-2">{cartError}</p>
          <button
            onClick={() => { setCartLoading(true); setCartError(null); navigate('/cart'); }}
            className="mt-4 bg-[#8B4513] text-white rounded-full px-6 py-3 font-black hover:bg-[#6f3610] transition-colors"
          >
            Go to Cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFDF7] min-h-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-8">
        <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
          <button onClick={() => navigate('/cart', { replace: true })} className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center hover:bg-[#f8f0df] shrink-0">
            <ArrowLeft size={18} className="text-[#24160c]" />
          </button>
          <div>
            <p className="text-[10px] sm:text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">
              <Lock size={11} className="inline mr-1 -mt-0.5" />
              Secure checkout
            </p>
            <h1 className="text-lg sm:text-4xl font-black text-[#24160c]">Checkout</h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-3 sm:gap-6 items-start">
          <div className="space-y-3 sm:space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl sm:rounded-3xl border border-[#8B4513]/10 p-3 sm:p-5 shadow-sm"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#f8f0df] flex items-center justify-center shrink-0">
                  <MapPin size={16} className="text-[#8B4513]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-black text-xs sm:text-sm text-[#24160c]">Delivery Address</h2>
                  {selectedAddress && pincodeChecked && (
                    <span className={cn(
                      'text-[9px] sm:text-[10px] font-bold',
                      pincodeServiceable ? 'text-green-600' : 'text-red-500'
                    )}>
                      {pincodeChecking ? 'Checking...' : pincodeServiceable ? '✓ Delivery Available' : '✗ Delivery Not Available'}
                    </span>
                  )}
                </div>
                <button onClick={() => setAddressModalOpen(true)} className="text-[10px] sm:text-xs font-black text-[#8B4513] hover:underline shrink-0">
                  {selectedAddress ? 'Change' : 'Add Address'}
                </button>
              </div>
              {selectedAddress ? (
                <div className="rounded-xl sm:rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-3 sm:p-4">
                  <p className="text-xs sm:text-sm font-bold text-[#24160c]">{selectedAddress.fullName}</p>
                  <p className="text-[10px] sm:text-xs text-[#6f5a48] mt-1 leading-relaxed">
                    {selectedAddress.addressLine1}
                    {selectedAddress.addressLine2 ? `, ${selectedAddress.addressLine2}` : ''}
                    <br />
                    {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                  </p>
                  <p className="text-[9px] sm:text-[10px] text-[#9a8c7f] mt-1">Phone: {selectedAddress.phone}</p>
                  {pincodeChecking && (
                    <div className="flex items-center gap-1.5 mt-2 text-[10px] sm:text-xs text-[#8B4513]">
                      <Loader2 size={11} className="animate-spin" /> Checking delivery availability...
                    </div>
                  )}
                  {pincodeError && (
                    <div className="flex items-center gap-1.5 mt-2 text-[10px] sm:text-xs text-red-500">
                      <X size={11} /> {pincodeError}
                    </div>
                  )}
                  {pincodeServiceable && pincodeChecked && (
                    <div className="flex items-center gap-1.5 mt-2 text-[10px] sm:text-xs text-green-600">
                      <Check size={11} /> ✓ Delivery Available at your location
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl sm:rounded-2xl bg-[#FFFDF7] border border-dashed border-[#8B4513]/20 p-3 sm:p-4 text-center">
                  <p className="text-[10px] sm:text-xs text-[#6f5a48]">Please select a shipping address to continue</p>
                  <button onClick={() => setAddressModalOpen(true)} className="mt-2 text-[10px] sm:text-xs font-black text-[#8B4513] hover:underline">
                    Select Address
                  </button>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl sm:rounded-3xl border border-[#8B4513]/10 p-3 sm:p-5 shadow-sm"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-5">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#f8f0df] flex items-center justify-center shrink-0">
                  <Smartphone size={16} className="text-[#8B4513]" />
                </div>
                <h2 className="font-black text-xs sm:text-sm text-[#24160c]">Payment Method</h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-2 sm:gap-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  const selected = paymentMethod === method.id;
                  return (
                    <label
                      key={method.id}
                      className={cn(
                        'relative flex items-center gap-2 sm:gap-3 rounded-xl sm:rounded-2xl border-2 p-2.5 sm:p-4 cursor-pointer transition-all',
                        selected
                          ? 'border-[#8B4513] bg-[#FFFDF7] ring-2 ring-[#8B4513]/20'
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
                        'w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center shrink-0',
                        selected ? 'border-[#8B4513]' : 'border-[#c4b8a8]'
                      )}>
                        {selected && <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#8B4513]" />}
                      </div>
                      <Icon size={20} className={selected ? 'text-[#8B4513]' : 'text-[#7b6a58]'} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <p className={cn('text-[11px] sm:text-sm font-black truncate', selected ? 'text-[#24160c]' : 'text-[#6f5a48]')}>
                            {method.label}
                          </p>
                          {method.badge && (
                            <span className="text-[8px] sm:text-[9px] font-black bg-[#8B4513] text-white px-1.5 py-0.5 rounded-full shrink-0">
                              {method.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[9px] sm:text-[10px] text-[#9a8c7f] truncate">{method.desc}</p>
                      </div>
                      {selected && (
                        <Check size={14} className="sm:hidden absolute top-2 right-2 text-[#8B4513]" />
                      )}
                    </label>
                  );
                })}
              </div>

              {paymentMethod === 'upi' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 sm:mt-5 rounded-xl sm:rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-3 sm:p-4"
                >
                  <h3 className="text-[11px] sm:text-sm font-black text-[#24160c] mb-2 sm:mb-3">Popular UPI Apps</h3>
                  <div className="flex flex-wrap gap-2 mb-2 sm:mb-4">
                    {upiApps.map(({ name, color }) => (
                      <div key={name} className={`rounded-xl ${color} border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5`}>
                        <CircleDot size={10} />
                        {name}
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] sm:text-xs text-[#6f5a48]">
                    You will be redirected to Razorpay to complete the payment via UPI.
                  </p>
                </motion.div>
              )}

              {paymentMethod === 'card' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 sm:mt-5 rounded-xl sm:rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-3 sm:p-4"
                >
                  <p className="text-[10px] sm:text-xs text-[#6f5a48]">
                    Your card details will be securely collected by Razorpay at checkout. We never see or store your card information.
                  </p>
                </motion.div>
              )}

              {paymentMethod === 'net-banking' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 sm:mt-5 rounded-xl sm:rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-3 sm:p-4"
                >
                  <p className="text-[10px] sm:text-xs text-[#6f5a48]">
                    You will be redirected to your bank's net banking portal or wallet via Razorpay.
                  </p>
                </motion.div>
              )}

              {codPayment && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 sm:mt-5 rounded-xl sm:rounded-2xl bg-[#FFFDF7] border border-[#8B4513]/10 p-3 sm:p-4"
                >
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#f8f0df] flex items-center justify-center shrink-0">
                      <Banknote size={16} className="text-[#8B4513]" />
                    </div>
                    <div>
                      <h3 className="text-[11px] sm:text-sm font-black text-[#24160c]">Pay with Cash on Delivery</h3>
                      <p className="text-[10px] sm:text-xs text-[#6f5a48] mt-0.5">
                        Pay in cash when your order is delivered.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white rounded-2xl sm:rounded-3xl border border-[#8B4513]/10 p-3 sm:p-5 shadow-sm"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#f8f0df] flex items-center justify-center shrink-0">
                  <Tag size={16} className="text-[#8B4513]" />
                </div>
                <h2 className="font-black text-xs sm:text-sm text-[#24160c]">Promo Code</h2>
              </div>

              {appliedPromo ? (
                <div className="rounded-xl sm:rounded-2xl bg-[#4CAF50]/5 border border-[#4CAF50]/20 p-2.5 sm:p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#4CAF50]/10 flex items-center justify-center">
                      <Percent size={13} className="text-[#4CAF50]" />
                    </div>
                    <div>
                      <p className="text-[11px] sm:text-sm font-bold text-[#2e7d32]">{appliedPromo.code}</p>
                      <p className="text-[9px] sm:text-xs text-[#4CAF50]">{appliedPromo.message}</p>
                    </div>
                  </div>
                  <button onClick={removePromo} className="text-[10px] sm:text-xs font-bold text-red-500 hover:underline shrink-0">
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-1.5 sm:gap-2">
                  <div className="relative flex-1">
                    <Percent size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B4513]" />
                    <input
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Enter promo code"
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyPromo()}
                      className="w-full rounded-full border border-[#8B4513]/15 bg-[#FFFDF7] py-2 sm:py-2.5 pl-8 pr-3 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40"
                    />
                  </div>
                  <button
                    onClick={handleApplyPromo}
                    disabled={promoApplying || !promoCode.trim()}
                    className="rounded-full bg-[#8B4513] text-white px-4 sm:px-5 font-black text-[11px] sm:text-sm hover:bg-[#6f3610] transition-colors disabled:opacity-50"
                  >
                    {promoApplying ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : 'Apply'}
                  </button>
                </div>
              )}
            </motion.div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-1 sm:py-2 text-[9px] sm:text-xs text-[#9a8c7f]">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <Lock size={10} /> Secure payment
              </div>
              <div className="flex items-center gap-1 sm:gap-1.5">
                <ShieldCheck size={10} /> 100% protection
              </div>
              <div className="flex items-center gap-1 sm:gap-1.5">
                <Truck size={10} /> Free shipping above ₹500
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-32 space-y-3 sm:space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white rounded-2xl sm:rounded-[32px] border border-[#8B4513]/10 p-3 sm:p-6 shadow-sm"
            >
              <h2 className="text-sm sm:text-lg font-black text-[#24160c] mb-3 sm:mb-4">Order Summary</h2>

              <div className="space-y-2.5 sm:space-y-3 max-h-40 sm:max-h-48 overflow-y-auto pr-1 -mr-1">
                {backendCartItems.map((item) => (
                  <div key={item._id} className="flex gap-2 sm:gap-3">
                    <img
                      src={getProductImage(item.product) || ''}
                      alt={item.product.name}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl object-cover bg-[#f8f0df] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] sm:text-sm font-bold text-[#24160c] line-clamp-1">{item.product.name}</p>
                      <p className="text-[9px] sm:text-xs text-[#6f5a48]">Qty {item.quantity} {(item as any).selectedWeight ? `· ${(item as any).selectedWeight}` : ''}</p>
                    </div>
                    <p className="text-[11px] sm:text-sm font-black text-[#24160c] shrink-0">
                      {formatINR(getWeightSpecificPrice(item.product, (item as any).selectedWeight) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="h-px bg-[#8B4513]/10 my-3 sm:my-4" />

              <div className="space-y-2 sm:space-y-2.5 text-[11px] sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6f5a48]">Subtotal</span>
                  <span className="font-bold text-[#24160c]">{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#6f5a48]">Discount</span>
                    <span className="font-bold text-[#4CAF50]">-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#6f5a48]">Shipping</span>
                  <span className={cn('font-bold', shipping === 0 ? 'text-[#4CAF50]' : 'text-[#24160c]')}>
                    {shipping === 0 ? 'Free' : formatINR(shipping)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6f5a48]">GST (8%)</span>
                  <span className="font-bold text-[#24160c]">{formatINR(tax)}</span>
                </div>
                <div className="h-px bg-[#8B4513]/10 my-2 sm:my-3" />
                <div className="flex justify-between items-end">
                  <span className="font-black text-sm sm:text-lg text-[#24160c]">Total</span>
                  <span className="font-black text-lg sm:text-3xl text-[#8B4513]">{formatINR(total)}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 mt-3 sm:mt-4 rounded-xl sm:rounded-2xl bg-[#f8f0df] p-2.5 sm:p-3 text-[10px] sm:text-xs">
                <Truck size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#6f5a48]">
                  Estimated delivery by <strong className="text-[#24160c]">{estimatedDelivery}</strong>
                </span>
              </div>

              <button
                onClick={placeOrder}
                disabled={placing || !selectedAddress || (pincodeChecked && !pincodeServiceable)}
                className="mt-3 sm:mt-5 w-full bg-[#8B4513] text-white rounded-full py-3 sm:py-4 font-black flex items-center justify-center gap-2 shadow-lg hover:bg-[#6f3610] transition-all hover:shadow-xl active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base"
              >
                {placing ? (
                  <><div className="w-4 h-4 sm:w-5 sm:h-5 border-3 border-white border-t-transparent rounded-full animate-spin" /> {codPayment ? 'Placing Order' : 'Opening Payment'}</>
                ) : codPayment ? (
                  <>Place COD Order &bull; {formatINR(total)} <ChevronRight size={16} /></>
                ) : (
                  <>Pay Securely &bull; {formatINR(total)} <ChevronRight size={16} /></>
                )}
              </button>

              <div className="flex items-center justify-center gap-1 sm:gap-1.5 mt-2 sm:mt-3 text-[8px] sm:text-[10px] text-[#9a8c7f]">
                <ShieldCheck size={10} />
                256-bit encrypted • 100% secure
              </div>
            </motion.div>
          </aside>
        </div>
      </div>

      <AddressModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        onSelect={(addr) => {
          setSelectedAddress(addr);
          setPincodeChecked(false);
          setPincodeError('');
          setPincodeServiceable(false);
          setAddressModalOpen(false);
          toast.success('Address saved successfully');
        }}
        selectedId={selectedAddress?._id || null}
      />
    </div>
  );
}
