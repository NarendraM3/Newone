import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, CheckCircle2, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { cn, normalizeProduct, getWeightSpecificPrice, getWeightSpecificOriginalPrice, getWeightOptions } from '../lib/utils';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../contexts/CartContext';
import { reviewService } from '../services/reviewService';
import { recentlyViewedService } from '../services/recentlyViewedService';
import { useProduct, useCatalog } from '../hooks/useCatalog';

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

export function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { product: rawProduct, loading } = useProduct(id);
  const { products: allProducts } = useCatalog();
  const product = normalizeProduct(rawProduct);
  const [activeImage, setActiveImage] = useState('');
  const [mainImgError, setMainImgError] = useState(false);
  const [thumbErrors, setThumbErrors] = useState<Set<string>>(new Set());
  const mainImgRef = useRef<HTMLImageElement>(null);
  const [selectedWeight, setSelectedWeight] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isWishlist, setIsWishlist] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveImage(product.image || '');
      const weightOptions = getWeightOptions(product);
      const firstWeight = weightOptions.length > 0
        ? (typeof weightOptions[0] === 'string' ? weightOptions[0] : weightOptions[0].weight || '')
        : '';
      if (firstWeight) setSelectedWeight(firstWeight);
      try {
        const saved = localStorage.getItem('user_wishlist');
        const wishlist = saved ? JSON.parse(saved) : [];
        setIsWishlist(Array.isArray(wishlist) && wishlist.some((p: any) => (p.id || p._id) === product.id));
      } catch {
        setIsWishlist(false);
      }
    }
  }, [product]);

  const related = useMemo(
    () => allProducts.filter((item) => item.categoryId === product?.categoryId && item.id !== product?.id).slice(0, 4),
    [allProducts, product]
  );
  const boughtTogether = useMemo(
    () => allProducts.filter((item) => item.id !== product?.id).slice(0, 3),
    [allProducts, product]
  );

  useEffect(() => {
    if (product?.id) {
      setReviewsLoading(true);
      reviewService.getProductReviews(product.id, 1, 10)
        .then(res => setReviews(res.data.reviews || []))
        .catch(() => setReviews([]))
        .finally(() => setReviewsLoading(false));
    }
  }, [product?.id]);

  const toggleWishlist = () => {
    let wishlist: any[] = [];
    try {
      const saved = localStorage.getItem('user_wishlist');
      wishlist = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(wishlist)) wishlist = [];
    } catch {
      wishlist = [];
    }
    wishlist = isWishlist ? wishlist.filter((p: any) => (p.id || p._id) !== product.id) : [...wishlist, product];
    localStorage.setItem('user_wishlist', JSON.stringify(wishlist));
    setIsWishlist(!isWishlist);
    window.dispatchEvent(new Event('wishlist-updated'));
    toast.success(isWishlist ? 'Removed from wishlist' : 'Added to wishlist');
  };

  const addProductToCart = async () => {
    if (!selectedWeight) {
      toast.error('Please select a weight.');
      return;
    }
    try {
      await addToCart(product.id, { ...product, weight: selectedWeight, selectedWeight }, quantity);
      recentlyViewedService.add(product);
      toast.success(`${quantity} item${quantity > 1 ? 's' : ''} added to cart`);
    } catch (err: any) {
      if (err?.message === 'LOGIN_REQUIRED') {
        toast.error('Please login to add items to cart');
        navigate('/login');
      } else {
        toast.error('Failed to add to cart. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-black text-[#24160c]">Product not found</h2>
          <button onClick={() => navigate('/home')} className="mt-4 text-[#8B4513] font-bold">Go to Home</button>
        </div>
      </div>
    );
  }

  const totalBoughtTogether = boughtTogether.reduce((sum, item) => sum + getWeightSpecificPrice(item, selectedWeight), getWeightSpecificPrice(product, selectedWeight) || product.price);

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
                  hidden={thumbErrors.has(image)}
                  className={cn('w-16 h-16 shrink-0 rounded-xl overflow-hidden border-2 bg-white', activeImage === image ? 'border-[#D4A017]' : 'border-transparent')}
                >
                  <img
                    src={image}
                    alt={product.name}
                    loading="lazy"
                    onError={() => setThumbErrors(prev => new Set(prev).add(image))}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
            <div className="group order-1 sm:order-2 aspect-square rounded-2xl bg-white border border-[#8B4513]/8 overflow-hidden shadow-sm">
              {!mainImgError && activeImage && (
                <img
                  ref={mainImgRef}
                  src={activeImage}
                  alt={product.name}
                  onError={() => setMainImgError(true)}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              )}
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
                <Star size={12} className="fill-[#D4A017] text-[#D4A017]" /> {product.rating || '0'}
              </span>
              {product.rating ? null : (
                <span className="text-xs text-[#6f5a48]">No Reviews Yet</span>
              )}
              {(() => {
                const curPrice = getWeightSpecificPrice(product, selectedWeight) || product.price;
                const origPrice = getWeightSpecificOriginalPrice(product, selectedWeight) || product.originalPrice;
                const hasDiscount = origPrice > curPrice;
                const discountPct = hasDiscount ? `${Math.round(((origPrice - curPrice) / origPrice) * 100)}%` : null;
                return discountPct ? (
                  <span className="rounded-full bg-[#4CAF50]/10 text-[#2e7d32] px-2.5 py-1 text-xs font-black">{discountPct} OFF</span>
                ) : null;
              })()}
            </div>

            <div className="flex items-end gap-2.5 mt-4">
              <span className="text-2xl font-extrabold text-[#8B4513]">{formatINR(getWeightSpecificPrice(product, selectedWeight) || product.price)}</span>
              {(() => {
                const origPrice = getWeightSpecificOriginalPrice(product, selectedWeight) || product.originalPrice;
                const curPrice = getWeightSpecificPrice(product, selectedWeight) || product.price;
                return origPrice > curPrice ? (
                  <span className="text-sm text-[#9a8c7f] line-through mb-0.5">{formatINR(origPrice)}</span>
                ) : null;
              })()}
            </div>
            <p className="text-xs text-[#6f5a48] mt-0.5">Inclusive of all taxes. Freshly packed in India.</p>

            <p className="text-[#5c3a22] text-sm leading-6 mt-4">{product.description}</p>

            <div className="mt-5">
              <h3 className="font-bold text-xs mb-2">Select Weight</h3>
              <div className="flex flex-wrap gap-2">
                {getWeightOptions(product).map((option: any) => {
                  const weight = typeof option === 'string' ? option : option.weight || '';
                  return (
                    <button
                      key={weight}
                      onClick={() => setSelectedWeight(weight)}
                      className={cn('rounded-xl border px-4 py-2 text-xs font-bold transition-colors', selectedWeight === weight ? 'bg-[#8B4513] border-[#8B4513] text-white' : 'bg-white border-[#8B4513]/12 text-[#5c3a22] hover:border-[#D4A017]')}
                    >
                      {weight}
                    </button>
                  );
                })}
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
            ['Nutritional Information', product.nutrition || []],
            ['Benefits', product.benefits || []],
            ['Storage Instructions', product.storage ? [product.storage] : []],
          ].filter(([, list]) => Array.isArray(list) && list.length > 0).map(([title, list]: any) => (
            <div key={title as string} className="bg-white rounded-2xl border border-[#8B4513]/8 p-5 shadow-sm">
              <h2 className="text-base font-extrabold mb-3">{title as string}</h2>
              <div className="space-y-2">
                {(list as string[]).map((item: string) => (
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 mt-3 sm:mt-5">
            {[product, ...boughtTogether].map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>

        <section className="py-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold">Customer Reviews</h2>
          </div>
          {reviewsLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-3 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : reviews.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-3">
              {reviews.map((review: any) => (
                <div key={review._id || review.id} className="bg-white rounded-2xl border border-[#8B4513]/8 p-4 shadow-sm">
                  <div className="flex gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={12} className={star <= review.rating ? 'fill-[#D4A017] text-[#D4A017]' : 'text-[#e0d5c8]'} />
                    ))}
                  </div>
                  {review.title && <h3 className="font-bold text-sm">{review.title}</h3>}
                  {review.comment && <p className="text-xs text-[#6f5a48] mt-1.5">{review.comment}</p>}
                  <p className="text-[10px] font-bold text-[#8B4513] mt-3">{review.user?.name || 'Verified Buyer'}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#8B4513]/8 p-6 text-center shadow-sm">
              <Star size={24} className="mx-auto text-[#D4A017] mb-2" />
              <p className="text-sm font-bold text-[#24160c]">No reviews yet</p>
              <p className="text-xs text-[#6f5a48] mt-1">Be the first to review this product.</p>
            </div>
          )}
        </section>

        {related.length > 0 && (
          <section className="pb-8">
            <h2 className="text-xl font-extrabold mb-4">Related Products</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
              {related.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
