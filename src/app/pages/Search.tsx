import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, Search as SearchIcon, SlidersHorizontal, Star, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { cn } from '../lib/utils';
import { useCatalog } from '../hooks/useCatalog';

const defaultWeights = ['250g', '500g', '1kg', '2kg'];

export function Search() {
  const navigate = useNavigate();
  const { products, categories, loading } = useCatalog();
  const [params] = useSearchParams();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(params.get('category') || 'all');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [weight, setWeight] = useState('');
  const [rating, setRating] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const suggestions = useMemo(() =>
    products.slice(0, 5).map(p => p.name),
    [products]
  );

  const dynamicWeights = useMemo(() => {
    const weightSet = new Set<string>();
    products.forEach(p => {
      if (p.weight) weightSet.add(p.weight);
      if (p.weights && Array.isArray(p.weights)) {
        p.weights.forEach((w: any) => {
          if (typeof w === 'string') weightSet.add(w);
          else if (w?.weight) weightSet.add(w.weight);
        });
      }
    });
    const sorted = Array.from(weightSet).sort((a, b) => {
      const numA = parseFloat(a);
      const numB = parseFloat(b);
      return numA - numB;
    });
    return sorted.length > 0 ? sorted : defaultWeights;
  }, [products]);

  const results = useMemo(() => {
    return products.filter((product) => {
      const matchesQuery = !query.trim() || product.name.toLowerCase().includes(query.toLowerCase()) || product.category.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === 'all' || String(product.categoryId) === category;
      const matchesPrice = product.price <= maxPrice;
      const matchesWeight = !weight || product.weight === weight || (product.weights && Array.isArray(product.weights) && product.weights.some((w: any) => (typeof w === 'string' ? w : w.weight) === weight));
      const matchesRating = !rating || product.rating >= rating;
      return matchesQuery && matchesCategory && matchesPrice && matchesWeight && matchesRating;
    });
  }, [query, category, maxPrice, weight, rating, products]);

  const clearFilters = () => {
    setCategory('all');
    setMaxPrice(2000);
    setWeight('');
    setRating(0);
  };

  return (
    <div className="bg-[#FFFDF7] min-h-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-8">
        <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-6">
          <button onClick={() => navigate(-1)} className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white border border-[#8B4513]/10 flex items-center justify-center text-[#8B4513] shrink-0" aria-label="Back">
            <ArrowLeft size={16} />
          </button>
          <div className="relative flex-1">
            <SearchIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B4513]" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dry fruits, nuts, gift boxes..."
              className="w-full rounded-full border border-[#8B4513]/15 bg-white py-2 sm:py-3.5 pl-9 pr-9 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40 shadow-sm"
            />
            {query && <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7b6a58]"><X size={15} /></button>}
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-[#8B4513] text-white flex items-center justify-center shrink-0" aria-label="Filters">
            <SlidersHorizontal size={16} />
          </button>
        </div>

        <div className="flex gap-1.5 sm:gap-2 mb-3 sm:mb-6 overflow-x-auto no-scrollbar">
          {suggestions.map((item) => (
            <button key={item} onClick={() => setQuery(item)} className="rounded-full bg-white border border-[#8B4513]/10 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-sm font-bold text-[#5c3a22] hover:border-[#8B4513] whitespace-nowrap">
              {item}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-4 sm:gap-6">
          <aside className={cn('bg-white rounded-2xl sm:rounded-[28px] border border-[#8B4513]/10 p-3 sm:p-5 shadow-sm h-fit lg:block', showFilters ? 'block' : 'hidden')}>
            <div className="flex items-center justify-between mb-3 sm:mb-5">
              <h2 className="font-black text-base sm:text-xl">Filters</h2>
              <button onClick={clearFilters} className="text-xs sm:text-sm font-black text-[#8B4513]">Clear</button>
            </div>
            <div className="space-y-4 sm:space-y-6">
              <div>
                <h3 className="font-black text-xs sm:text-sm mb-2 sm:mb-3">Product Categories</h3>
                <div className="space-y-1.5 sm:space-y-2">
                  {categories.map((cat) => (
                    <button key={cat.id} onClick={() => setCategory(cat.id)} className={cn('w-full text-left rounded-xl sm:rounded-2xl px-2.5 sm:px-3 py-2 sm:py-2.5 text-xs sm:text-sm font-bold border flex items-center gap-2 sm:gap-2.5', category === cat.id ? 'bg-[#8B4513] text-white border-[#8B4513]' : 'bg-[#FFFDF7] border-[#8B4513]/10 text-[#5c3a22]')}>
                      {cat.image ? (
                        <img src={cat.image} alt="" className="w-5 h-5 sm:w-7 sm:h-7 rounded-lg object-cover shrink-0" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; const p = (e.target as HTMLImageElement).parentElement; if (p) { p.innerHTML = `<span class="w-5 h-5 sm:w-7 sm:h-7 rounded-lg shrink-0 bg-[#f8f0df] flex items-center justify-center text-[8px] sm:text-[10px] font-black text-[#8B4513]">${cat.name.charAt(0)}</span>`; } }} />
                      ) : (
                        <span className="w-5 h-5 sm:w-7 sm:h-7 rounded-lg shrink-0 bg-[#f8f0df] flex items-center justify-center text-[8px] sm:text-[10px] font-black text-[#8B4513]">{cat.name.charAt(0)}</span>
                      )}
                      <span className="flex-1">{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-black text-xs sm:text-sm mb-2 sm:mb-3">Price Filter</h3>
                <input type="range" min="300" max="2000" step="50" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-[#8B4513]" />
                <p className="text-xs sm:text-sm text-[#6f5a48] mt-1 sm:mt-2">Up to ₹{maxPrice.toLocaleString('en-IN')}</p>
              </div>

              <div>
                <h3 className="font-black text-xs sm:text-sm mb-2 sm:mb-3">Weight Filter</h3>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  {dynamicWeights.map((item) => (
                    <button key={item} onClick={() => setWeight(weight === item ? '' : item)} className={cn('rounded-xl sm:rounded-2xl px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-bold border', weight === item ? 'bg-[#D4A017] text-[#24160c] border-[#D4A017]' : 'bg-[#FFFDF7] border-[#8B4513]/10')}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-black text-xs sm:text-sm mb-2 sm:mb-3">Ratings Filter</h3>
                <div className="space-y-1.5 sm:space-y-2">
                  {[4.5, 4, 3.5].map((value) => (
                    <button key={value} onClick={() => setRating(rating === value ? 0 : value)} className={cn('w-full rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-bold border flex items-center gap-1.5 sm:gap-2', rating === value ? 'bg-[#4CAF50] text-white border-[#4CAF50]' : 'bg-[#FFFDF7] border-[#8B4513]/10')}>
                      <Star size={12} className="fill-current" /> {value}+ rating
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <main>
            <div className="flex items-end justify-between gap-4 mb-3 sm:mb-5">
              <div>
                <p className="text-[10px] sm:text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">Shop collection</p>
                <h1 className="text-lg sm:text-3xl font-black">{loading ? 'Loading...' : `${results.length} Products Found`}</h1>
              </div>
            </div>

            {loading ? (
              <div className="py-12 sm:py-20 flex justify-center">
                <div className="w-8 h-8 sm:w-9 sm:h-9 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : results.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-2 sm:gap-5">
                {results.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            ) : (
              <div className="bg-white rounded-2xl sm:rounded-[32px] border border-[#8B4513]/10 p-6 sm:p-10 text-center">
                <SearchIcon size={32} className="mx-auto text-[#D4A017] mb-3 sm:mb-4" />
                <h2 className="text-lg sm:text-2xl font-black">No products found</h2>
                <p className="text-xs sm:text-sm text-[#6f5a48] mt-1 sm:mt-2">Try a different category, price, weight, or rating filter.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
