import { useMemo, useState } from 'react';
import { Search, X, Sparkles, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import { categories, products } from '../data/mock';
import { ProductCard } from '../components/ProductCard';
import { cn } from '../lib/utils';

export function DryFruitsCatalog() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'all' || product.categoryId === activeCategory;
      const matchesSearch = !q || product.name.toLowerCase().includes(q) || product.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <section className="relative overflow-hidden bg-[#24160c]">
        <img src="/Dry.jpg" alt="Premium dry fruits" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#24160c] via-[#24160c]/85 to-[#24160c]/35" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl text-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3 py-1 mb-4">
              <Sparkles size={13} className="text-[#D4A017]" />
              <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#f3d98c]">Premium Collection</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black leading-tight">Dry Fruits Catalog</h1>
            <p className="mt-3 text-sm sm:text-base text-white/78 leading-6">
              A clean collection of premium nuts, dates, figs, and dry berries with real product images only.
            </p>
          </motion.div>

          <div className="mt-7 max-w-xl">
            <div className="relative">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A017]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products or categories..."
                className="w-full bg-white/95 border border-white/20 text-[#24160c] placeholder:text-[#8c7a68] rounded-full pl-11 pr-11 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#D4A017]/50"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8B4513]" aria-label="Clear search">
                  <X size={17} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
        <div className="flex gap-2.5 overflow-x-auto pb-3 no-scrollbar">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={cn(
                'shrink-0 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-black transition-colors',
                activeCategory === category.id
                  ? 'bg-[#8B4513] border-[#8B4513] text-white'
                  : 'bg-white border-[#8B4513]/12 text-[#5c3a22] hover:border-[#D4A017]'
              )}
            >
              <img src={category.image} alt="" className="w-6 h-6 rounded-full object-cover" />
              {category.name}
              <span className={cn('rounded-full px-1.5 py-0.5 text-[10px]', activeCategory === category.id ? 'bg-white/15' : 'bg-[#f0e8d8]')}>
                {category.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-end justify-between gap-4 mt-5 mb-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#D4A017]">
              {activeCategory === 'all' ? 'All Categories' : categories.find((category) => category.id === activeCategory)?.name}
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-[#24160c]">{filtered.length} Products</h2>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-[#7b6a58]">
            <Filter size={14} /> Real images only
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#8B4513]/10 p-10 text-center shadow-sm">
            <Search size={42} className="mx-auto text-[#D4A017] mb-4" />
            <h2 className="text-xl font-black text-[#24160c]">No products found</h2>
            <p className="text-sm text-[#7b6a58] mt-2">Try another category or search term.</p>
          </div>
        )}
      </main>
    </div>
  );
}
