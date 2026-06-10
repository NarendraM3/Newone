import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Banknote, CreditCard, Landmark, Loader2, Smartphone, WalletCards } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { orderService } from '../services/orderService';
import { indianStates } from '../data/mock';
import { cn } from '../lib/utils';

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

const paymentMethods = [
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'credit-card', label: 'Credit Card', icon: CreditCard },
  { id: 'debit-card', label: 'Debit Card', icon: WalletCards },
  { id: 'net-banking', label: 'Net Banking', icon: Landmark },
];

const initialAddress = {
  fullName: '',
  mobile: '',
  email: '',
  address: '',
  area: '',
  city: '',
  state: 'Maharashtra',
  pincode: '',
};

export function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const [address, setAddress] = useState(initialAddress);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [upiId, setUpiId] = useState('');
  const [bank, setBank] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/login');
    }
  }, [user, navigate]);

  const shipping = items.length > 0 ? (subtotal >= 999 ? 0 : 79) : 0;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  const cardPayment = paymentMethod === 'credit-card' || paymentMethod === 'debit-card';
  const estimatedDelivery = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 4);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }, []);

  const updateAddress = (field: keyof typeof initialAddress, value: string) => {
    setAddress((current) => ({ ...current, [field]: value }));
  };

  const validate = () => {
    if (!user) return 'Please login to place an order';
    if (items.length === 0) return 'Your cart is empty';
    if (!address.fullName.trim()) return 'Full name is required';
    if (!/^[6-9]\d{9}$/.test(address.mobile)) return 'Enter a valid Indian mobile number';
    if (!/^\S+@\S+\.\S+$/.test(address.email)) return 'Enter a valid email address';
    if (!address.address.trim() || !address.area.trim() || !address.city.trim()) return 'Complete address is required';
    if (!/^\d{6}$/.test(address.pincode)) return 'Enter a valid 6-digit pincode';
    return '';
  };

  const placeOrder = async () => {
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }
    if (!user) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }

    setPlacing(true);
    try {
      const backendPaymentMethod = paymentMethod === 'cod' ? 'cod' : 'razorpay';
      const res = await orderService.createOrder({
        shippingAddress: {
          fullName: address.fullName,
          phone: address.mobile,
          addressLine1: address.address,
          addressLine2: address.area,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
        },
        paymentMethod: backendPaymentMethod,
      });
      const orderId = res.data.order._id;
      localStorage.setItem('last_order', JSON.stringify({ orderId, estimatedDelivery, total, address, paymentMethod }));
      await clearCart();
      navigate(`/success?orderId=${orderId}`);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to place order. Please try again.';
      toast.error(msg);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="bg-[#FFFDF7] min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-bold text-[#8B4513] mb-6">
          <ArrowLeft size={18} /> Back to cart
        </button>

        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">Secure checkout</p>
            <h1 className="text-3xl sm:text-4xl font-black">Delivery & Payment</h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_390px] gap-6">
          <div className="space-y-6">
            <section className="bg-white rounded-[32px] border border-[#8B4513]/10 p-5 sm:p-7 shadow-sm">
              <h2 className="text-xl font-black mb-5">Indian Address Form</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full Name" value={address.fullName} onChange={(value) => updateAddress('fullName', value)} />
                <Field label="Mobile Number" value={address.mobile} onChange={(value) => updateAddress('mobile', value)} inputMode="numeric" />
                <Field label="Email" value={address.email} onChange={(value) => updateAddress('email', value)} type="email" />
                <Field label="Address" value={address.address} onChange={(value) => updateAddress('address', value)} />
                <Field label="Area" value={address.area} onChange={(value) => updateAddress('area', value)} />
                <Field label="City" value={address.city} onChange={(value) => updateAddress('city', value)} />
                <label className="block">
                  <span className="text-sm font-black text-[#5c3a22]">State</span>
                  <select value={address.state} onChange={(e) => updateAddress('state', e.target.value)} className="mt-2 w-full rounded-2xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-3 outline-none focus:ring-2 focus:ring-[#D4A017]/40">
                    {indianStates.map((state) => <option key={state}>{state}</option>)}
                  </select>
                </label>
                <Field label="Pincode" value={address.pincode} onChange={(value) => updateAddress('pincode', value)} inputMode="numeric" />
              </div>
            </section>

            <section className="bg-white rounded-[32px] border border-[#8B4513]/10 p-5 sm:p-7 shadow-sm">
              <h2 className="text-xl font-black mb-5">Payment Method</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  const selected = paymentMethod === method.id;
                  return (
                    <label key={method.id} className={cn('flex items-center gap-3 rounded-2xl border p-4 cursor-pointer transition-all', selected ? 'border-[#8B4513] bg-[#8B4513]/5 ring-2 ring-[#D4A017]/20' : 'border-[#8B4513]/10 bg-[#FFFDF7]')}>
                      <input
                        type="radio"
                        name="payment-method"
                        value={method.id}
                        checked={selected}
                        onChange={() => setPaymentMethod(method.id)}
                        className="accent-[#8B4513] w-5 h-5"
                      />
                      <Icon size={21} className={selected ? 'text-[#8B4513]' : 'text-[#7b6a58]'} />
                      <span className="font-black text-sm">{method.label}</span>
                    </label>
                  );
                })}
              </div>

              {paymentMethod === 'upi' && (
                <div className="mt-6 rounded-3xl bg-[#FFFDF7] border border-[#8B4513]/10 p-5">
                  <h3 className="font-black mb-3">UPI Apps</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    {['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                      <div key={app} className="rounded-2xl bg-white border border-[#8B4513]/10 p-3 text-center text-sm font-black">{app}</div>
                    ))}
                  </div>
                  <Field label="UPI ID" value={upiId} onChange={setUpiId} placeholder="name@upi" />
                </div>
              )}

              {cardPayment && (
                <div className="mt-6 rounded-3xl bg-[#FFFDF7] border border-[#8B4513]/10 p-5 grid sm:grid-cols-2 gap-4">
                  <Field label="Card Number" value={card.number} onChange={(value) => setCard((c) => ({ ...c, number: value }))} placeholder="1234 5678 9012 3456" inputMode="numeric" />
                  <Field label="Cardholder Name" value={card.name} onChange={(value) => setCard((c) => ({ ...c, name: value }))} />
                  <Field label="Expiry" value={card.expiry} onChange={(value) => setCard((c) => ({ ...c, expiry: value }))} placeholder="MM/YY" />
                  <Field label="CVV" value={card.cvv} onChange={(value) => setCard((c) => ({ ...c, cvv: value }))} inputMode="numeric" />
                </div>
              )}

              {paymentMethod === 'net-banking' && (
                <div className="mt-6 rounded-3xl bg-[#FFFDF7] border border-[#8B4513]/10 p-5">
                  <label className="block">
                    <span className="text-sm font-black text-[#5c3a22]">Select Bank</span>
                    <select value={bank} onChange={(e) => setBank(e.target.value)} className="mt-2 w-full rounded-2xl border border-[#8B4513]/15 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-[#D4A017]/40">
                      <option value="">Choose bank</option>
                      {['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank'].map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                </div>
              )}
            </section>
          </div>

          <aside className="bg-white rounded-[32px] border border-[#8B4513]/10 p-5 sm:p-6 shadow-sm h-fit lg:sticky lg:top-32">
            <h2 className="text-xl font-black mb-4">Order Summary</h2>
            <div className="space-y-3 mb-5">
              {items.map((item) => (
                <div key={item._id} className="flex gap-3">
                  <img src={item.product.image} alt={item.product.name} className="w-14 h-14 rounded-2xl object-cover bg-[#f8f0df]" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black line-clamp-1">{item.product.name}</p>
                    <p className="text-xs text-[#6f5a48]">Qty {item.quantity} • {item.product.weight || '500g'}</p>
                  </div>
                  <p className="text-sm font-black">{formatINR((item.product.price || 0) * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-[#6f5a48]">Subtotal</span><span className="font-bold">{formatINR(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-[#6f5a48]">Shipping</span><span className="font-bold">{shipping === 0 ? 'Free' : formatINR(shipping)}</span></div>
              <div className="flex justify-between"><span className="text-[#6f5a48]">GST 5%</span><span className="font-bold">{formatINR(tax)}</span></div>
              <div className="h-px bg-[#8B4513]/10 my-4" />
              <div className="flex justify-between items-end"><span className="font-black text-lg">Total amount</span><span className="font-black text-3xl text-[#8B4513]">{formatINR(total)}</span></div>
              <p className="text-xs text-[#6f5a48]">Estimated delivery by {estimatedDelivery}</p>
            </div>
            <button onClick={placeOrder} disabled={placing} className="mt-6 w-full bg-[#8B4513] text-white rounded-full py-4 font-black flex items-center justify-center gap-2 shadow-lg hover:bg-[#6f3610] transition-colors disabled:opacity-60">
              {placing ? <><Loader2 size={18} className="animate-spin" /> Placing Order</> : <>Place Order • {formatINR(total)}</>}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder, inputMode }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
}) {
  return (
    <label className="block">
      <span className="text-sm font-black text-[#5c3a22]">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className="mt-2 w-full rounded-2xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-3 outline-none focus:ring-2 focus:ring-[#D4A017]/40"
      />
    </label>
  );
}
