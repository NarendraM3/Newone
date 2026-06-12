import { useEffect, useMemo, useState } from 'react';
import { Edit3, ImagePlus, Plus, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../services/adminService';
import { cn } from '../lib/utils';

const emptyForm = {
  name: '',
  category: '',
  description: '',
  price: '',
  originalPrice: '',
  stock: '0',
  image: '',
  imageData: '',
  imageFileName: '',
  imageMimeType: '',
  rating: '0',
  featured: false,
  weight: '',
  discount: '',
  status: 'active',
};

function stockLabel(stockStatus: string) {
  if (stockStatus === 'out_of_stock') return 'Out Of Stock';
  if (stockStatus === 'low_stock') return 'Low Stock';
  return 'In Stock';
}

export function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchProducts = () => {
    setLoading(true);
    adminService.getProducts({ limit: 200, search, status })
      .then(res => setProducts(res.data.products || []))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = window.setTimeout(fetchProducts, 250);
    return () => window.clearTimeout(timer);
  }, [search, status]);

  const [imgPreviewError, setImgPreviewError] = useState(false);
  const previewImage = useMemo(() => form.imageData || form.image.trim(), [form.image, form.imageData]);

  const openCreate = () => {
    setForm(emptyForm);
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (product: any) => {
    setForm({
      name: product.name || '',
      category: String(product.categoryId || product.category?._id || ''),
      description: product.description || '',
      price: String(product.price ?? ''),
      originalPrice: String(product.originalPrice ?? product.price ?? ''),
      stock: String(product.stockQuantity ?? product.stock ?? 0),
      image: product.image || product.images?.[0] || '',
      imageData: '',
      imageFileName: '',
      imageMimeType: '',
      rating: String(product.rating ?? 0),
      featured: Boolean(product.featured),
      weight: product.weight || '',
      discount: product.discount || '',
      status: product.status || (product.isActive ? 'active' : 'inactive'),
    });
    setEditing(product);
    setShowForm(true);
  };

  const handleImageFile = (file?: File) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Upload JPG, JPEG, PNG or WEBP images only');
      return;
    }
    setImgPreviewError(false);
    const reader = new FileReader();
    reader.onload = () => {
      setForm(prev => ({
        ...prev,
        imageData: String(reader.result || ''),
        imageFileName: file.name,
        imageMimeType: file.type,
      }));
    };
    reader.readAsDataURL(file);
  };

  const save = async () => {
    const missing = [];
    if (!form.name) missing.push('Product Name');
    if (!form.description) missing.push('Description');
    if (!form.category) missing.push('Category');
    if (!form.price) missing.push('Price');
    if (!form.originalPrice) missing.push('Original Price');
    if (!previewImage) missing.push('Product Image');

    if (missing.length > 0) {
      toast.error(`Missing required fields: ${missing.join(', ')}`);
      return;
    }

    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice),
      stock: Number(form.stock || 0),
      image: form.image.trim(),
      imageData: form.imageData,
      imageFileName: form.imageFileName,
      imageMimeType: form.imageMimeType,
      rating: Number(form.rating || 0),
      featured: Boolean(form.featured),
      weight: form.weight,
      discount: form.discount,
      status: form.status,
    };

    try {
      if (editing) {
        await adminService.updateProduct(editing.id || editing._id, payload);
        toast.success('Product updated across the storefront');
      } else {
        await adminService.createProduct(payload);
        toast.success('Product added to the shared catalog');
      }
      setShowForm(false);
      fetchProducts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
  };

  const remove = async (product: any) => {
    if (!confirm(`Delete ${product.name}?`)) return;
    try {
      await adminService.deleteProduct(product.id || product._id);
      toast.success('Product removed from user website');
      fetchProducts();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#FFFDF7] drop-shadow">Product Management</h1>
          <p className="text-sm text-white/80 mt-1">Changes update the same products shown on the user website</p>
        </div>
        <button onClick={openCreate} className="min-h-11 px-4 rounded-full bg-[#D4A017] text-[#24160c] text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-black/20">
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-2xl p-3 flex flex-col sm:flex-row gap-3 shadow-sm">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B4513]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products" className="w-full min-h-11 rounded-full bg-[#FFFDF7] pl-10 pr-3 text-sm outline-none" />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="min-h-11 rounded-full bg-[#FFFDF7] px-3 text-sm font-semibold outline-none">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center"><div className="w-8 h-8 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" /></div>
        ) : products.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#7b6a58]">No products found</p>
        ) : (
          <div className="divide-y divide-[#8B4513]/10">
            {products.map(product => (
              <div key={product.id || product._id} className="p-4 grid gap-3 md:grid-cols-[72px_1fr_auto] md:items-center">
                <div className="w-16 h-16 rounded-2xl bg-[#f8f0df] overflow-hidden">
                  {product.images?.[0] ? <img src={product.images[0]} alt="" className="w-full h-full object-cover" /> : null}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-black text-[#24160c] truncate">{product.name}</h2>
                    <span className={cn(
                      'text-[11px] font-black px-2 py-1 rounded-full',
                      product.stockStatus === 'out_of_stock' ? 'bg-red-50 text-red-600' :
                        product.stockStatus === 'low_stock' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                    )}>
                      {stockLabel(product.stockStatus)}
                    </span>
                    <span className="text-[11px] font-black px-2 py-1 rounded-full bg-[#f8f0df] text-[#6f5a48] capitalize">{product.status}</span>
                  </div>
                  <p className="text-sm text-[#6f5a48] mt-1">
                    Rs {Number(product.price).toLocaleString('en-IN')} - Stock {product.stockQuantity ?? product.stock} - {product.weight || 'No weight'}
                  </p>
                  <p className="text-xs text-[#9a8c7f] truncate">{product.category?.name || `Category ${product.categoryId || '-'}`}</p>
                </div>
                <div className="flex md:flex-col gap-2">
                  <button onClick={() => openEdit(product)} className="flex-1 md:flex-none min-h-10 px-3 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center gap-2 text-xs font-bold">
                    <Edit3 size={15} />
                    Edit
                  </button>
                  <button onClick={() => remove(product)} className="flex-1 md:flex-none min-h-10 px-3 rounded-full bg-red-50 text-red-600 flex items-center justify-center gap-2 text-xs font-bold">
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-[#24160c]">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setShowForm(false)} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center"><X size={18} /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                ['Product Name', 'name'],
                ['Category ID', 'category'],
                ['Price', 'price'],
                ['Original Price', 'originalPrice'],
                ['Discount', 'discount'],
                ['Stock', 'stock'],
                ['Rating', 'rating'],
                ['Weight', 'weight'],
              ].map(([label, key]) => (
                <label key={key} className="block">
                  <span className="text-xs font-bold text-[#7b6a58] uppercase">{label}</span>
                  <input value={(form as any)[key]} onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))} className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none" />
                </label>
              ))}
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Status</span>
                <select value={form.status} onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))} className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>
              <label className="flex items-center gap-3 rounded-xl bg-[#FFFDF7] px-3 min-h-11 mt-5">
                <input type="checkbox" checked={form.featured} onChange={e => setForm(prev => ({ ...prev, featured: e.target.checked }))} className="accent-[#8B4513]" />
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Featured Product</span>
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Description</span>
                <textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} rows={3} className="mt-1 w-full rounded-xl bg-[#FFFDF7] px-3 py-3 text-sm outline-none resize-none" />
              </label>
                <div className="sm:col-span-2 grid sm:grid-cols-[160px_1fr] gap-3">
                  <div className="h-40 rounded-xl bg-[#FFFDF7] border border-[#8B4513]/10 overflow-hidden flex items-center justify-center">
                    {previewImage && !imgPreviewError ? (
                      <img src={previewImage} alt="Product preview" onError={() => setImgPreviewError(true)} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center p-4">
                        <ImagePlus size={32} className="text-[#c9b9a6] mx-auto" />
                        <p className="text-[10px] text-[#9a8c7f] mt-1">No image</p>
                      </div>
                    )}
                  </div>
                <div className="space-y-3">
                  <label className="block">
                    <span className="text-xs font-bold text-[#7b6a58] uppercase">Local Image Upload</span>
                    <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={e => handleImageFile(e.target.files?.[0])} className="mt-1 w-full rounded-xl bg-[#FFFDF7] px-3 py-3 text-sm outline-none" />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-[#7b6a58] uppercase">Image URL</span>
                    <input value={form.image} onChange={e => { setForm(prev => ({ ...prev, image: e.target.value, imageData: '', imageFileName: '', imageMimeType: '' })); setImgPreviewError(false); }} placeholder="https://example.com/product.jpg" className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none" />
                  </label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="flex-1 min-h-12 rounded-full bg-[#f8f0df] text-[#6f5a48] font-bold">Cancel</button>
              <button onClick={save} className="flex-1 min-h-12 rounded-full bg-[#8B4513] text-white font-bold">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
