import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProductCard } from '../components/ProductCard';

export function Wishlist() {
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState<any[]>([]);

  useEffect(() => {
    const load = () => setWishlist(JSON.parse(localStorage.getItem('user_wishlist') || '[]'));
    load();
    window.addEventListener('wishlist-updated', load);
    return () => window.removeEventListener('wishlist-updated', load);
  }, []);

  return (
    <div className="bg-[#FFFDF7] min-h-full">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#8B4513] mb-3 sm:mb-6">
          <ArrowLeft size={15} /> Back
        </button>
        <div className="flex items-end justify-between mb-3 sm:mb-6">
          <div>
            <p className="text-[10px] sm:text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">Wishlist</p>
            <h1 className="text-xl sm:text-4xl font-black">Saved Picks</h1>
          </div>
        </div>

        <AnimatePresence mode="popLayout">
          {wishlist.length > 0 ? (
            <div className="grid gap-2 sm:gap-4">
              {wishlist.map((product) => (
                <motion.div key={product.id || product._id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}>
                  <ProductCard product={product} layout="list" />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl sm:rounded-[32px] border border-[#8B4513]/10 p-6 sm:p-10 text-center shadow-sm">
              <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-[#f8f0df] mx-auto flex items-center justify-center text-[#8B4513] mb-3 sm:mb-5">
                <Heart size={28} />
              </div>
              <h2 className="text-lg sm:text-2xl font-black">Your wishlist is empty</h2>
              <p className="text-xs sm:text-sm text-[#6f5a48] mt-1 sm:mt-2">Save premium dry fruits and gift boxes for later.</p>
              <button onClick={() => navigate('/home')} className="mt-4 sm:mt-6 bg-[#8B4513] text-white rounded-full px-6 sm:px-8 py-3 sm:py-4 font-black text-sm sm:text-base">Explore Products</button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
