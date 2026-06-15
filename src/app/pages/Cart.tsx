import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, ArrowRight, Minus, Plus, ShoppingCart, Trash2, Truck,
  Gift, FileText, ShieldCheck,
  Heart, Percent,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getProductImage } from '../lib/utils';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { cn, getWeightSpecificPrice, getWeightSpecificOriginalPrice } from '../lib/utils';

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

function CartItemImage({ product }: { product: any }) {
  const [imgError, setImgError] = useState(false);
  const src = getProductImage(product);
  return (
    <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-xl sm:rounded-2xl bg-[#f8f0df] overflow-hidden shrink-0">
      {src && !imgError ? (
        <img src={src} alt={product.name} loading="lazy" onError={() => setImgError(true)} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-[#c9b9a6] text-xs sm:text-lg font-bold bg-[#f8f0df]">
          {product.name?.charAt(0) || 'P'}
        </div>
      )}
    </div>
  );
}

export function Cart() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, itemCount, loading, updateQuantity, removeItem, subtotal, refreshCart } = useCart();

  // Refresh cart from backend on mount when logged in
  useEffect(() => {
    if (user) {
      refreshCart();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [giftPackage, setGiftPackage] = useState(false);
  const [gstInvoice, setGstInvoice] = useState(false);
  const shipping = items.length > 0 ? (subtotal >= 999 ? 0 : 79) : 0;
  const discount = appliedCoupon === 'NUTRI10' ? Math.round(subtotal * 0.1) : appliedCoupon === 'FIRST50' ? 50 : 0;
  const giftFee = giftPackage ? 29 : 0;
  const tax = Math.round((subtotal - discount + giftFee) * 0.05);
  const total = subtotal - discount + shipping + tax + giftFee;
  const savings = items.reduce((s, i) => {
    const ip = getWeightSpecificPrice(i.product, i.selectedWeight);
    const op = getWeightSpecificOriginalPrice(i.product, i.selectedWeight) || ip;
    return s + (op > ip ? (op - ip) * i.quantity : 0);
  }, 0) + discount;

  const handlePlaceOrder = useCallback(() => {
    navigate('/checkout');
  }, [navigate]);

  if (loading) {
    return (
      <div className="bg-[#FFFDF7] min-h-full">
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-9 h-9 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFDF7] min-h-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-8">
        <button onClick={() => navigate('/home')} className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#8B4513] mb-3 sm:mb-6">
          <ArrowLeft size={15} /> Back
        </button>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 sm:gap-2 mb-3 sm:mb-6">
          <div>
            <p className="text-[10px] sm:text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">
              <ShieldCheck size={11} className="inline mr-1 -mt-0.5" />
              Shopping cart
            </p>
            <h1 className="text-lg sm:text-4xl font-black text-[#24160c]">Your Basket</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="bg-[#4CAF50]/10 text-[#2e7d32] rounded-full px-2.5 sm:px-4 py-1 sm:py-2 text-[10px] sm:text-sm font-black">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
            {savings > 0 && (
              <span className="bg-[#D4A017]/10 text-[#b8860b] rounded-full px-2.5 sm:px-4 py-1 sm:py-2 text-[10px] sm:text-sm font-black hidden sm:inline-flex items-center gap-1">
                <Percent size={11} /> Save {formatINR(savings)}
              </span>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl sm:rounded-[32px] border border-[#8B4513]/10 p-6 sm:p-10 text-center shadow-sm">
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-[#f8f0df] mx-auto flex items-center justify-center text-[#8B4513] mb-3 sm:mb-5">
              <ShoppingCart size={28} />
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-[#24160c]">Your cart is empty</h2>
            <p className="text-xs sm:text-sm text-[#6f5a48] mt-1 sm:mt-2">Add almonds, cashews, raisins, or gift boxes to begin.</p>
            <button onClick={() => navigate('/home')}
              className="mt-4 sm:mt-6 bg-[#8B4513] text-white rounded-full px-6 sm:px-8 py-3 sm:py-4 font-black shadow-lg hover:bg-[#6f3610] transition-colors text-sm sm:text-base">
              Shop Now
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_380px] gap-3 sm:gap-6 items-start">
            <div className="space-y-3 sm:space-y-4">


              <AnimatePresence>
                {items.map((item) => {
                  const itemPrice = getWeightSpecificPrice(item.product, item.selectedWeight);
                  const itemOriginalPrice = getWeightSpecificOriginalPrice(item.product, item.selectedWeight) || itemPrice;
                  const hasDiscount = itemOriginalPrice > itemPrice;
                  const discountPct = hasDiscount
                    ? Math.round(((itemOriginalPrice - itemPrice) / itemOriginalPrice) * 100)
                    : 0;
                  return (
                    <motion.div
                      key={item._id}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="bg-white rounded-2xl sm:rounded-3xl border border-[#8B4513]/10 p-2.5 sm:p-5 shadow-sm flex gap-2 sm:gap-4"
                    >
                      <div className="relative">
                        <CartItemImage product={item.product} />
                        {discountPct > 0 && (
                          <span className="absolute -top-1.5 -left-1.5 bg-[#4CAF50] text-white text-[8px] sm:text-[10px] font-black px-1.5 sm:px-2 py-0.5 rounded-full shadow-sm">
                            {discountPct}% OFF
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex justify-between gap-1 sm:gap-2">
                          <div className="min-w-0">
                            <h3 className="font-black text-[#24160c] text-xs sm:text-base leading-tight line-clamp-2">{item.product.name}</h3>
                            <p className="text-[10px] sm:text-xs text-[#6f5a48] mt-0.5 sm:mt-1">{(item as any).selectedWeight || item.product.weight || '500g'} pack</p>
                          </div>
                          <button
                            onClick={() => removeItem(item._id)}
                            className="w-6 h-6 sm:w-8 sm:h-8 rounded-full hover:bg-red-50 text-[#9a8c7f] hover:text-red-500 flex items-center justify-center shrink-0"
                            aria-label="Remove item"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                        <div className="flex flex-row items-center justify-between gap-2 mt-auto pt-2 sm:pt-3">
                          <div>
                            <div className="flex items-center gap-1 sm:gap-2">
                              <p className="font-black text-[#8B4513] text-sm sm:text-lg">{formatINR(itemPrice)}</p>
                              {hasDiscount && (
                                <p className="text-[9px] sm:text-xs text-[#9a8c7f] line-through">{formatINR(itemOriginalPrice)}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center bg-[#FFFDF7] border border-[#8B4513]/10 rounded-full px-1 py-0.5 sm:px-1.5 sm:py-1 w-fit">
                            <button
                              onClick={() => updateQuantity(item._id, item.quantity - 1)}
                              className="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center hover:bg-[#f8f0df]"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-6 sm:w-8 text-center font-black text-xs sm:text-sm">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item._id, item.quantity + 1)}
                              className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white shadow-sm flex items-center justify-center hover:shadow-md"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1 mt-1 sm:mt-2 pt-1.5 sm:pt-2 border-t border-[#8B4513]/10">
                          <button
                            onClick={() => removeItem(item._id)}
                            className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold text-[#9a8c7f] hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={11} /> Remove
                          </button>
                          <button className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold text-[#9a8c7f] hover:text-[#8B4513] transition-colors">
                            <Heart size={11} /> Move to Wishlist
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              <div className="bg-gradient-to-r from-[#8B4513] to-[#6f3610] text-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 flex items-start gap-2 sm:gap-3 shadow-sm">
                <Truck size={18} className="text-[#D4A017] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-black text-xs sm:text-base">Free Shipping on orders above ₹999</h3>
                  <p className="text-[10px] sm:text-sm text-white/75 mt-0.5 sm:mt-1">
                    {subtotal >= 999
                      ? 'Congratulations! Your order qualifies for free shipping.'
                      : `Add ${formatINR(999 - subtotal)} more to get free shipping.`}
                  </p>
                </div>
              </div>
            </div>

            <aside className="lg:sticky lg:top-32 space-y-3 sm:space-y-4">
              <div className="bg-white rounded-2xl sm:rounded-[32px] border border-[#8B4513]/10 p-3 sm:p-6 shadow-sm">
                <div className="space-y-2 sm:space-y-3">
                  <label className="flex items-center justify-between py-1.5 sm:py-2 cursor-pointer group">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#f8f0df] flex items-center justify-center group-hover:bg-[#f0e6d0] transition-colors">
                        <Gift size={14} className="text-[#8B4513]" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#24160c]">Gift Packaging</p>
                        <p className="text-[9px] sm:text-xs text-[#6f5a48]">₹29 - Premium gift wrap</p>
                      </div>
                    </div>
                    <div
                      onClick={() => setGiftPackage(!giftPackage)}
                      className={cn(
                        'w-9 sm:w-11 h-5 sm:h-6 rounded-full transition-colors relative cursor-pointer',
                        giftPackage ? 'bg-[#8B4513]' : 'bg-[#e0d8cc]'
                      )}
                    >
                      <div className={cn(
                        'w-4 sm:w-5 h-4 sm:h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm',
                        giftPackage ? 'translate-x-[18px] sm:translate-x-[22px]' : 'translate-x-0.5'
                      )} />
                    </div>
                  </label>

                  <label className="flex items-center justify-between py-1.5 sm:py-2 cursor-pointer group">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#f8f0df] flex items-center justify-center group-hover:bg-[#f0e6d0] transition-colors">
                        <FileText size={14} className="text-[#8B4513]" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#24160c]">GST Invoice</p>
                        <p className="text-[9px] sm:text-xs text-[#6f5a48]">For business purchases</p>
                      </div>
                    </div>
                    <div
                      onClick={() => setGstInvoice(!gstInvoice)}
                      className={cn(
                        'w-9 sm:w-11 h-5 sm:h-6 rounded-full transition-colors relative cursor-pointer',
                        gstInvoice ? 'bg-[#8B4513]' : 'bg-[#e0d8cc]'
                      )}
                    >
                      <div className={cn(
                        'w-4 sm:w-5 h-4 sm:h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm',
                        gstInvoice ? 'translate-x-[18px] sm:translate-x-[22px]' : 'translate-x-0.5'
                      )} />
                    </div>
                  </label>
                </div>

                <div className="h-px bg-[#8B4513]/10 my-3 sm:my-4" />

                <h2 className="text-sm sm:text-lg font-black text-[#24160c] mb-3 sm:mb-4">Price Details</h2>
                <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#6f5a48]">Total MRP</span>
                    <span className="font-bold text-[#24160c]">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6f5a48]">Discount</span>
                    <span className="font-bold text-[#4CAF50]">-{formatINR(savings - discount)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#6f5a48]">Coupon Discount</span>
                      <span className="font-bold text-[#4CAF50]">-{formatINR(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#6f5a48]">Shipping</span>
                    <span className={cn('font-bold', shipping === 0 ? 'text-[#4CAF50]' : 'text-[#24160c]')}>
                      {shipping === 0 ? 'Free' : formatINR(shipping)}
                    </span>
                  </div>
                  {giftFee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#6f5a48]">Gift Packaging</span>
                      <span className="font-bold text-[#24160c]">{formatINR(giftFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#6f5a48]">GST (5%)</span>
                    <span className="font-bold text-[#24160c]">{formatINR(tax)}</span>
                  </div>
                  <div className="h-px bg-[#8B4513]/10 my-2 sm:my-3" />
                  <div className="flex justify-between items-end">
                    <span className="font-black text-sm sm:text-lg text-[#24160c]">Total</span>
                    <span className="font-black text-lg sm:text-3xl text-[#8B4513]">{formatINR(total)}</span>
                  </div>
                  {savings > 0 && (
                    <p className="text-[10px] sm:text-xs font-bold text-[#4CAF50]">You save {formatINR(savings)} on this order!</p>
                  )}
                </div>

                <button
                  onClick={handlePlaceOrder}
                  className="mt-3 sm:mt-5 w-full bg-[#8B4513] text-white rounded-full py-3 sm:py-4 font-black flex items-center justify-center gap-2 shadow-lg hover:bg-[#6f3610] transition-all hover:shadow-xl active:scale-[0.98] text-sm sm:text-base"
                >
                  Place Order <ArrowRight size={16} />
                </button>

                <div className="flex items-center justify-center gap-1.5 mt-2 sm:mt-3 text-[8px] sm:text-[10px] text-[#9a8c7f]">
                  <ShieldCheck size={10} />
                  Secure checkout • 100% safe & secure
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

