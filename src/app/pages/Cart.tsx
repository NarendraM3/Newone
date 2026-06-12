import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowRight, Minus, Plus, ShoppingCart, Trash2, Truck, Tag,
  MapPin, ChevronDown, ChevronUp, Gift, FileText, ShieldCheck,
  Heart, Percent, Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getProductImage } from '../lib/utils';
import { getCategoryFallback } from '../data/categoryImages';
import { useCart } from '../contexts/CartContext';
import { AddressModal } from '../components/AddressModal';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

const offers = [
  { code: 'NUTRI10', desc: '10% off on all dry fruits', min: 'No minimum' },
  { code: 'FIRST50', desc: '₹50 off on your first order', min: 'Min order ₹499' },
  { code: 'FREESHIP', desc: 'Free shipping on orders above ₹999', min: 'Auto-applied' },
];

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

function CartItemImage({ product }: { product: any }) {
  const [imgError, setImgError] = useState(false);
  const src = imgError ? getCategoryFallback(product.categoryId) : getProductImage(product);
  return (
    <div className="w-28 h-28 sm:w-28 sm:h-28 rounded-2xl bg-[#f8f0df] overflow-hidden shrink-0">
      <img src={src} alt={product.name} loading="lazy" onError={() => setImgError(true)} className="w-full h-full object-cover" />
    </div>
  );
}

export function Cart() {
  const navigate = useNavigate();
  const { items, itemCount, loading, updateQuantity, removeItem, subtotal } = useCart();
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [giftPackage, setGiftPackage] = useState(false);
  const [gstInvoice, setGstInvoice] = useState(false);
  const [offersOpen, setOffersOpen] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);

  const shipping = items.length > 0 ? (subtotal >= 999 ? 0 : 79) : 0;
  const discount = appliedCoupon === 'NUTRI10' ? Math.round(subtotal * 0.1) : appliedCoupon === 'FIRST50' ? 50 : 0;
  const giftFee = giftPackage ? 29 : 0;
  const tax = Math.round((subtotal - discount + giftFee) * 0.05);
  const total = subtotal - discount + shipping + tax + giftFee;
  const savings = items.reduce((s, i) => s + ((i.product?.originalPrice || i.product?.price || 0) - (i.product?.price || 0)) * i.quantity, 0) + discount;

  const handleApplyCoupon = useCallback(() => {
    const code = coupon.trim().toUpperCase();
    if (offers.find(o => o.code === code)) {
      setAppliedCoupon(code);
      toast.success(`Coupon "${code}" applied!`);
    } else {
      toast.error('Invalid coupon code');
    }
    setCoupon('');
  }, [coupon]);

  const handlePlaceOrder = useCallback(() => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address');
      setAddressModalOpen(true);
      return;
    }
    navigate('/checkout', { state: { selectedAddress } });
  }, [selectedAddress, navigate]);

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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <p className="text-xs sm:text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">
              <ShieldCheck size={14} className="inline mr-1.5 -mt-0.5" />
              Shopping cart
            </p>
            <h1 className="text-2xl sm:text-4xl font-black text-[#24160c]">Your NutriDry Basket</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-[#4CAF50]/10 text-[#2e7d32] rounded-full px-4 py-2 text-xs sm:text-sm font-black">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
            {savings > 0 && (
              <span className="bg-[#D4A017]/10 text-[#b8860b] rounded-full px-4 py-2 text-xs sm:text-sm font-black hidden sm:inline-flex items-center gap-1">
                <Percent size={14} /> Save {formatINR(savings)}
              </span>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-[32px] border border-[#8B4513]/10 p-10 text-center shadow-sm">
            <div className="w-24 h-24 rounded-full bg-[#f8f0df] mx-auto flex items-center justify-center text-[#8B4513] mb-5">
              <ShoppingCart size={40} />
            </div>
            <h2 className="text-2xl font-black text-[#24160c]">Your cart is empty</h2>
            <p className="text-[#6f5a48] mt-2">Add almonds, cashews, raisins, or gift boxes to begin.</p>
            <button onClick={() => navigate('/home')}
              className="mt-6 bg-[#8B4513] text-white rounded-full px-8 py-4 font-black shadow-lg hover:bg-[#6f3610] transition-colors">
              Shop Now
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_400px] gap-6 items-start">
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-[#8B4513]/10 p-4 sm:p-5 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f8f0df] flex items-center justify-center shrink-0">
                    <MapPin size={20} className="text-[#8B4513]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-black text-sm text-[#24160c]">Delivery Address</h3>
                      <button onClick={() => setAddressModalOpen(true)}
                        className="text-xs font-black text-[#8B4513] hover:underline shrink-0">
                        {selectedAddress ? 'Change' : 'Add'}
                      </button>
                    </div>
                    {selectedAddress ? (
                      <div className="mt-1.5">
                        <p className="text-sm font-bold text-[#24160c]">{selectedAddress.fullName}</p>
                        <p className="text-xs text-[#6f5a48] mt-0.5">
                          {selectedAddress.addressLine1}
                          {selectedAddress.addressLine2 ? `, ${selectedAddress.addressLine2}` : ''}
                          , {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                        </p>
                        <p className="text-xs text-[#9a8c7f] mt-0.5">Phone: {selectedAddress.phone}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#9a8c7f] mt-1">Select a delivery address to proceed</p>
                    )}
                  </div>
                </div>
              </motion.div>

              <div className="bg-white rounded-3xl border border-[#8B4513]/10 shadow-sm overflow-hidden">
                <button
                  onClick={() => setOffersOpen(!offersOpen)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-[#FFFDF7] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#D4A017]/10 flex items-center justify-center">
                      <Tag size={20} className="text-[#D4A017]" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-black text-sm text-[#24160c]">Available Offers</h3>
                      <p className="text-xs text-[#6f5a48]">
                        {appliedCoupon ? `Coupon "${appliedCoupon}" applied` : 'Apply coupons to save more'}
                      </p>
                    </div>
                  </div>
                  {offersOpen ? <ChevronUp size={18} className="text-[#6f5a48]" /> : <ChevronDown size={18} className="text-[#6f5a48]" />}
                </button>

                <AnimatePresence>
                  {offersOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-5 pb-4 sm:pb-5 space-y-2.5 border-t border-[#8B4513]/10 pt-4">
                        {offers.map((offer) => {
                          const isApplied = appliedCoupon === offer.code;
                          return (
                            <div key={offer.code}
                              className={cn(
                                'flex items-center justify-between rounded-2xl border p-3.5 transition-all',
                                isApplied
                                  ? 'border-[#4CAF50] bg-[#4CAF50]/5'
                                  : 'border-[#8B4513]/10 bg-[#FFFDF7]'
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <div className={cn(
                                  'w-8 h-8 rounded-lg flex items-center justify-center',
                                  isApplied ? 'bg-[#4CAF50]/10' : 'bg-[#8B4513]/10'
                                )}>
                                  <Sparkles size={16} className={isApplied ? 'text-[#4CAF50]' : 'text-[#8B4513]'} />
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-[#24160c]">{offer.code}</p>
                                  <p className="text-xs text-[#6f5a48]">{offer.desc}</p>
                                  <p className="text-[10px] text-[#9a8c7f] mt-0.5">{offer.min}</p>
                                </div>
                              </div>
                              {isApplied ? (
                                <span className="text-xs font-black text-[#4CAF50]">Applied</span>
                              ) : (
                                <button onClick={() => { setAppliedCoupon(offer.code); toast.success(`Coupon "${offer.code}" applied!`); }}
                                  className="text-xs font-black text-[#8B4513] hover:underline shrink-0">
                                  Apply
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence>
                {items.map((item) => {
                  const hasDiscount = item.product?.originalPrice > item.product?.price;
                  const discountPct = hasDiscount
                    ? Math.round(((item.product.originalPrice - item.product.price) / item.product.originalPrice) * 100)
                    : 0;
                  return (
                    <motion.div
                      key={item._id}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="bg-white rounded-3xl border border-[#8B4513]/10 p-3 sm:p-5 shadow-sm flex gap-3 sm:gap-4"
                    >
                      <div className="relative">
                        <CartItemImage product={item.product} />
                        {discountPct > 0 && (
                          <span className="absolute -top-1.5 -left-1.5 bg-[#4CAF50] text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm">
                            {discountPct}% OFF
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-black text-[#24160c] text-sm sm:text-base leading-tight line-clamp-2">{item.product.name}</h3>
                            <p className="text-[11px] sm:text-xs text-[#6f5a48] mt-1">{item.product.weight || '500g'} pack</p>
                          </div>
                          <button
                            onClick={() => removeItem(item._id)}
                            className="w-8 h-8 rounded-full hover:bg-red-50 text-[#9a8c7f] hover:text-red-500 flex items-center justify-center shrink-0"
                            aria-label="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-auto pt-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-black text-[#8B4513] text-base sm:text-lg">{formatINR(item.product.price || 0)}</p>
                              {hasDiscount && (
                                <p className="text-xs text-[#9a8c7f] line-through">{formatINR(item.product.originalPrice)}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center bg-[#FFFDF7] border border-[#8B4513]/10 rounded-full px-1.5 py-1 w-fit">
                            <button
                              onClick={() => updateQuantity(item._id, item.quantity - 1)}
                              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#f8f0df]"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center font-black text-sm">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item._id, item.quantity + 1)}
                              className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center hover:shadow-md"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 pt-2 border-t border-[#8B4513]/10">
                          <button
                            onClick={() => removeItem(item._id)}
                            className="flex items-center gap-1.5 text-xs font-bold text-[#9a8c7f] hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={13} /> Remove
                          </button>
                          <button className="flex items-center gap-1.5 text-xs font-bold text-[#9a8c7f] hover:text-[#8B4513] transition-colors">
                            <Heart size={13} /> Move to Wishlist
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              <div className="bg-gradient-to-r from-[#8B4513] to-[#6f3610] text-white rounded-3xl p-5 flex items-start gap-3 shadow-sm">
                <Truck size={22} className="text-[#D4A017] shrink-0 mt-1" />
                <div>
                  <h3 className="font-black">Free Shipping on orders above ₹999</h3>
                  <p className="text-sm text-white/75 mt-1">
                    {subtotal >= 999
                      ? 'Congratulations! Your order qualifies for free shipping.'
                      : `Add ${formatINR(999 - subtotal)} more to get free shipping.`}
                  </p>
                </div>
              </div>
            </div>

            <aside className="lg:sticky lg:top-32 space-y-4">
              <div className="bg-white rounded-[32px] border border-[#8B4513]/10 p-5 sm:p-6 shadow-sm">
                <h2 className="text-lg font-black text-[#24160c] mb-4">Coupons</h2>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B4513]" />
                    <input
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                      placeholder="Enter coupon code"
                      className="w-full rounded-full border border-[#8B4513]/15 bg-[#FFFDF7] py-3 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40"
                    />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    className="rounded-full bg-[#8B4513] text-white px-6 font-black text-sm hover:bg-[#6f3610] transition-colors"
                  >
                    Apply
                  </button>
                </div>

                <div className="mt-5 space-y-3">
                  <label className="flex items-center justify-between py-2 cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#f8f0df] flex items-center justify-center group-hover:bg-[#f0e6d0] transition-colors">
                        <Gift size={17} className="text-[#8B4513]" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#24160c]">Gift Packaging</p>
                        <p className="text-xs text-[#6f5a48]">₹29 - Premium gift wrap</p>
                      </div>
                    </div>
                    <div
                      onClick={() => setGiftPackage(!giftPackage)}
                      className={cn(
                        'w-11 h-6 rounded-full transition-colors relative cursor-pointer',
                        giftPackage ? 'bg-[#8B4513]' : 'bg-[#e0d8cc]'
                      )}
                    >
                      <div className={cn(
                        'w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm',
                        giftPackage ? 'translate-x-[22px]' : 'translate-x-0.5'
                      )} />
                    </div>
                  </label>

                  <label className="flex items-center justify-between py-2 cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#f8f0df] flex items-center justify-center group-hover:bg-[#f0e6d0] transition-colors">
                        <FileText size={17} className="text-[#8B4513]" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#24160c]">GST Invoice</p>
                        <p className="text-xs text-[#6f5a48]">For business purchases</p>
                      </div>
                    </div>
                    <div
                      onClick={() => setGstInvoice(!gstInvoice)}
                      className={cn(
                        'w-11 h-6 rounded-full transition-colors relative cursor-pointer',
                        gstInvoice ? 'bg-[#8B4513]' : 'bg-[#e0d8cc]'
                      )}
                    >
                      <div className={cn(
                        'w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm',
                        gstInvoice ? 'translate-x-[22px]' : 'translate-x-0.5'
                      )} />
                    </div>
                  </label>
                </div>

                <div className="h-px bg-[#8B4513]/10 my-4" />

                <h2 className="text-lg font-black text-[#24160c] mb-4">Price Details</h2>
                <div className="space-y-3 text-sm">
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
                  <div className="h-px bg-[#8B4513]/10 my-3" />
                  <div className="flex justify-between items-end">
                    <span className="font-black text-lg text-[#24160c]">Total</span>
                    <span className="font-black text-2xl sm:text-3xl text-[#8B4513]">{formatINR(total)}</span>
                  </div>
                  {savings > 0 && (
                    <p className="text-xs font-bold text-[#4CAF50]">You save {formatINR(savings)} on this order!</p>
                  )}
                </div>

                <button
                  onClick={handlePlaceOrder}
                  className="mt-5 w-full bg-[#8B4513] text-white rounded-full py-4 font-black flex items-center justify-center gap-2 shadow-lg hover:bg-[#6f3610] transition-all hover:shadow-xl active:scale-[0.98]"
                >
                  Place Order <ArrowRight size={18} />
                </button>

                <div className="flex items-center justify-center gap-1.5 mt-3 text-[10px] text-[#9a8c7f]">
                  <ShieldCheck size={12} />
                  Secure checkout • 100% safe & secure
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      <AddressModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        onSelect={(addr) => {
          setSelectedAddress(addr);
          setAddressModalOpen(false);
          toast.success(`Delivering to ${addr.fullName}`);
        }}
        selectedId={selectedAddress?._id || null}
      />
    </div>
  );
}

