import { Heart, Plus, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { cn, normalizeProduct } from '../lib/utils';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

interface ProductCardProps {
  product: any;
  layout?: 'grid' | 'list';
}

const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

export function ProductCard({ product: raw, layout = 'grid' }: ProductCardProps) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const product = normalizeProduct(raw);
  const weights = product.weights || ['250g', '500g', '1kg', '2kg'];
  const [selectedWeight, setSelectedWeight] = useState(product.weight || weights[1] || weights[0]);
  const [isWishlist, setIsWishlist] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('user_wishlist');
    const wishlist = saved ? JSON.parse(saved) : [];
    setIsWishlist(wishlist.some((p: any) => (p.id || p._id) === (product.id || product._id)));
  }, [product.id, product._id]);

  const handleAddToCart = async (event: React.MouseEvent) => {
    event.stopPropagation();
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }
    await addToCart(product.id, { ...product, weight: selectedWeight }, 1);
    toast.success(`${product.name} added to cart`);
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
        className="bg-white rounded-2xl p-2.5 flex gap-3 shadow-sm border border-[#8B4513]/10 relative overflow-hidden"
      >
        <div className="w-24 h-24 rounded-xl bg-[#f8f0df] flex-shrink-0 relative overflow-hidden">
          <img src={product.image} alt={product.name} loading="lazy" className="w-full h-full object-cover" />
          {off && <span className="absolute top-1.5 left-1.5 bg-[#4CAF50] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{off} OFF</span>}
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
          <div className="flex gap-1.5 mt-1.5">
            {weights.slice(0, 3).map((weight: string) => (
              <button key={weight} onClick={(e) => { e.stopPropagation(); setSelectedWeight(weight); }} className={cn('px-2 py-0.5 rounded-full text-[9px] font-semibold border', selectedWeight === weight ? 'bg-[#8B4513] text-white border-[#8B4513]' : 'border-[#8B4513]/15 text-[#6f5a48]')}>
                {weight}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-extrabold text-[#8B4513] text-sm">{formatINR(price)}</span>
              {originalPrice > price && <span className="text-[10px] text-[#9a8c7f] line-through">{formatINR(originalPrice)}</span>}
            </div>
            <button onClick={handleAddToCart} className="bg-[#8B4513] text-white rounded-full px-3 py-1 text-[10px] font-bold flex items-center gap-1 hover:bg-[#6f3610] transition-colors">
              <Plus size={12} /> Add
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
      className="bg-white rounded-xl overflow-hidden shadow-sm border border-[#8B4513]/8 flex flex-col relative group hover:shadow-lg hover:-translate-y-0.5 transition-all"
    >
      <div className="relative aspect-square bg-[#f8f0df] overflow-hidden">
        <img src={product.image} alt={product.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        {off && <span className="absolute top-2 left-2 bg-[#D4A017] text-[#24160c] text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">{off} OFF</span>}
        <button
          onClick={handleToggleWishlist}
          className="absolute top-2 right-2 w-7 h-7 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-[#8B4513] shadow-xs hover:bg-white transition-colors"
          aria-label="Toggle wishlist"
        >
          <Heart size={13} className={isWishlist ? 'fill-red-500 text-red-500' : ''} />
        </button>
      </div>

      <div className="p-3 flex-1 flex flex-col">
        <h3 className="font-bold text-[#24160c] text-xs leading-tight line-clamp-2 min-h-[30px]">{product.name}</h3>
        <div className="flex items-center gap-1 mt-1">
          <Star size={10} className="fill-[#D4A017] text-[#D4A017]" />
          <span className="text-[10px] font-semibold text-[#24160c]">{product.rating}</span>
          <span className="text-[10px] text-[#7b6a58]">({product.reviews})</span>
        </div>

        <div className="mt-2">
          <select
            value={selectedWeight}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setSelectedWeight(e.target.value)}
            className="w-full rounded-lg border border-[#8B4513]/12 bg-[#FFFDF7] px-2 py-1 text-[10px] font-semibold text-[#5c3a22] outline-none focus:ring-2 focus:ring-[#D4A017]/30"
            aria-label="Select weight"
          >
            {weights.map((weight: string) => <option key={weight}>{weight}</option>)}
          </select>
        </div>

        <div className="mt-2 flex items-center justify-between gap-1.5">
          <div className="min-w-0">
            {originalPrice > price && <p className="text-[9px] text-[#9a8c7f] line-through">{formatINR(originalPrice)}</p>}
            <p className="font-extrabold text-[#8B4513] text-sm leading-none">{formatINR(price)}</p>
          </div>
          <button
            onClick={handleAddToCart}
            className="shrink-0 bg-[#8B4513] text-white rounded-full flex items-center justify-center gap-1 font-semibold text-[10px] px-3 py-1.5 hover:bg-[#6f3610] transition-colors"
            aria-label="Add to cart"
          >
            <Plus size={12} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
