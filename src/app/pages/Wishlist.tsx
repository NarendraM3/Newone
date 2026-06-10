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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-bold text-[#8B4513] mb-6">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">Wishlist</p>
            <h1 className="text-3xl sm:text-4xl font-black">Saved NutriDry Picks</h1>
          </div>
        </div>

        <AnimatePresence mode="popLayout">
          {wishlist.length > 0 ? (
            <div className="grid gap-4">
              {wishlist.map((product) => (
                <motion.div key={product.id || product._id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}>
                  <ProductCard product={product} layout="list" />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[32px] border border-[#8B4513]/10 p-10 text-center shadow-sm">
              <div className="w-24 h-24 rounded-full bg-[#f8f0df] mx-auto flex items-center justify-center text-[#8B4513] mb-5">
                <Heart size={40} />
              </div>
              <h2 className="text-2xl font-black">Your wishlist is empty</h2>
              <p className="text-[#6f5a48] mt-2">Save premium dry fruits and gift boxes for later.</p>
              <button onClick={() => navigate('/home')} className="mt-6 bg-[#8B4513] text-white rounded-full px-8 py-4 font-black">Explore Products</button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
