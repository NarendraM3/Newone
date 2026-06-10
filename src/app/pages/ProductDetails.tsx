import { useMemo, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, CheckCircle2, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { cn, normalizeProduct } from '../lib/utils';
import { getCategoryFallback } from '../data/categoryImages';
import { products } from '../data/mock';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../contexts/CartContext';
import { recentlyViewedService } from '../services/recentlyViewedService';

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

export function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const product = normalizeProduct(products.find((item) => item.id === id) || products[0]);
  const [activeImage, setActiveImage] = useState(product.image);
  const [mainImgError, setMainImgError] = useState(false);
  const [thumbErrors, setThumbErrors] = useState<Set<string>>(new Set());
  const mainImgRef = useRef<HTMLImageElement>(null);
  const [selectedWeight, setSelectedWeight] = useState(product.weight || '500g');
  const [quantity, setQuantity] = useState(1);
  const [isWishlist, setIsWishlist] = useState(() => {
    const saved = localStorage.getItem('user_wishlist');
    const wishlist = saved ? JSON.parse(saved) : [];
    return wishlist.some((p: any) => (p.id || p._id) === product.id);
  });

  const related = useMemo(() => products.filter((item) => item.categoryId === product.categoryId && item.id !== product.id).slice(0, 4), [product]);
  const boughtTogether = useMemo(() => products.filter((item) => item.id !== product.id).slice(0, 3), [product]);

  const toggleWishlist = () => {
    const saved = localStorage.getItem('user_wishlist');
    let wishlist = saved ? JSON.parse(saved) : [];
    wishlist = isWishlist ? wishlist.filter((p: any) => (p.id || p._id) !== product.id) : [...wishlist, product];
    localStorage.setItem('user_wishlist', JSON.stringify(wishlist));
    setIsWishlist(!isWishlist);
    window.dispatchEvent(new Event('wishlist-updated'));
    toast.success(isWishlist ? 'Removed from wishlist' : 'Added to wishlist');
  };

  const addProductToCart = async () => {
    console.log('[Cart Debug] ProductDetails addProductToCart:', { id: product.id, quantity, selectedWeight });
    try {
      await addToCart(product.id, { ...product, weight: selectedWeight }, quantity);
      recentlyViewedService.add(product);
      toast.success(`${quantity} item${quantity > 1 ? 's' : ''} added to cart`);
      console.log('[Cart Debug] ProductDetails addProductToCart successful');
    } catch (err: any) {
      console.error('[Cart Debug] ProductDetails addProductToCart failed:', err);
      if (err?.message === 'LOGIN_REQUIRED') {
        toast.error('Please login to add items to cart');
        navigate('/login');
      } else {
        toast.error('Failed to add to cart. Please try again.');
      }
    }
  };

  const totalBoughtTogether = boughtTogether.reduce((sum, item) => sum + item.price, product.price);

  return (
    <div className="bg-[#FFFDF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B4513] mb-5">
          <ArrowLeft size={16} /> Back
        </button>

        <section className="grid lg:grid-cols-2 gap-8 lg:gap-10">
          <div className="grid sm:grid-cols-[72px_1fr] gap-3">
            <div className="flex sm:flex-col gap-2 order-2 sm:order-1 overflow-x-auto sm:overflow-visible">
              {(product.images || [product.image]).map((image) => (
                <button
                  key={image}
                  onClick={() => { setActiveImage(image); setMainImgError(false); }}
                  className={cn('w-16 h-16 shrink-0 rounded-xl overflow-hidden border-2 bg-white', activeImage === image ? 'border-[#D4A017]' : 'border-transparent')}
                >
                  <img
                    src={thumbErrors.has(image) ? getCategoryFallback(product.categoryId) : image}
                    alt={product.name}
                    loading="lazy"
                    onError={() => setThumbErrors(prev => new Set(prev).add(image))}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
            <div className="group order-1 sm:order-2 aspect-square rounded-2xl bg-white border border-[#8B4513]/8 overflow-hidden shadow-sm">
              <img
                ref={mainImgRef}
                src={mainImgError ? getCategoryFallback(product.categoryId) : activeImage}
                alt={product.name}
                onError={() => setMainImgError(true)}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </div>
          </div>

          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#D4A017]">{product.category}</p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24160c] mt-1 leading-tight">{product.name}</h1>
              </div>
              <button onClick={toggleWishlist} className="w-9 h-9 rounded-full bg-white border border-[#8B4513]/8 flex items-center justify-center text-[#8B4513] shadow-sm shrink-0" aria-label="Wishlist">
                <Heart size={17} className={isWishlist ? 'fill-red-500 text-red-500' : ''} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mt-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D4A017]/12 text-[#8B4513] px-2.5 py-1 text-xs font-black">
                <Star size={12} className="fill-[#D4A017] text-[#D4A017]" /> {product.rating}
              </span>
              <span className="text-xs text-[#6f5a48]">{product.reviews} verified reviews</span>
              <span className="rounded-full bg-[#4CAF50]/10 text-[#2e7d32] px-2.5 py-1 text-xs font-black">{product.discount} OFF</span>
            </div>

            <div className="flex items-end gap-2.5 mt-4">
              <span className="text-2xl font-extrabold text-[#8B4513]">{formatINR(product.price)}</span>
              <span className="text-sm text-[#9a8c7f] line-through mb-0.5">{formatINR(product.originalPrice)}</span>
            </div>
            <p className="text-xs text-[#6f5a48] mt-0.5">Inclusive of all taxes. Freshly packed in India.</p>

            <p className="text-[#5c3a22] text-sm leading-6 mt-4">{product.description}</p>

            <div className="mt-5">
              <h3 className="font-bold text-xs mb-2">Select Weight</h3>
              <div className="grid grid-cols-4 gap-2">
                {(product.weights || ['250g', '500g', '1kg', '2kg']).map((weight) => (
                  <button
                    key={weight}
                    onClick={() => setSelectedWeight(weight)}
                    className={cn('rounded-xl border px-3 py-2 text-xs font-bold transition-colors', selectedWeight === weight ? 'bg-[#8B4513] border-[#8B4513] text-white' : 'bg-white border-[#8B4513]/12 text-[#5c3a22]')}
                  >
                    {weight}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <div className="flex items-center justify-between sm:justify-start bg-white border border-[#8B4513]/8 rounded-full px-1.5 py-1.5 sm:w-32">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 rounded-full flex items-center justify-center"><Minus size={14} /></button>
                <span className="font-bold text-sm">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 rounded-full bg-[#f8f0df] flex items-center justify-center"><Plus size={14} /></button>
              </div>
              <button onClick={addProductToCart} className="flex-1 bg-[#8B4513] text-white rounded-full py-3 px-5 font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:bg-[#6f3610] transition-colors">
                <ShoppingBag size={17} /> Add To Cart
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-2 mt-5">
              {[[Truck, 'Estimated delivery 3-5 days'], [ShieldCheck, 'Secure checkout'], [CheckCircle2, 'Food-grade packaging'], [Star, 'Premium graded quality']].map(([Icon, text]: any) => (
                <div key={text} className="flex items-center gap-2 bg-white rounded-xl border border-[#8B4513]/8 p-3">
                  <Icon size={16} className="text-[#4CAF50] shrink-0" />
                  <span className="text-xs font-semibold text-[#5c3a22]">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid lg:grid-cols-3 gap-4 py-10">
          {[
            ['Nutritional Information', product.nutrition],
            ['Benefits', product.benefits],
            ['Storage Instructions', [product.storage]],
          ].map(([title, list]: any) => (
            <div key={title} className="bg-white rounded-2xl border border-[#8B4513]/8 p-5 shadow-sm">
              <h2 className="text-base font-extrabold mb-3">{title}</h2>
              <div className="space-y-2">
                {list.map((item: string) => (
                  <div key={item} className="flex items-start gap-2 text-xs text-[#5c3a22]">
                    <CheckCircle2 size={14} className="text-[#4CAF50] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="bg-white rounded-2xl border border-[#8B4513]/8 p-5 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#D4A017]">Frequently bought together</p>
              <h2 className="text-xl font-extrabold mt-1">Build a healthy snack box</h2>
            </div>
            <div className="text-left lg:text-right">
              <p className="text-xs text-[#6f5a48]">Bundle total</p>
              <p className="text-xl font-extrabold text-[#8B4513]">{formatINR(totalBoughtTogether)}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mt-5">
            {[product, ...boughtTogether].map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>

        <section className="py-10">
          <h2 className="text-xl font-extrabold mb-4">Customer Reviews</h2>
          <div className="grid md:grid-cols-3 gap-3">
            {['Fresh and crunchy', 'Premium packaging', 'Worth the price'].map((title, index) => (
              <div key={title} className="bg-white rounded-2xl border border-[#8B4513]/8 p-4 shadow-sm">
                <div className="flex gap-1 mb-2">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={12} className="fill-[#D4A017] text-[#D4A017]" />)}</div>
                <h3 className="font-bold text-sm">{title}</h3>
                <p className="text-xs text-[#6f5a48] mt-1.5">Verified buyer review for freshness, flavour, and delivery experience.</p>
                <p className="text-[10px] font-bold text-[#8B4513] mt-3">Verified Buyer {index + 1}</p>
              </div>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <section className="pb-8">
            <h2 className="text-xl font-extrabold mb-4">Related Products</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {related.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
