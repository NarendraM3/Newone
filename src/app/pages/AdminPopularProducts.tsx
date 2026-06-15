import { useEffect, useState } from 'react';
import { GripVertical, Search, Star, X } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../services/adminService';
import { normalizeProduct, getProductImage, formatINR } from '../lib/utils';

export function AdminPopularProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [popularIds, setPopularIds] = useState<Set<string>>(new Set());
  const [popularItems, setPopularItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const notifyCatalogRefresh = () => {
    window.dispatchEvent(new Event('catalog:refresh'));
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, settingsRes] = await Promise.all([
        adminService.getProducts({ limit: 200, status: 'active' }),
        adminService.getPopularSettings().catch(() => ({ data: { enabled: true } })),
      ]);
      const allProducts = (prodRes.data.products || []).map(normalizeProduct);
      setProducts(allProducts);
      setEnabled(settingsRes.data.enabled);

      const popular = allProducts.filter((p: any) => p.isPopular);
      popular.sort((a: any, b: any) => (a.popularOrder || 0) - (b.popularOrder || 0));
      setPopularItems(popular);
      setPopularIds(new Set(popular.map((p: any) => p.id)));
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    const handleRefresh = () => fetchData();
    window.addEventListener('catalog:refresh', handleRefresh);
    return () => window.removeEventListener('catalog:refresh', handleRefresh);
  }, []);

  const togglePopular = async (product: any) => {
    try {
      const res = await adminService.toggleProductPopular(product.id || product._id);
      const updated = normalizeProduct(res.data.product);
      toast.success(res.data.message);

      if (updated.isPopular) {
        setPopularItems(prev => [...prev, { ...updated, popularOrder: prev.length }]);
        setPopularIds(prev => new Set(prev).add(updated.id));
      } else {
        setPopularItems(prev => prev.filter(p => p.id !== updated.id));
        setPopularIds(prev => {
          const next = new Set(prev);
          next.delete(updated.id);
          return next;
        });
      }
      notifyCatalogRefresh();
    } catch {
      toast.error('Failed to toggle popular status');
    }
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= popularItems.length) return;
    const items = [...popularItems];
    [items[index], items[newIndex]] = [items[newIndex], items[index]];
    setPopularItems(items);
  };

  const saveOrder = async () => {
    setSaving(true);
    try {
      const items = popularItems.map((p, i) => ({ id: p.id || p._id, order: i }));
      await adminService.reorderPopularProducts(items);
      toast.success('Display order saved');
      notifyCatalogRefresh();
    } catch {
      toast.error('Failed to save order');
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async () => {
    const newEnabled = !enabled;
    try {
      await adminService.updatePopularSettings(newEnabled);
      setEnabled(newEnabled);
      toast.success(newEnabled ? 'Popular Products section enabled' : 'Popular Products section disabled');
      notifyCatalogRefresh();
    } catch {
      toast.error('Failed to update setting');
    }
  };

  const filteredProducts = products.filter((p: any) =>
    !popularIds.has(p.id) &&
    (p.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#FFFDF7] drop-shadow">Popular Products</h1>
          <p className="text-sm text-white/80 mt-1">Select products to feature in the Popular Products section on the homepage</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 text-white text-sm font-bold cursor-pointer select-none">
            <input type="checkbox" checked={enabled} onChange={toggleEnabled} className="accent-[#D4A017] w-4 h-4" />
            Section Enabled
          </label>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-8 h-8 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="bg-white/95 border border-white/40 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-3 border-b border-[#8B4513]/10">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B4513]" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search products to add..."
                  className="w-full min-h-11 rounded-full bg-[#FFFDF7] pl-10 pr-3 text-sm outline-none"
                />
              </div>
            </div>
            <div className="divide-y divide-[#8B4513]/10 max-h-[600px] overflow-y-auto">
              {filteredProducts.length === 0 ? (
                <p className="p-6 text-center text-sm text-[#7b6a58]">
                  {search ? 'No products match your search' : 'All products are already in popular'}
                </p>
              ) : filteredProducts.slice(0, 50).map((product: any) => (
                <div key={product.id} className="p-3 flex items-center gap-3 hover:bg-[#f8f0df]/50 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-[#f8f0df] overflow-hidden shrink-0">
                    {getProductImage(product) ? (
                      <img src={getProductImage(product)!} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#c9b9a6] font-bold">
                        {product.name?.charAt(0) || 'P'}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#24160c] text-sm truncate">{product.name}</p>
                    <p className="text-xs text-[#6f5a48]">{formatINR(product.price)}</p>
                  </div>
                  <button
                    onClick={() => togglePopular(product)}
                    className="shrink-0 w-9 h-9 rounded-full bg-[#f8f0df] text-[#8B4513] flex items-center justify-center hover:bg-[#D4A017] hover:text-white transition-all"
                    title="Add to popular"
                  >
                    <Star size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/95 border border-white/40 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-3 border-b border-[#8B4513]/10 flex items-center justify-between">
              <h2 className="font-black text-[#24160c] text-sm">
                Selected Products ({popularItems.length})
              </h2>
              <button
                onClick={saveOrder}
                disabled={saving}
                className="px-4 py-1.5 rounded-full bg-[#8B4513] text-white text-xs font-bold disabled:opacity-50 hover:bg-[#6f3610] transition-colors"
              >
                {saving ? 'Saving...' : 'Save Order'}
              </button>
            </div>
            <div className="divide-y divide-[#8B4513]/10 max-h-[600px] overflow-y-auto">
              {popularItems.length === 0 ? (
                <p className="p-6 text-center text-sm text-[#7b6a58]">
                  No products selected. Add products from the left panel.
                </p>
              ) : popularItems.map((product: any, index: number) => (
                <div key={product.id} className="p-3 flex items-center gap-3 group">
                  <div className="flex items-center gap-1 shrink-0">
                    <GripVertical size={14} className="text-[#c9b9a6] cursor-grab" />
                    <span className="text-[10px] font-bold text-[#9a8c7f] w-4 text-center">{index + 1}</span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#f8f0df] overflow-hidden shrink-0">
                    {getProductImage(product) ? (
                      <img src={getProductImage(product)!} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#c9b9a6] font-bold">
                        {product.name?.charAt(0) || 'P'}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#24160c] text-sm truncate">{product.name}</p>
                    <p className="text-xs text-[#6f5a48]">{formatINR(product.price)}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => moveItem(index, -1)}
                      disabled={index === 0}
                      className="w-7 h-7 rounded-full bg-[#f8f0df] text-[#8B4513] flex items-center justify-center text-xs font-bold disabled:opacity-30 hover:bg-[#e8dccc]"
                      title="Move up"
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => moveItem(index, 1)}
                      disabled={index === popularItems.length - 1}
                      className="w-7 h-7 rounded-full bg-[#f8f0df] text-[#8B4513] flex items-center justify-center text-xs font-bold disabled:opacity-30 hover:bg-[#e8dccc]"
                      title="Move down"
                    >
                      ▼
                    </button>
                    <button
                      onClick={() => togglePopular(product)}
                      className="w-7 h-7 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100"
                      title="Remove from popular"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
