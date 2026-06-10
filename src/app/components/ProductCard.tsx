import { Heart, Plus, Star, Eye } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { normalizeProduct, getProductImage } from '../lib/utils';
import { getCategoryFallback } from '../data/categoryImages';
import { useCart } from '../contexts/CartContext';

interface ProductCardProps {
  product: any;
  layout?: 'grid' | 'list';
}

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

export function ProductCard({ product: raw, layout = 'grid' }: ProductCardProps) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const product = normalizeProduct(raw);
  const [isWishlist, setIsWishlist] = useState(false);
  const [imgError, setImgError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const displaySrc = imgError ? getCategoryFallback(product.categoryId) : getProductImage(product);

  const handleImgError = useCallback(() => {
    if (imgError) return;
    setImgError(true);
  }, [imgError]);

  useEffect(() => {
    const saved = localStorage.getItem('user_wishlist');
    const wishlist = saved ? JSON.parse(saved) : [];
    setIsWishlist(wishlist.some((p: any) => (p.id || p._id) === (product.id || product._id)));
  }, [product.id, product._id]);

  const handleAddToCart = async (event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      await addToCart(product.id, { ...product }, 1);
      toast.success(`${product.name} added to cart`);
    } catch (err: any) {
      if (err?.message === 'LOGIN_REQUIRED') {
        toast.error('Please login to add items to cart');
        navigate('/login');
      } else {
        toast.error('Failed to add to cart. Please try again.');
      }
    }
  };

  const handleToggleWishlist = (event: React.MouseEvent) => {
    event.stopPropagation();
    const saved = localStorage.getItem('user_wishlist');
    let wishlist = saved ? JSON.parse(saved) : [];
    const exists = wishlist.some((p: any) => (p.id || p._id) === (product.id || product._id));

    wishlist = exists
      ? wishlist.filter((p: any) => (p.id || p._id) !== (product.id || product._id))
      : [...wishlist, product];

    localStorage.setItem('user_wishlist', JSON.stringify(wishlist));
    setIsWishlist(!exists);
    window.dispatchEvent(new Event('wishlist-updated'));
    toast.success(exists ? 'Removed from wishlist' : 'Added to wishlist');
  };

  const price = Number(product.price || 0);
  const originalPrice = Number(product.originalPrice || price);
  const off = product.discount || (originalPrice > price ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}%` : null);

  if (layout === 'list') {
    return (
      <motion.div
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate(`/product/${product.id}`)}
        className="bg-white rounded-2xl p-2.5 flex gap-3 shadow-sm border border-[#8B4513]/10 relative overflow-hidden hover:shadow-lg transition-all duration-300"
      >
        <div className="w-24 h-24 rounded-xl bg-[#f8f0df] flex-shrink-0 relative overflow-hidden">
          <img ref={imgRef} src={displaySrc} alt={product.name} loading="lazy" onError={handleImgError} className="w-full h-full object-cover" />
          {off && <span className="absolute top-1.5 left-1.5 bg-[#D4A017] text-[#24160c] text-[9px] font-bold px-1.5 py-0.5 rounded-full">{off} OFF</span>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between gap-2">
            <h3 className="font-bold text-[#24160c] text-xs leading-tight line-clamp-2">{product.name}</h3>
            <button onClick={handleToggleWishlist} className="shrink-0 text-[#8B4513]" aria-label="Toggle wishlist">
              <Heart size={14} className={isWishlist ? 'fill-red-500 text-red-500' : ''} />
            </button>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <Star size={10} className="fill-[#D4A017] text-[#D4A017]" />
            <span className="text-[10px] font-semibold">{product.rating}</span>
            <span className="text-[10px] text-[#7b6a58]">({product.reviews})</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-extrabold text-[#8B4513] text-sm">{formatINR(price)}</span>
              {originalPrice > price && <span className="text-[10px] text-[#9a8c7f] line-through">{formatINR(originalPrice)}</span>}
            </div>
            <button onClick={handleAddToCart} className="bg-[#8B4513] text-white rounded-full px-3 py-1 text-[9px] font-bold flex items-center gap-1 hover:bg-[#6f3610] transition-colors">
              <Plus size={11} /> Add
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -8 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => navigate(`/product/${product.id}`)}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-[#8B4513]/8 flex flex-col relative cursor-pointer transition-shadow duration-300 hover:shadow-xl hover:shadow-[#8B4513]/10"
    >
      <div className="relative w-full aspect-[4/5] bg-[#f8f0df] overflow-hidden">
        <img
          ref={imgRef}
          src={displaySrc}
          alt={product.name}
          loading="lazy"
          onError={handleImgError}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {off && (
          <span className="absolute top-3 left-3 bg-[#D4A017] text-[#24160c] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm z-10">
            {off} OFF
          </span>
        )}
        <button
          onClick={handleToggleWishlist}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-[#8B4513] shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-300 z-10 hover:bg-white"
          aria-label="Toggle wishlist"
        >
          <Heart size={15} className={isWishlist ? 'fill-red-500 text-red-500' : ''} />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/product/${product.id}`); }}
          className="absolute top-12 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-[#8B4513] shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-300 delay-75 hover:bg-white z-10"
          aria-label="Quick view"
        >
          <Eye size={15} />
        </button>
        <button
          onClick={handleAddToCart}
          className="absolute bottom-3 right-3 w-10 h-10 bg-[#8B4513] text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-[#6f3610] z-10"
          aria-label="Add to cart"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="p-3.5 flex flex-col gap-1.5 flex-1 bg-white">
        <h3 className="font-bold text-[#24160c] text-sm leading-tight line-clamp-2">{product.name}</h3>

        {product.rating && (
          <div className="flex items-center gap-1">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={11}
                  className={star <= Math.round(product.rating) ? 'fill-[#D4A017] text-[#D4A017]' : 'text-[#e0d5c8]'}
                />
              ))}
            </div>
            <span className="text-[10px] font-semibold text-[#24160c]">{product.rating}</span>
            <span className="text-[9px] text-[#7b6a58]">({product.reviews || 0})</span>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto pt-1.5">
          <div className="flex flex-col">
            {originalPrice > price && (
              <span className="text-[10px] text-[#9a8c7f] line-through">{formatINR(originalPrice)}</span>
            )}
            <span className="font-extrabold text-[#8B4513] text-base leading-none">{formatINR(price)}</span>
          </div>
          <button
            onClick={handleAddToCart}
            className="bg-[#8B4513] text-white rounded-full px-3.5 py-2 text-[10px] font-bold flex items-center gap-1.5 hover:bg-[#6f3610] transition-colors shadow-sm hover:shadow-md"
            aria-label="Add to cart"
          >
            <Plus size={13} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
