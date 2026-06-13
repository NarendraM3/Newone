import { useMemo, useState } from 'react';
import { Search, X, Sparkles, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import { ProductCard } from '../components/ProductCard';
import { cn } from '../lib/utils';
import { useCatalog } from '../hooks/useCatalog';

export function DryFruitsCatalog() {
  const { products, categories, loading } = useCatalog();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'all' || String(product.categoryId) === activeCategory;
      const matchesSearch = !q || product.name.toLowerCase().includes(q) || product.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory, products]);

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <section className="relative overflow-hidden bg-[#24160c]">
        <img src="/Dry.jpg" alt="Premium dry fruits" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#24160c] via-[#24160c]/85 to-[#24160c]/35" />
        <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-14">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl text-white">
            <div className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/20 px-2 py-0.5 sm:px-3 sm:py-1 mb-2 sm:mb-4">
              <Sparkles size={10} className="text-[#D4A017]" />
              <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.18em] text-[#f3d98c]">Premium Collection</span>
            </div>
            <h1 className="text-xl sm:text-5xl font-black leading-tight">Dry Fruits Catalog</h1>
            <p className="mt-1 sm:mt-3 text-[11px] sm:text-base text-white/78 leading-5 sm:leading-6">
              A clean collection of premium nuts, dates, figs, and dry berries with real product images only.
            </p>
          </motion.div>

          <div className="mt-3 sm:mt-7 max-w-xl">
            <div className="relative">
              <Search size={14} className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-[#D4A017]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products or categories..."
                className="w-full bg-white/95 border border-white/20 text-[#24160c] placeholder:text-[#8c7a68] rounded-full pl-9 sm:pl-11 pr-9 sm:pr-11 py-2 sm:py-3 text-xs sm:text-sm font-semibold outline-none focus:ring-2 focus:ring-[#D4A017]/50"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-[#8B4513]" aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-20 flex justify-center">
          <div className="w-9 h-9 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-10">
        <div className="flex gap-1.5 sm:gap-2.5 overflow-x-auto pb-2 sm:pb-3 no-scrollbar">
          <button
            onClick={() => setActiveCategory('all')}
            className={cn(
              'shrink-0 inline-flex items-center gap-1 sm:gap-2 rounded-full border px-2.5 sm:px-4 py-1 sm:py-2 text-[10px] sm:text-xs font-black transition-colors',
              activeCategory === 'all'
                ? 'bg-[#8B4513] border-[#8B4513] text-white'
                : 'bg-white border-[#8B4513]/12 text-[#5c3a22] hover:border-[#D4A017]'
            )}
          >
            All
            <span className={cn('rounded-full px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[10px]', activeCategory === 'all' ? 'bg-white/15' : 'bg-[#f0e8d8]')}>
              {products.length}
            </span>
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(String(category.id))}
              className={cn(
                'shrink-0 inline-flex items-center gap-1 sm:gap-2 rounded-full border px-2.5 sm:px-4 py-1 sm:py-2 text-[10px] sm:text-xs font-black transition-colors',
                activeCategory === String(category.id)
                  ? 'bg-[#8B4513] border-[#8B4513] text-white'
                  : 'bg-white border-[#8B4513]/12 text-[#5c3a22] hover:border-[#D4A017]'
              )}
            >
              <img src={category.image || ''} alt="" className="w-4 h-4 sm:w-6 sm:h-6 rounded-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              {category.name}
              <span className={cn('rounded-full px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[10px]', activeCategory === String(category.id) ? 'bg-white/15' : 'bg-[#f0e8d8]')}>
                {category.count || category.productCount || 0}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-end justify-between gap-4 mt-3 sm:mt-5 mb-3 sm:mb-5">
          <div>
            <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.18em] text-[#D4A017]">
              {activeCategory === 'all' ? 'All Categories' : categories.find((category) => String(category.id) === activeCategory)?.name}
            </p>
            <h2 className="text-sm sm:text-3xl font-black text-[#24160c]">{filtered.length} Products</h2>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-[#7b6a58]">
            <Filter size={14} /> From our catalog
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-5">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#8B4513]/10 p-8 sm:p-10 text-center shadow-sm">
            <Search size={32} className="mx-auto text-[#D4A017] mb-3 sm:mb-4" />
            <h2 className="text-base sm:text-xl font-black text-[#24160c]">No products found</h2>
            <p className="text-xs sm:text-sm text-[#7b6a58] mt-1 sm:mt-2">Try another category or search term.</p>
          </div>
        )}
      </main>
      )}
    </div>
  );
}
