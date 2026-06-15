import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  Gift,
  Leaf,
  PackageCheck,
  Truck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProductCard } from '../components/ProductCard';
import { cn, resolveImageUrl, normalizeProduct } from '../lib/utils';
import { useCatalog } from '../hooks/useCatalog';
import { bannerService } from '../services/bannerService';
import { productService } from '../services/productService';

const defaultSlides = [
  { title: 'Premium Dry Fruits Delivered Across India', subtitle: 'Luxury natural snacking', text: 'Fresh, healthy and naturally sourced dry fruits for daily snacking.', buttonText: 'Shop Now', buttonLink: '/search', image: '/Dry.jpg' },
  { title: 'Festive Gift Boxes Ready To Ship', subtitle: 'Curated premium hampers', text: 'Curated premium hampers for family, teams, weddings and celebrations.', buttonText: 'Shop Now', buttonLink: '/search', image: '/Dry.jpg' },
  { title: 'Healthy Snacks For Every Home', subtitle: 'Quality checked freshness', text: 'Quality checked nuts, dates, raisins and mixes packed for freshness.', buttonText: 'Explore Collection', buttonLink: '/dry-fruits', image: '/Dry.jpg' },
];

function HeroBannerSlider() {
  const navigate = useNavigate();
  const [banners, setBanners] = useState<any[]>([]);
  const slides = banners.length > 0 ? banners : defaultSlides;
  const [active, setActive] = useState(0);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    bannerService.getBanners().then(res => {
      const data = res.data || [];
      if (data.length > 0) setBanners(data);
    }).catch((err) => console.error('Home: Failed to fetch banners', err));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setActive((index) => (index + 1) % slides.length), 2000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const move = (direction: 1 | -1) => setActive((index) => (index + direction + slides.length) % slides.length);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-4">
      <div
        className="relative overflow-hidden rounded-[16px] sm:rounded-[28px] min-h-[190px] sm:min-h-[280px] lg:min-h-[360px] bg-[#24160c]"
        onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return;
          const delta = event.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(delta) > 40) move(delta > 0 ? -1 : 1);
          touchStart.current = null;
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <img src={resolveImageUrl(slides[active].image) || '/Dry.jpg'} alt={slides[active].title} loading="eager" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#24160c]/95 via-[#24160c]/85 to-[#24160c]/10" />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15 }}
              className="relative z-10 h-full flex flex-col justify-center px-4 sm:px-8 lg:px-12 max-w-[72%] sm:max-w-xl text-white py-4 sm:py-0 overflow-hidden"
            >
              <div className="inline-flex w-fit items-center gap-1 rounded-full bg-white/10 border border-white/20 px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-bold mb-2 sm:mb-3">
                <Leaf size={9} className="text-[#D4A017]" />
                {slides[active].subtitle || 'Luxury natural snacking'}
              </div>
              <h1 className="text-[20px] sm:text-3xl lg:text-[40px] font-extrabold leading-tight line-clamp-2">{slides[active].title}</h1>
              {slides[active].description || slides[active].text ? (
                <p className="mt-1.5 sm:mt-3 text-[11px] sm:text-sm lg:text-base text-white/80 max-w-md line-clamp-2 sm:line-clamp-none">
                  {slides[active].description || slides[active].text}
                </p>
              ) : null}
              <div className="flex flex-row gap-2 mt-2 sm:mt-4">
                <button
                  onClick={() => navigate(slides[active].buttonLink || '/search')}
                  className="bg-[#D4A017] text-[#24160c] font-bold rounded-full px-3 py-1 sm:px-4 sm:py-2 text-[11px] sm:text-sm shadow-md w-auto text-center whitespace-nowrap cursor-pointer hover:bg-[#c49116] hover:shadow-lg active:scale-95 transition-all"
                >
                  {slides[active].buttonText || 'Shop Now'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {slides.length > 1 && (
          <>
            <button onClick={() => move(-1)} className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#8B4513] items-center justify-center" aria-label="Previous banner">
              <ArrowLeft size={18} />
            </button>
            <button onClick={() => move(1)} className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#8B4513] items-center justify-center" aria-label="Next banner">
              <ArrowRight size={18} />
            </button>
          </>
        )}
        {slides.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
            {slides.map((slide, index) => (
              <button
                key={index}
                onClick={() => setActive(index)}
                className={cn('h-1.5 rounded-full transition-all', active === index ? 'w-6 bg-[#D4A017]' : 'w-1.5 bg-white/55')}
                aria-label={`Go to banner ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function QuickCategories({ categories }: { categories: any[] }) {
  const navigate = useNavigate();

  if (!categories.length) return null;

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-5">
      <div className="flex items-center justify-between gap-3 mb-2 sm:mb-3">
        <h2 className="text-sm sm:text-xl font-extrabold text-[#24160c]">Shop by Category</h2>
        <button onClick={() => navigate('/search')} className="text-[10px] sm:text-xs font-bold text-[#8B4513] flex items-center gap-0.5">
          View All <ChevronRight size={12} />
        </button>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => navigate(`/search?category=${category.id}`)}
            className="bg-white border border-[#EBE4DC] rounded-lg sm:rounded-xl p-1.5 sm:p-2 text-center shadow-sm hover:shadow-[0_6px_20px_-6px_rgba(139,69,19,0.12)] hover:-translate-y-0.5 transition-all duration-200 group"
          >
            <div className="w-14 h-14 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto rounded-lg sm:rounded-xl bg-[#faf6f0] overflow-hidden flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
              {category.image ? (
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    img.style.display = 'none';
                    const parent = img.parentElement;
                    if (parent) {
                      const fallback = document.createElement('span');
                      fallback.className = 'text-base sm:text-2xl font-black text-[#8B4513]';
                      fallback.textContent = category.name.charAt(0);
                      parent.appendChild(fallback);
                    }
                  }}
                />
              ) : (
                <span className="text-base sm:text-2xl font-black text-[#8B4513]">{category.name.charAt(0)}</span>
              )}
            </div>
            <span className="block text-[10px] sm:text-xs font-semibold text-[#24160c] mt-2 truncate">{category.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function FeatureCards() {
  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pb-2 sm:pb-5">
      <div className="flex sm:grid sm:grid-cols-3 gap-2 sm:gap-3 overflow-x-auto sm:overflow-visible pb-1 no-scrollbar">
        {[
          [Truck, 'Pan India Delivery', 'Fresh packs delivered across India'],
          [BadgeCheck, 'Quality Checked', 'Handpicked and hygienically packed'],
          [Gift, 'Festive Ready', 'Premium gift boxes for every occasion'],
        ].map(([Icon, title, text]: any) => (
          <div key={title} className="min-w-[200px] sm:min-w-0 flex items-center gap-2 sm:gap-3 bg-white rounded-xl sm:rounded-2xl border border-[#8B4513]/10 p-2.5 sm:p-3.5 shadow-sm">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#4CAF50]/10 text-[#4CAF50] flex items-center justify-center shrink-0">
              <Icon size={16} />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-xs sm:text-sm text-[#24160c]">{title}</h3>
              <p className="text-[10px] sm:text-xs text-[#7b6a58] mt-0 sm:mt-0.5 line-clamp-1 sm:line-clamp-2">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProductShelf({ title, items, tone = 'light' }: { title: string; items: any[]; tone?: 'light' | 'warm' }) {
  const navigate = useNavigate();
  if (!items.length) return null;

  return (
    <section className={cn('py-2 sm:py-5', tone === 'warm' && 'bg-[#f8f0df] border-y border-[#8B4513]/8')}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 mb-1.5 sm:mb-3">
          <h2 className="text-sm sm:text-2xl font-extrabold text-[#24160c]">{title}</h2>
          <button onClick={() => navigate('/search')} className="flex items-center gap-1 text-[10px] sm:text-xs font-bold text-[#8B4513]">
            View All <ChevronRight size={12} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-3 sm:overflow-x-auto sm:snap-x sm:snap-mandatory sm:pb-1 sm:no-scrollbar">
          {items.map((product) => (
            <div key={product.id || product._id} className="sm:snap-start sm:shrink-0 sm:w-[180px] md:w-[190px] lg:w-[180px] xl:w-[190px]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AppFooter({ categories }: { categories: any[] }) {
  return (
    <footer className="bg-[#24160c] text-[#FFFDF7] mt-2 sm:mt-6 pb-24 sm:pb-0">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 grid gap-4 sm:gap-5 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2 mb-2 sm:mb-3">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#D4A017] text-[#24160c] flex items-center justify-center font-black text-[10px] sm:text-sm">ND</div>
            <div>
              <h2 className="text-sm sm:text-lg font-black">Nut Delight</h2>
              <p className="text-[10px] sm:text-xs text-white/65">Premium Dry Fruits</p>
            </div>
          </div>
          <p className="text-[10px] sm:text-xs text-white/70 max-w-md leading-4 sm:leading-5">
            Premium dry fruits, healthy snacks and festive gifting delivered across India.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-[#D4A017] text-[10px] sm:text-xs uppercase tracking-wider mb-2 sm:mb-3">Shop</h3>
          <div className="grid grid-cols-2 gap-1 sm:gap-2 text-[10px] sm:text-xs text-white/70">
            {categories.slice(0, 8).map((cat) => <span key={cat.id}>{cat.name}</span>)}
          </div>
        </div>
        <div>
          <h3 className="font-bold text-[#D4A017] text-[10px] sm:text-xs uppercase tracking-wider mb-2 sm:mb-3">Support</h3>
          <div className="space-y-1 sm:space-y-2 text-[10px] sm:text-xs text-white/70">
            <p>My Orders</p>
            <p>Saved Addresses</p>
            <p>Privacy Policy</p>
            <p>care@nutdelight.in</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function Home() {
  const { products, categories, loading } = useCatalog();
  const [popularProducts, setPopularProducts] = useState<any[]>([]);
  const [popularLoading, setPopularLoading] = useState(true);

  const fetchPopular = () => {
    setPopularLoading(true);
      productService.getPopularProducts(12)
      .then(res => setPopularProducts((res.data.products || []).map(normalizeProduct)))
      .catch((err) => { console.error('Home: Failed to fetch popular products', err); setPopularProducts([]); })
      .finally(() => setPopularLoading(false));
  };

  useEffect(() => { fetchPopular(); }, []);

  useEffect(() => {
    const handler = () => fetchPopular();
    window.addEventListener('catalog:refresh', handler);
    return () => window.removeEventListener('catalog:refresh', handler);
  }, []);

  const bestSellers = useMemo(() => products.filter(p => p.featured).slice(0, 12), [products]);

  if (loading && products.length === 0) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-[#FFFDF7]">
      <HeroBannerSlider />
      {categories.length > 0 && <QuickCategories categories={categories} />}
      {!popularLoading && popularProducts.length > 0 && <ProductShelf title="Popular Products" items={popularProducts} />}
      {bestSellers.length > 0 && <ProductShelf title="Best Sellers" items={bestSellers} tone="warm" />}
      <FeatureCards />

      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        {[
          [BadgeCheck, 'Grade-A sourcing'],
          [PackageCheck, 'Airtight freshness packs'],
          [Leaf, 'Naturally sourced'],
          [Truck, 'Reliable shipping estimates'],
        ].map(([Icon, title]: any) => (
          <div key={title} className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-4 border border-[#8B4513]/10 shadow-sm">
            <Icon size={16} className="text-[#4CAF50] mb-1 sm:mb-2" />
            <h3 className="font-bold text-[#24160c] text-[11px] sm:text-sm">{title}</h3>
            <p className="text-[9px] sm:text-xs text-[#7b6a58] mt-0.5 sm:mt-1 leading-4 sm:leading-5">Built for daily snacking, family gifting and repeat ordering.</p>
          </div>
        ))}
      </section>

      <AppFooter categories={categories} />
    </div>
  );
}
