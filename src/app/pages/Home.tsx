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
import { motion } from 'motion/react';
import { products, categories } from '../data/mock';
import { ProductCard } from '../components/ProductCard';
import { cn } from '../lib/utils';

const quickCategoryNames = ['Cashews', 'Walnuts', 'Dates', 'Figs', 'Dry Berries'];
const byName = (names: string[]) => names.map((name) => products.find((product) => product.name === name)).filter(Boolean) as typeof products;

function HeroBannerSlider() {
  const navigate = useNavigate();
  const slides = [
    { title: 'Premium Dry Fruits Delivered Across India', text: 'Fresh, healthy and naturally sourced dry fruits for daily snacking.' },
    { title: 'Festive Gift Boxes Ready To Ship', text: 'Curated premium hampers for family, teams, weddings and celebrations.' },
    { title: 'Healthy Snacks For Every Home', text: 'Quality checked nuts, dates, raisins and mixes packed for freshness.' },
  ];
  const [active, setActive] = useState(0);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setActive((index) => (index + 1) % slides.length), 4500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const move = (direction: 1 | -1) => setActive((index) => (index + direction + slides.length) % slides.length);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      <div
        className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] h-[200px] sm:h-[280px] lg:h-[360px] bg-[#24160c]"
        onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return;
          const delta = event.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(delta) > 40) move(delta > 0 ? -1 : 1);
          touchStart.current = null;
        }}
      >
        <img src="/Dry.jpg" alt="Assorted premium dry fruits" loading="eager" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#24160c]/95 via-[#24160c]/65 to-[#24160c]/10" />
        <motion.div
          key={active}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="relative z-10 h-full flex flex-col justify-center px-5 sm:px-8 lg:px-12 max-w-xl text-white"
        >
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-[10px] font-bold mb-3">
            <Leaf size={12} className="text-[#D4A017]" />
            Luxury natural snacking
          </div>
          <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold leading-tight">{slides[active].title}</h1>
          <p className="mt-2 text-xs sm:text-base text-white/80 max-w-md">{slides[active].text}</p>
          <div className="flex gap-2.5 mt-4">
            <button onClick={() => navigate('/search')} className="bg-[#D4A017] text-[#24160c] font-bold rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm shadow-md">
              Shop Now
            </button>
            <button onClick={() => navigate('/dry-fruits')} className="border border-white/35 text-white font-semibold rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm bg-white/5">
              Explore Collection
            </button>
          </div>
        </motion.div>

        <button onClick={() => move(-1)} className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#8B4513] items-center justify-center" aria-label="Previous banner">
          <ArrowLeft size={18} />
        </button>
        <button onClick={() => move(1)} className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#8B4513] items-center justify-center" aria-label="Next banner">
          <ArrowRight size={18} />
        </button>
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
          {slides.map((slide, index) => (
            <button
              key={slide.title}
              onClick={() => setActive(index)}
              className={cn('h-1.5 rounded-full transition-all', active === index ? 'w-6 bg-[#D4A017]' : 'w-1.5 bg-white/55')}
              aria-label={`Go to banner ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function QuickCategories() {
  const navigate = useNavigate();
  const items = quickCategoryNames.map((name) => categories.find((category) => category.name === name)).filter(Boolean) as typeof categories;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
      <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar lg:grid lg:grid-cols-8 lg:overflow-visible">
        {items.map((category) => (
          <button
            key={category.id}
            onClick={() => navigate(`/search?category=${category.id}`)}
            className="shrink-0 min-w-[92px] lg:min-w-0 bg-white border border-[#8B4513]/10 rounded-2xl p-2.5 text-center shadow-sm hover:border-[#D4A017]/40 hover:shadow-md transition-all"
          >
            <img src={category.image} alt={category.name} className="w-12 h-12 rounded-full object-cover mx-auto bg-[#f8f0df]" />
            <span className="block text-xs font-bold text-[#24160c] mt-2 truncate">{category.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function FeatureCards() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-5">
      <div className="flex sm:grid sm:grid-cols-3 gap-3 overflow-x-auto sm:overflow-visible pb-1 no-scrollbar">
        {[
          [Truck, 'Pan India Delivery', 'Fresh packs delivered across India'],
          [BadgeCheck, 'Quality Checked', 'Handpicked and hygienically packed'],
          [Gift, 'Festive Ready', 'Premium gift boxes for every occasion'],
        ].map(([Icon, title, text]: any) => (
          <div key={title} className="min-w-[250px] sm:min-w-0 flex items-center gap-3 bg-white rounded-2xl border border-[#8B4513]/10 p-3.5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-[#4CAF50]/10 text-[#4CAF50] flex items-center justify-center shrink-0">
              <Icon size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-[#24160c]">{title}</h3>
              <p className="text-xs text-[#7b6a58] mt-0.5 line-clamp-1 sm:line-clamp-2">{text}</p>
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
    <section className={cn('py-5', tone === 'warm' && 'bg-[#f8f0df] border-y border-[#8B4513]/8')}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="text-lg sm:text-2xl font-extrabold text-[#24160c]">{title}</h2>
          <button onClick={() => navigate('/search')} className="flex items-center gap-1 text-xs font-bold text-[#8B4513]">
            View All <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 no-scrollbar">
          {items.map((product) => (
            <div key={product.id || product._id} className="snap-start shrink-0 w-[88%] sm:w-[180px] md:w-[190px] lg:w-[180px] xl:w-[190px]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AppFooter() {
  return (
    <footer className="bg-[#24160c] text-[#FFFDF7] mt-6 pb-8 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid gap-5 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-full bg-[#D4A017] text-[#24160c] flex items-center justify-center font-black text-sm">ND</div>
            <div>
              <h2 className="text-lg font-black">Nut Delight</h2>
              <p className="text-xs text-white/65">Premium Dry Fruits</p>
            </div>
          </div>
          <p className="text-xs text-white/70 max-w-md leading-5">
            Premium dry fruits, healthy snacks and festive gifting delivered across India.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-[#D4A017] text-xs uppercase tracking-wider mb-3">Shop</h3>
          <div className="grid grid-cols-2 gap-2 text-xs text-white/70">
            {quickCategoryNames.map((name) => <span key={name}>{name}</span>)}
          </div>
        </div>
        <div>
          <h3 className="font-bold text-[#D4A017] text-xs uppercase tracking-wider mb-3">Support</h3>
          <div className="space-y-2 text-xs text-white/70">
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
  const bestSellers = useMemo(() => byName(['W180 Cashews', 'Roasted Masala Cashews', 'Kashmiri Walnuts', 'Medjool Dates', 'Turkish Figs']), []);
  const popular = useMemo(() => byName(['California Walnuts', 'W240 Cashews', 'W240 Roasted Masala Cashews', 'Cranberries', 'Goji Berries']), []);

  return (
    <div className="bg-[#FFFDF7]">
      <HeroBannerSlider />
      <QuickCategories />
      <FeatureCards />

      <ProductShelf title="Best Sellers" items={bestSellers} tone="warm" />
      <ProductShelf title="Popular Products" items={popular} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          [BadgeCheck, 'Grade-A sourcing'],
          [PackageCheck, 'Airtight freshness packs'],
          [Leaf, 'Naturally sourced'],
          [Truck, 'Reliable shipping estimates'],
        ].map(([Icon, title]: any) => (
          <div key={title} className="bg-white rounded-2xl p-4 border border-[#8B4513]/10 shadow-sm">
            <Icon size={21} className="text-[#4CAF50] mb-2" />
            <h3 className="font-bold text-[#24160c] text-sm">{title}</h3>
            <p className="text-xs text-[#7b6a58] mt-1 leading-5">Built for daily snacking, family gifting and repeat ordering.</p>
          </div>
        ))}
      </section>

      <AppFooter />
    </div>
  );
}
