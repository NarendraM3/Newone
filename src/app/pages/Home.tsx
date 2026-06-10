import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, BadgeCheck, Gift, Leaf, PackageCheck, Sparkles, Truck } from 'lucide-react';
import { motion } from 'motion/react';
import { products } from '../data/mock';
import { ProductCard } from '../components/ProductCard';

export function Home() {
  const navigate = useNavigate();
  const bestSellers = useMemo(() => products.filter((p) => p.tags?.includes('best-seller')).slice(0, 4), []);
  const festive = useMemo(() => products.filter((p) => p.tags?.includes('festive')).slice(0, 4), []);

  const Section = ({ id, title, subtitle, items }: { id?: string; title: string; subtitle: string; items: any[] }) => (
    <section id={id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4A017]">{subtitle}</p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#24160c] mt-1">{title}</h2>
        </div>
        <button onClick={() => navigate('/search')} className="hidden sm:flex items-center gap-1 text-xs font-semibold text-[#8B4513] hover:gap-1.5 transition-all">
          View all <ArrowRight size={13} />
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {items.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );

  return (
    <div className="bg-[#FFFDF7]">
      <section className="relative overflow-hidden min-h-[520px]">
        <div className="absolute inset-0">
          <img
            src="/Dry.jpg"
            alt="Assorted premium dry fruits"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#24160c]/95 via-[#24160c]/70 via-50% to-transparent to-70%" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[520px] flex items-center pb-16 pt-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg text-left text-white">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm px-3 py-1 text-[10px] font-semibold mb-5">
              <Leaf size={12} className="text-[#D4A017]" />
              Luxury natural snacking
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold leading-[1.15] tracking-tight">
              Premium Dry Fruits Delivered Across India
            </h1>
            <p className="mt-3 text-base sm:text-lg text-white/80 font-normal">
              Fresh, Healthy & Naturally Sourced Dry Fruits
            </p>
            <div className="flex flex-col xs:flex-row gap-2.5 mt-5">
              <button onClick={() => navigate('/search')} className="bg-[#D4A017] text-[#24160c] font-bold rounded-full px-5 py-2 shadow-md hover:bg-[#e7b32a] hover:shadow-lg transition-all text-xs">
                Shop Now
              </button>
              <button onClick={() => document.getElementById('bestsellers')?.scrollIntoView({ behavior: 'smooth' })} className="bg-transparent text-white border border-white/30 backdrop-blur-sm font-semibold rounded-full px-5 py-2 hover:bg-white/10 hover:border-white/50 transition-all text-xs">
                Explore Collection
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="grid sm:grid-cols-3 gap-2.5 bg-white rounded-2xl border border-[#8B4513]/8 shadow-lg p-2.5">
          {[
            [Truck, 'Pan-India Delivery', 'Fresh packs delivered to your doorstep'],
            [BadgeCheck, 'Quality Checked', 'Handpicked, hygienic, food-grade packing'],
            [Gift, 'Festive Ready', 'Premium gift boxes for every occasion'],
          ].map(([Icon, title, text]: any) => (
            <div key={title} className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FFFDF7]">
              <div className="w-9 h-9 rounded-xl bg-[#4CAF50]/10 text-[#4CAF50] flex items-center justify-center"><Icon size={18} /></div>
              <div>
                <h3 className="font-bold text-xs text-[#24160c]">{title}</h3>
                <p className="text-[10px] text-[#7b6a58] mt-0.5">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-[#f8f0df] border-y border-[#8B4513]/8">
        <Section id="bestsellers" title="Best Sellers" subtitle="Customer favourites" items={bestSellers} />
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-[0.9fr_1.1fr] gap-8 items-center">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4A017]">Why choose us</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-2 text-[#24160c]">Premium quality that feels fresh from the first handful.</h2>
          <p className="text-[#6f5a48] mt-3 leading-6 text-sm">ND focuses on naturally sourced dry fruits, careful grading, hygienic packing, and dependable Indian delivery workflows.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            [BadgeCheck, 'Grade-A sourcing'],
            [PackageCheck, 'Airtight freshness packs'],
            [Sparkles, 'No artificial colours'],
            [Truck, 'Reliable shipping estimates'],
          ].map(([Icon, title]: any) => (
            <div key={title} className="bg-white rounded-2xl p-4 border border-[#8B4513]/8 shadow-sm">
              <Icon size={22} className="text-[#4CAF50] mb-3" />
              <h3 className="font-bold text-[#24160c] text-sm">{title}</h3>
              <p className="text-xs text-[#7b6a58] mt-1.5 leading-5">Designed for healthy homes, thoughtful gifting, and everyday premium snacking.</p>
            </div>
          ))}
        </div>
      </section>

      <Section title="Festive Gift Packs" subtitle="Premium gifting" items={festive} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-3 gap-4">
          {[
            ['Healthy Living Blog', '5 ways to add almonds and walnuts to your Indian breakfast routine.'],
            ['Festive Gifting Guide', 'How to choose premium dry fruit boxes for Diwali and weddings.'],
            ['Storage Tips', 'Keep nuts crunchy longer with simple kitchen storage habits.'],
          ].map(([title, text]) => (
            <article key={title} className="bg-white rounded-2xl p-5 border border-[#8B4513]/8 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4A017]">ND Journal</p>
              <h3 className="text-base font-extrabold mt-2 text-[#24160c]">{title}</h3>
              <p className="text-[#6f5a48] mt-2 text-sm leading-5">{text}</p>
              <button className="mt-3 text-[#8B4513] font-semibold text-xs">Read article</button>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-[#8B4513] rounded-2xl p-5 sm:p-6 text-white grid md:grid-cols-[1fr_auto] gap-4 items-center">
          <div>
            <h2 className="text-lg font-extrabold">Get fresh offers in your inbox</h2>
            <p className="text-white/75 text-xs mt-1">Subscribe for seasonal dry fruit deals, gifting launches, and healthy snack tips.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input className="rounded-full px-4 py-2 text-[#24160c] min-w-0 sm:min-w-[240px] outline-none text-sm" placeholder="Email address" type="email" />
            <button className="rounded-full bg-[#D4A017] text-[#24160c] font-bold px-5 py-2 text-sm">Subscribe</button>
          </div>
        </div>
      </section>
    </div>
  );
}
