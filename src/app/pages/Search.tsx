import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, Search as SearchIcon, SlidersHorizontal, Star, X } from 'lucide-react';
import { categories, products } from '../data/mock';
import { ProductCard } from '../components/ProductCard';
import { cn } from '../lib/utils';

const suggestions = ['W180 Cashews', 'Kashmiri Walnuts', 'Medjool Dates', 'Turkish Figs', 'Cranberries'];
const weights = ['250g', '500g', '1kg', '2kg'];

export function Search() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(params.get('category') || 'all');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [weight, setWeight] = useState('');
  const [rating, setRating] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => {
    return products.filter((product) => {
      const matchesQuery = !query.trim() || product.name.toLowerCase().includes(query.toLowerCase()) || product.category.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === 'all' || product.categoryId === category;
      const matchesPrice = product.price <= maxPrice;
      const matchesWeight = !weight || product.weights?.includes(weight);
      const matchesRating = !rating || product.rating >= rating;
      return matchesQuery && matchesCategory && matchesPrice && matchesWeight && matchesRating;
    });
  }, [query, category, maxPrice, weight, rating]);

  const clearFilters = () => {
    setCategory('all');
    setMaxPrice(2000);
    setWeight('');
    setRating(0);
  };

  return (
    <div className="bg-[#FFFDF7] min-h-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="flex items-center gap-2.5 sm:gap-3 mb-4 sm:mb-6">
          <button onClick={() => navigate(-1)} className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-[#8B4513]/10 flex items-center justify-center text-[#8B4513] shrink-0" aria-label="Back">
            <ArrowLeft size={20} />
          </button>
          <div className="relative flex-1">
            <SearchIcon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B4513]" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dry fruits, nuts, gift boxes..."
              className="w-full rounded-full border border-[#8B4513]/15 bg-white py-2.5 sm:py-3.5 pl-10 pr-10 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40 shadow-sm"
            />
            {query && <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#7b6a58]"><X size={18} /></button>}
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#8B4513] text-white flex items-center justify-center shrink-0" aria-label="Filters">
            <SlidersHorizontal size={20} />
          </button>
        </div>

        <div className="flex gap-2 mb-5 sm:mb-6 overflow-x-auto no-scrollbar">
          {suggestions.map((item) => (
            <button key={item} onClick={() => setQuery(item)} className="rounded-full bg-white border border-[#8B4513]/10 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#5c3a22] hover:border-[#8B4513] whitespace-nowrap">
              {item}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
          <aside className={cn('bg-white rounded-[28px] border border-[#8B4513]/10 p-5 shadow-sm h-fit lg:block', showFilters ? 'block' : 'hidden')}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-black text-xl">Filters</h2>
              <button onClick={clearFilters} className="text-sm font-black text-[#8B4513]">Clear</button>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="font-black text-sm mb-3">Product Categories</h3>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <button key={cat.id} onClick={() => setCategory(cat.id)} className={cn('w-full text-left rounded-2xl px-3 py-2.5 text-sm font-bold border flex items-center gap-2.5', category === cat.id ? 'bg-[#8B4513] text-white border-[#8B4513]' : 'bg-[#FFFDF7] border-[#8B4513]/10 text-[#5c3a22]')}>
                      <img src={cat.image} alt="" className="w-7 h-7 rounded-lg object-cover shrink-0" />
                      <span className="flex-1">{cat.name}</span>
                      <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full', category === cat.id ? 'bg-white/20 text-white' : 'bg-[#f0e8d8] text-[#6f5a48]')}>{cat.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-black text-sm mb-3">Price Filter</h3>
                <input type="range" min="300" max="2000" step="50" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-[#8B4513]" />
                <p className="text-sm text-[#6f5a48] mt-2">Up to ₹{maxPrice.toLocaleString('en-IN')}</p>
              </div>

              <div>
                <h3 className="font-black text-sm mb-3">Weight Filter</h3>
                <div className="grid grid-cols-2 gap-2">
                  {weights.map((item) => (
                    <button key={item} onClick={() => setWeight(weight === item ? '' : item)} className={cn('rounded-2xl px-3 py-2 text-sm font-bold border', weight === item ? 'bg-[#D4A017] text-[#24160c] border-[#D4A017]' : 'bg-[#FFFDF7] border-[#8B4513]/10')}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-black text-sm mb-3">Ratings Filter</h3>
                <div className="space-y-2">
                  {[4.5, 4, 3.5].map((value) => (
                    <button key={value} onClick={() => setRating(rating === value ? 0 : value)} className={cn('w-full rounded-2xl px-4 py-3 text-sm font-bold border flex items-center gap-2', rating === value ? 'bg-[#4CAF50] text-white border-[#4CAF50]' : 'bg-[#FFFDF7] border-[#8B4513]/10')}>
                      <Star size={15} className="fill-current" /> {value}+ rating
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <main>
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.18em] text-[#D4A017]">Shop collection</p>
                <h1 className="text-2xl sm:text-3xl font-black">{results.length} Products Found</h1>
              </div>
            </div>

            {results.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
                {results.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            ) : (
              <div className="bg-white rounded-[32px] border border-[#8B4513]/10 p-10 text-center">
                <SearchIcon size={44} className="mx-auto text-[#D4A017] mb-4" />
                <h2 className="text-2xl font-black">No products found</h2>
                <p className="text-[#6f5a48] mt-2">Try a different category, price, weight, or rating filter.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
