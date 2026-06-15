import { Heart, Plus, Star, Eye } from 'lucide-react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { normalizeProduct, getProductImage, formatINR, getWeightSpecificPrice } from '../lib/utils';
import { useCart } from '../contexts/CartContext';

interface ProductCardProps {
  product: any;
  layout?: 'grid' | 'list';
}

export const ProductCard = memo(function ProductCard({ product: raw, layout = 'grid' }: ProductCardProps) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const product = normalizeProduct(raw) || {};
  const [isWishlist, setIsWishlist] = useState(false);
  const [imgError, setImgError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const displaySrc = getProductImage(product);
  const hasImage = Boolean(displaySrc && !imgError);

  const handleImgError = useCallback(() => {
    if (imgError) return;
    setImgError(true);
  }, [imgError]);

  const imgContent = hasImage ? (
    <img
      ref={imgRef}
      src={displaySrc!}
      alt={product.name}
      loading="lazy"
      onError={handleImgError}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center bg-[#f8f0df] text-[#c9b9a6]">
      <div className="text-center p-4">
        <div className="w-8 h-8 mx-auto rounded-full bg-[#e8dccc] flex items-center justify-center text-[#a9927a] text-lg font-bold">
          {product.name?.charAt(0) || 'P'}
        </div>
      </div>
    </div>
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem('user_wishlist');
      const wishlist = saved ? JSON.parse(saved) : [];
      setIsWishlist(Array.isArray(wishlist) && wishlist.some((p: any) => (p.id || p._id) === (product.id || product._id)));
    } catch {
      setIsWishlist(false);
    }
  }, [product.id, product._id]);

  const defaultWeight = product.weights?.[0]?.weight || product.weight || '';

  const handleAddToCart = async (event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      await addToCart(product.id, { ...product, selectedWeight: defaultWeight }, 1);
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
    let wishlist: any[] = [];
    try {
      const saved = localStorage.getItem('user_wishlist');
      wishlist = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(wishlist)) wishlist = [];
    } catch {
      wishlist = [];
    }
    const exists = wishlist.some((p: any) => (p.id || p._id) === (product.id || product._id));

    wishlist = exists
      ? wishlist.filter((p: any) => (p.id || p._id) !== (product.id || product._id))
      : [...wishlist, product];

    localStorage.setItem('user_wishlist', JSON.stringify(wishlist));
    setIsWishlist(!exists);
    window.dispatchEvent(new Event('wishlist-updated'));
    toast.success(exists ? 'Removed from wishlist' : 'Added to wishlist');
  };

  const price = getWeightSpecificPrice(product, defaultWeight) || Number(product.price || 0);
  const defaultOrigPrice = product.weights?.[0]?.originalPrice || product.originalPrice;
  const originalPrice = defaultOrigPrice && Number(defaultOrigPrice) > price ? Number(defaultOrigPrice) : (Number(product.originalPrice || price) > price ? Number(product.originalPrice || price) : price);
  const off = product.discount || (originalPrice > price ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}%` : null);

  if (layout === 'list') {
    return (
      <motion.div
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate(`/product/${product.id}`)}
        className="bg-white rounded-2xl p-3 flex gap-3 shadow-sm border border-[#8B4513]/10 relative overflow-hidden hover:shadow-lg transition-all duration-300 min-h-[132px]"
      >
        <div className="w-28 h-28 rounded-xl bg-[#f8f0df] flex-shrink-0 relative overflow-hidden">
          {hasImage ? (
            <img ref={imgRef} src={displaySrc!} alt={product.name} loading="lazy" onError={handleImgError} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#c9b9a6] text-lg font-bold bg-[#f8f0df]">
              {product.name?.charAt(0) || 'P'}
            </div>
          )}
          {off && <span className="absolute top-1.5 left-1.5 bg-[#D4A017] text-[#24160c] text-[9px] font-bold px-1.5 py-0.5 rounded-full">{off} OFF</span>}
        </div>
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex justify-between gap-2">
            <h3 className="font-bold text-[#24160c] text-xs leading-tight line-clamp-2">{product.name}</h3>
            <button onClick={handleToggleWishlist} className="shrink-0 text-[#8B4513]" aria-label="Toggle wishlist">
              <Heart size={14} className={isWishlist ? 'fill-red-500 text-red-500' : ''} />
            </button>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={10} className={star <= Math.round(product.rating) ? 'fill-[#D4A017] text-[#D4A017]' : 'text-[#e0d5c8]'} />
              ))}
            </div>
            {product.rating ? (
              <span className="text-[10px] font-semibold">{product.rating}</span>
            ) : (
              <span className="text-[10px] text-[#7b6a58]">No Reviews Yet</span>
            )}
          </div>
          {defaultWeight && (
            <span className="text-[9px] sm:text-[11px] text-[#7b6a58]">{defaultWeight}</span>
          )}
          <div className="flex items-end justify-between gap-2 mt-auto pt-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-extrabold text-[#8B4513] text-sm">{formatINR(price)}</span>
              {originalPrice > price && <span className="text-[10px] text-[#9a8c7f] line-through">{formatINR(originalPrice)}</span>}
            </div>
            <button onClick={handleAddToCart} className="bg-[#8B4513] text-white rounded-full px-3 py-2 text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-[#6f3610] transition-all active:scale-95 min-w-[68px]">
              <Plus size={11} /> Add
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
      <motion.div
        whileTap={{ scale: 0.97 }}
        onClick={() => navigate(`/product/${product.id}`)}
        className="group bg-white rounded-xl overflow-hidden shadow-sm border border-[#8B4513]/8 flex flex-col relative cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-[#8B4513]/10 active:scale-[0.98]"
      >
        <div className="relative w-full h-36 sm:h-44 lg:aspect-square bg-[#f8f0df] overflow-hidden">
          {imgContent}
          {off && (
            <span className="absolute top-1.5 left-1.5 bg-[#D4A017] text-[#24160c] text-[7px] sm:text-[8px] font-bold px-1 py-0.5 rounded-full shadow-sm z-10">
              {off} OFF
            </span>
          )}
          <button
            onClick={handleToggleWishlist}
            className="absolute top-1.5 right-1.5 w-5 h-5 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-[#8B4513] shadow-sm z-10 hover:bg-white"
            aria-label="Toggle wishlist"
          >
            <Heart size={10} className={isWishlist ? 'fill-red-500 text-red-500' : ''} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/product/${product.id}`); }}
            className="hidden sm:flex absolute top-8 right-1.5 w-5 h-5 bg-white/90 backdrop-blur-sm rounded-full items-center justify-center text-[#8B4513] shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-300 delay-75 hover:bg-white z-10"
            aria-label="Quick view"
          >
            <Eye size={10} />
          </button>
          <button
            onClick={handleAddToCart}
            className="hidden sm:flex absolute bottom-2 right-2 w-6 h-6 bg-[#8B4513] text-white rounded-full items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-[#6f3610] z-10"
            aria-label="Add to cart"
          >
            <Plus size={12} />
          </button>
        </div>

        <div className="p-2 flex flex-col gap-0.5 flex-1 bg-white min-w-0">
          <h3 className="font-bold text-[#24160c] text-[11px] sm:text-[13px] leading-tight line-clamp-2">{product.name}</h3>

          <div className="flex items-center gap-0.5">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={6}
                  className={star <= Math.round(product.rating) ? 'fill-[#D4A017] text-[#D4A017]' : 'text-[#e0d5c8]'}
                />
              ))}
            </div>
            {product.rating ? (
              <span className="text-[8px] sm:text-[10px] font-semibold text-[#24160c]">{product.rating}</span>
            ) : (
              <span className="text-[7px] sm:text-[9px] text-[#7b6a58]">No Reviews Yet</span>
            )}
          </div>

          {defaultWeight && (
            <span className="text-[9px] sm:text-[11px] text-[#7b6a58]">{defaultWeight}</span>
          )}

          <div className="flex items-end justify-between gap-0.5 mt-auto pt-0.5">
            <div className="flex flex-col">
              {originalPrice > price && (
                <span className="text-[7px] sm:text-[10px] text-[#9a8c7f] line-through">{formatINR(originalPrice)}</span>
              )}
              <span className="font-extrabold text-[#8B4513] text-[11px] sm:text-base leading-none">{formatINR(price)}</span>
            </div>
            <button
              onClick={handleAddToCart}
              className="bg-[#8B4513] text-white rounded-full px-1.5 sm:px-3 py-1 sm:py-2 text-[7px] sm:text-[10px] font-bold flex items-center justify-center gap-0.5 hover:bg-[#6f3610] transition-all active:scale-95 shadow-sm hover:shadow-md shrink-0 min-w-[40px] sm:min-w-[68px]"
              aria-label="Add to cart"
            >
              <Plus size={8} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </motion.div>
  );
});
