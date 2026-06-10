import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, Minus, Plus, ShoppingCart, Tag, Trash2, Truck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../contexts/CartContext';

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

export function Cart() {
  const navigate = useNavigate();
  const { items, itemCount, loading, updateQuantity, removeItem, subtotal } = useCart();
  const [coupon, setCoupon] = useState('');
  const shipping = items.length > 0 ? (subtotal >= 999 ? 0 : 79) : 0;
  const discount = coupon.trim().toUpperCase() === 'NUTRI10' ? Math.round(subtotal * 0.1) : 0;
  const tax = Math.round((subtotal - discount) * 0.05);
  const total = subtotal - discount + shipping + tax;

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-9 h-9 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="bg-[#FFFDF7] min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">Shopping cart</p>
            <h1 className="text-3xl sm:text-4xl font-black">Your NutriDry Basket</h1>
          </div>
          <span className="bg-[#4CAF50]/10 text-[#2e7d32] rounded-full px-4 py-2 text-sm font-black">{itemCount} items</span>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-[32px] border border-[#8B4513]/10 p-10 text-center shadow-sm">
            <div className="w-24 h-24 rounded-full bg-[#f8f0df] mx-auto flex items-center justify-center text-[#8B4513] mb-5">
              <ShoppingCart size={40} />
            </div>
            <h2 className="text-2xl font-black">Your cart is empty</h2>
            <p className="text-[#6f5a48] mt-2">Add almonds, cashews, raisins, or gift boxes to begin.</p>
            <button onClick={() => navigate('/home')} className="mt-6 bg-[#8B4513] text-white rounded-full px-8 py-4 font-black">Shop Now</button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_390px] gap-6">
            <div className="space-y-4">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item._id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="bg-white rounded-3xl border border-[#8B4513]/10 p-4 sm:p-5 shadow-sm flex gap-4"
                  >
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-[#f8f0df] overflow-hidden shrink-0">
                      <img src={item.product.image || item.product.images?.[0]} alt={item.product.name} loading="lazy" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-3">
                        <div>
                          <h3 className="font-black text-[#24160c] line-clamp-2">{item.product.name}</h3>
                          <p className="text-sm text-[#6f5a48] mt-1">{item.product.weight || '500g'} pack</p>
                        </div>
                        <button onClick={() => removeItem(item._id)} className="w-10 h-10 rounded-full hover:bg-red-50 text-[#9a8c7f] hover:text-red-500 flex items-center justify-center" aria-label="Remove item">
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-5">
                        <div>
                          <p className="font-black text-[#8B4513] text-xl">{formatINR(item.product.price || 0)}</p>
                          {item.product.originalPrice > item.product.price && <p className="text-xs text-[#9a8c7f] line-through">{formatINR(item.product.originalPrice)}</p>}
                        </div>
                        <div className="flex items-center bg-[#FFFDF7] border border-[#8B4513]/10 rounded-full px-2 py-1 w-fit">
                          <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="w-9 h-9 rounded-full flex items-center justify-center"><Minus size={15} /></button>
                          <span className="w-9 text-center font-black">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center"><Plus size={15} /></button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <div className="bg-[#8B4513] text-white rounded-3xl p-5 flex items-start gap-3">
                <Truck size={22} className="text-[#D4A017] shrink-0 mt-1" />
                <div>
                  <h3 className="font-black">Shipping estimate</h3>
                  <p className="text-sm text-white/75 mt-1">Delivery in 3-5 business days for most Indian metros. Free shipping above ₹999.</p>
                </div>
              </div>
            </div>

            <aside className="bg-white rounded-[32px] border border-[#8B4513]/10 p-5 sm:p-6 shadow-sm h-fit lg:sticky lg:top-32">
              <h2 className="text-xl font-black mb-4">Order Summary</h2>
              <div className="flex gap-2 mb-5">
                <div className="relative flex-1">
                  <Tag size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B4513]" />
                  <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className="w-full rounded-full border border-[#8B4513]/15 py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-[#D4A017]/40" />
                </div>
                <button className="rounded-full bg-[#f8f0df] px-5 font-black text-[#8B4513]">Apply</button>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-[#6f5a48]">Subtotal</span><span className="font-bold">{formatINR(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-[#6f5a48]">Coupon Discount</span><span className="font-bold text-[#4CAF50]">-{formatINR(discount)}</span></div>
                <div className="flex justify-between"><span className="text-[#6f5a48]">Shipping</span><span className="font-bold">{shipping === 0 ? 'Free' : formatINR(shipping)}</span></div>
                <div className="flex justify-between"><span className="text-[#6f5a48]">GST 5%</span><span className="font-bold">{formatINR(tax)}</span></div>
                <div className="h-px bg-[#8B4513]/10 my-4" />
                <div className="flex justify-between items-end"><span className="font-black text-lg">Total</span><span className="font-black text-3xl text-[#8B4513]">{formatINR(total)}</span></div>
              </div>
              <button onClick={() => navigate('/checkout')} className="mt-6 w-full bg-[#8B4513] text-white rounded-full py-4 font-black flex items-center justify-center gap-2 shadow-lg hover:bg-[#6f3610] transition-colors">
                Proceed to Checkout <ArrowRight size={18} />
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
