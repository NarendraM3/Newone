import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, ChevronLeft, ChevronRight, Leaf, Star, MapPin, Nut, Sparkles, Filter } from 'lucide-react';
import { cn } from '../lib/utils';
import { dryFruitsData, categoryColors, type DryFruitCategory, type DryFruitVariety } from '../data/dryFruitsData';

function VarietyCard({ variety, index }: { variety: DryFruitVariety; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className="group relative bg-gradient-to-br from-white to-amber-50/60 dark:from-gray-800 dark:to-gray-800/80 rounded-xl border border-amber-200/40 dark:border-gray-700/60 p-4 hover:shadow-lg hover:shadow-amber-200/20 dark:hover:shadow-amber-900/20 transition-all duration-300 hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100">{variety.name}</h4>
        <span className="shrink-0 text-[10px] font-medium text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700/60 px-2 py-0.5 rounded-full">{variety.origin}</span>
      </div>
      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-2 leading-relaxed line-clamp-2">{variety.description}</p>
      <div className="flex flex-wrap gap-1.5 mt-2.5">
        {variety.characteristics.map((c) => (
          <span key={c} className="text-[9px] font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-full border border-amber-200/40 dark:border-amber-700/30">{c}</span>
        ))}
      </div>
    </motion.div>
  );
}

function DetailModal({
  category,
  onClose,
}: {
  category: DryFruitCategory;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 backdrop-blur-sm p-4 pt-8 pb-20"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 30 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-52 sm:h-64 overflow-hidden">
          <img src={category.image} alt={category.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 bg-black/40 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-colors"
          >
            <X size={16} />
          </button>
          <div className="absolute bottom-4 left-4 sm:left-6">
            <h2 className="text-2xl sm:text-3xl font-black text-white drop-shadow-lg">{category.name}</h2>
            <div className="flex items-center gap-2 mt-1.5">
              <MapPin size={12} className="text-amber-300" />
              <span className="text-xs text-white/80">{category.origin}</span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{category.description}</p>

          <div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Leaf size={14} className="text-green-600 dark:text-green-400" />
              Nutritional Benefits
            </h3>
            <div className="flex flex-wrap gap-2">
              {category.nutrition.map((n) => (
                <span key={n} className="text-[11px] font-semibold text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-full border border-green-200/40 dark:border-green-700/30">
                  {n}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Sparkles size={14} className="text-amber-500" />
              Health Benefits
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {category.benefits.map((b) => (
                <div key={b} className="flex items-center gap-2 text-[11px] text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/60 rounded-lg px-3 py-2">
                  <Star size={10} className="shrink-0 text-amber-500 fill-amber-500" />
                  {b}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Nut size={14} className="text-amber-700 dark:text-amber-400" />
              Varieties ({category.varieties.length})
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {category.varieties.map((v, i) => (
                <VarietyCard key={v.name} variety={v} index={i} />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function CatalogCard({
  category,
  index,
  onSelect,
}: {
  category: DryFruitCategory;
  index: number;
  onSelect: () => void;
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const colorClasses = categoryColors[category.id] || 'bg-gray-50 text-gray-800 border-gray-200';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
      onClick={onSelect}
      className="group cursor-pointer bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-xl hover:shadow-amber-200/10 dark:hover:shadow-amber-900/10 transition-all duration-300 flex flex-col"
    >
      <div className="relative h-44 sm:h-52 overflow-hidden bg-gray-100 dark:bg-gray-800">
        {!imgLoaded && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 animate-pulse" />
        )}
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          className={cn(
            'w-full h-full object-cover transition-all duration-500 group-hover:scale-105',
            imgLoaded ? 'opacity-100' : 'opacity-0'
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute top-3 left-3">
          <span className={cn('text-[10px] font-bold px-2.5 py-1 rounded-full border shadow-sm backdrop-blur-sm', colorClasses)}>
            {category.varieties.length} varieties
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-extrabold text-base text-gray-900 dark:text-gray-100">{category.name}</h3>
          <span className="text-[10px] text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 px-2 py-0.5 rounded-full shrink-0">{category.origin}</span>
        </div>
        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed line-clamp-2">{category.shortDescription}</p>

        <div className="mt-3 flex-1">
          <div className="flex flex-wrap gap-1.5">
            {category.nutrition.slice(0, 4).map((n) => (
              <span key={n} className="text-[8px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-1.5 py-0.5 rounded">{n}</span>
            ))}
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-50 dark:border-gray-800">
          <button
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            className="w-full text-center text-[11px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/40 py-2 rounded-xl transition-colors"
          >
            View {category.varieties.length} Varieties
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function DryFruitsCatalog() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<DryFruitCategory | null>(null);
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const filtered = useMemo(() => {
    let result = dryFruitsData;
    if (activeCategory) {
      result = result.filter((c) => c.id === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.varieties.some((v) => v.name.toLowerCase().includes(q)) ||
          c.shortDescription.toLowerCase().includes(q) ||
          c.origin.toLowerCase().includes(q)
      );
    }
    return result;
  }, [search, activeCategory]);

  const handleCloseModal = useCallback(() => setSelectedCategory(null), []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/30 to-white dark:from-gray-950 dark:to-gray-900">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-amber-900 via-amber-800 to-amber-900 dark:from-gray-950 dark:via-gray-900 dark:to-amber-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,160,23,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(139,69,19,0.2),transparent_50%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur rounded-full px-3 py-1 mb-4">
              <Sparkles size={12} className="text-amber-300" />
              <span className="text-[10px] font-semibold text-amber-200 tracking-wider uppercase">Premium Collection</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white drop-shadow-lg">
              Dry Fruits <span className="text-amber-300">&</span> Nuts Catalog
            </h1>
            <p className="mt-3 text-sm sm:text-base text-amber-100/80 max-w-xl mx-auto leading-relaxed">
              Discover our hand-picked collection of premium dry fruits, nuts, and seeds from the finest origins around the world.
            </p>
          </motion.div>

          {/* Search */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="max-w-lg mx-auto mt-8">
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-300/70" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, variety, or origin..."
                className="w-full bg-white/10 backdrop-blur border border-white/20 text-white placeholder:text-amber-200/50 rounded-2xl pl-11 pr-10 py-3 text-sm outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400/40 transition-all"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-300/50 hover:text-amber-200">
                  <X size={15} />
                </button>
              )}
            </div>
          </motion.div>

          {/* Category Filter */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-6">
            <div className="hidden sm:flex flex-wrap justify-center gap-2">
              <button
                onClick={() => setActiveCategory(null)}
                className={cn(
                  'text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200',
                  !activeCategory
                    ? 'bg-amber-400 text-amber-900 border-amber-400 shadow-md'
                    : 'bg-white/10 text-amber-100 border-white/20 hover:bg-white/20'
                )}
              >
                All Categories
              </button>
              {dryFruitsData.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                  className={cn(
                    'text-[11px] font-semibold px-4 py-2 rounded-full border transition-all duration-200',
                    activeCategory === cat.id
                      ? 'bg-amber-400 text-amber-900 border-amber-400 shadow-md'
                      : 'bg-white/10 text-amber-100 border-white/20 hover:bg-white/20'
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Mobile filter */}
            <div className="sm:hidden relative">
              <button
                onClick={() => setShowMobileFilter(!showMobileFilter)}
                className="w-full flex items-center justify-center gap-2 bg-white/10 backdrop-blur border border-white/20 text-amber-100 rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                <Filter size={14} />
                {activeCategory ? dryFruitsData.find((c) => c.id === activeCategory)?.name : 'All Categories'}
                <ChevronRight size={14} className={cn('transition-transform', showMobileFilter && 'rotate-90')} />
              </button>
              <AnimatePresence>
                {showMobileFilter && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="absolute top-full mt-1 left-0 right-0 bg-amber-900 dark:bg-gray-900 rounded-xl overflow-hidden shadow-xl z-20"
                  >
                    <div className="p-2 max-h-48 overflow-y-auto">
                      {dryFruitsData.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => { setActiveCategory(activeCategory === cat.id ? null : cat.id); setShowMobileFilter(false); }}
                          className={cn(
                            'w-full text-left text-xs font-medium px-3 py-2 rounded-lg transition-colors',
                            activeCategory === cat.id ? 'bg-amber-500/20 text-amber-200' : 'text-amber-100/70 hover:bg-white/10'
                          )}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">
            {filtered.length} {filtered.length === 1 ? 'Category' : 'Categories'}
          </h2>
          {activeCategory && (
            <button
              onClick={() => setActiveCategory(null)}
              className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 flex items-center gap-1"
            >
              <X size={12} /> Clear filter
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">No categories found</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Try a different search term</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((cat, i) => (
              <CatalogCard key={cat.id} category={cat} index={i} onSelect={() => setSelectedCategory(cat)} />
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedCategory && <DetailModal category={selectedCategory} onClose={handleCloseModal} />}
      </AnimatePresence>
    </div>
  );
}
