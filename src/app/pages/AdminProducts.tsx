import { useEffect, useMemo, useState } from 'react';
import { Database, Edit3, FileSpreadsheet, ImagePlus, Plus, Search, Table2, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../services/adminService';
import { cn } from '../lib/utils';
import { BulkProductEntry } from './BulkProductEntry';
import { ExcelUpload } from './ExcelUpload';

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
  weights: [{ weight: '', price: '', originalPrice: '', stock: '0' }],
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
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showOptionPicker, setShowOptionPicker] = useState(false);
  const [showBulkEntry, setShowBulkEntry] = useState(false);
  const [showExcelUpload, setShowExcelUpload] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const notifyCatalogRefresh = () => {
    window.dispatchEvent(new Event('catalog:refresh'));
  };

  const fetchProducts = () => {
    setLoading(true);
    adminService.getProducts({ limit: 200, search, status: statusFilter })
      .then(res => setProducts(res.data.products || []))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = window.setTimeout(fetchProducts, 250);
    return () => window.clearTimeout(timer);
  }, [search, statusFilter]);

  const [imgPreviewError, setImgPreviewError] = useState(false);
  const previewImage = useMemo(() => form.imageData || form.image.trim(), [form.image, form.imageData]);

  const addWeightRow = () => {
    setForm(prev => ({ ...prev, weights: [...prev.weights, { weight: '', price: '', originalPrice: '', stock: '0' }] }));
  };

  const removeWeightRow = (index: number) => {
    setForm(prev => ({ ...prev, weights: prev.weights.filter((_, i) => i !== index) }));
  };

  const updateWeightRow = (index: number, field: string, value: string) => {
    setForm(prev => {
      const weights = [...prev.weights];
      weights[index] = { ...weights[index], [field]: value };
      return { ...prev, weights };
    });
  };

  useEffect(() => {
    adminService.getCategories()
      .then(res => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditing(null);
    setUploadedFiles([]);
    setShowForm(true);
  };

  const openEdit = (product: any) => {
    const catId = product.categoryId
      || (typeof product.category === 'object' && product.category ? product.category.id || product.category._id : '')
      || '';
    const productWeights = (product.weights && product.weights.length > 0)
      ? product.weights.map((w: any) => ({
          weight: w.weight || '',
          price: String(w.price ?? ''),
          originalPrice: String(w.originalPrice ?? ''),
          stock: String(w.stock ?? 0),
        }))
      : [{ weight: product.weight || '', price: String(product.price ?? ''), originalPrice: String(product.originalPrice ?? product.price ?? ''), stock: String(product.stockQuantity ?? product.stock ?? 0) }];

    setForm({
      name: product.name || '',
      category: String(catId),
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
      weights: productWeights,
      discount: product.discount || '',
      status: product.status || (product.isActive ? 'active' : 'inactive'),
    });
    setEditing(product);
    setUploadedFiles([]);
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
    setUploadedFiles([file]);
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

    if (missing.length > 0) {
      toast.error(`Missing required fields: ${missing.join(', ')}`);
      return;
    }

    const payload: any = {
      name: form.name,
      description: form.description,
      category: form.category,
      price: String(form.price),
      originalPrice: form.originalPrice ? String(form.originalPrice) : '',
      stock: String(form.stock || 0),
      image: form.image.trim(),
      rating: String(form.rating || 0),
      featured: form.featured,
      weight: form.weight || (form.weights[0]?.weight || ''),
      discount: form.discount,
      status: form.status,
      weights: form.weights.filter(w => w.weight.trim()).map(w => ({
        weight: w.weight.trim(),
        price: w.price || form.price,
        originalPrice: w.originalPrice || form.originalPrice || '',
        stock: w.stock || form.stock || 0,
      })),
    };

    if (form.imageData) {
      payload.imageData = form.imageData;
      payload.imageFileName = form.imageFileName;
      payload.imageMimeType = form.imageMimeType;
    }

    const hasFileUpload = uploadedFiles.length > 0;

    try {
      if (editing) {
        await adminService.updateProduct(editing.id || editing._id, payload, hasFileUpload ? uploadedFiles : undefined);
        toast.success('Product updated');
      } else {
        await adminService.createProduct(payload, hasFileUpload ? uploadedFiles : undefined);
        toast.success('Product created');
      }
      setShowForm(false);
      setUploadedFiles([]);
      fetchProducts();
      notifyCatalogRefresh();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to save product';
      toast.error(msg);
    }
  };

  const remove = async (product: any) => {
    if (!confirm(`Delete ${product.name}?`)) return;
    try {
      const res = await adminService.deleteProduct(product.id || product._id);
      toast.success(res.data.message || 'Product deleted');
      setSelectedProducts(prev => prev.filter(pid => pid !== (product.id || product._id)));
      fetchProducts();
      notifyCatalogRefresh();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedProducts(prev =>
      prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map(p => p.id || p._id));
    }
  };

  const bulkDelete = async () => {
    if (selectedProducts.length === 0) return;
    if (!confirm(`Delete ${selectedProducts.length} selected product(s)?`)) return;
    try {
      const res = await adminService.bulkDeleteProducts(selectedProducts);
      toast.success(res.data.message || `${selectedProducts.length} product(s) deleted`);
      setSelectedProducts([]);
      fetchProducts();
      notifyCatalogRefresh();
    } catch {
      toast.error('Failed to delete products');
    }
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-[#FFFDF7] drop-shadow">Product Management</h1>
          <p className="text-xs text-white/70">Changes update the same products shown on the user website</p>
        </div>
        <div className="relative">
          <button onClick={() => setShowOptionPicker(true)} className="min-h-9 px-3 rounded-full bg-[#D4A017] text-[#24160c] text-sm font-black flex items-center justify-center gap-1.5 shadow-lg shadow-black/20">
            <Plus size={16} />
            Add Product
          </button>
        </div>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-xl p-2 flex flex-col sm:flex-row gap-2 shadow-sm">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B4513]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products" className="w-full min-h-9 rounded-full bg-[#FFFDF7] pl-9 pr-3 text-xs outline-none" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="min-h-9 rounded-full bg-[#FFFDF7] px-3 text-sm font-semibold outline-none">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="flex items-center justify-between min-h-10">
        <button
          onClick={bulkDelete}
          disabled={selectedProducts.length === 0}
          className={cn(
            'min-h-9 px-4 rounded-full text-xs font-black flex items-center gap-1.5 transition-colors',
            selectedProducts.length > 0
              ? 'bg-red-600 text-white shadow-sm hover:bg-red-700'
              : 'bg-[#f8f0df] text-[#b8a798] cursor-not-allowed'
          )}
        >
          <Trash2 size={14} />
          Delete Selected {selectedProducts.length > 0 && `(${selectedProducts.length})`}
        </button>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 flex justify-center"><div className="w-6 h-6 border-3 border-[#8B4513] border-t-transparent rounded-full animate-spin" /></div>
        ) : products.length === 0 ? (
          <p className="p-6 text-center text-xs text-[#7b6a58]">No products found</p>
        ) : (
          <div className="divide-y divide-[#8B4513]/10">
            <div className="p-2.5 grid gap-2 md:grid-cols-[auto_56px_1fr_auto] md:items-center">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={products.length > 0 && selectedProducts.length === products.length}
                  onChange={toggleSelectAll}
                  className="accent-[#8B4513] w-4 h-4"
                />
              </div>
              <div />
              <div className="text-[10px] font-bold text-[#7b6a58] uppercase tracking-wide">Select All</div>
              <div />
            </div>
            {products.map(product => {
              const pid = product.id || product._id;
              return (
              <div key={pid} className="p-2.5 grid gap-2 md:grid-cols-[auto_56px_1fr_auto] md:items-center">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedProducts.includes(pid)}
                    onChange={() => toggleSelect(pid)}
                    className="accent-[#8B4513] w-4 h-4"
                  />
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#f8f0df] overflow-hidden shrink-0">
                  {product.images?.[0] ? <img src={product.images[0]} alt="" className="w-full h-full object-cover" /> : null}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="font-black text-[#24160c] truncate text-sm">{product.name}</h2>
                    <span className={cn(
                      'text-[10px] font-black px-1.5 py-0.5 rounded-full',
                      product.stockStatus === 'out_of_stock' ? 'bg-red-50 text-red-600' :
                        product.stockStatus === 'low_stock' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                    )}>
                      {stockLabel(product.stockStatus)}
                    </span>
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-[#f8f0df] text-[#6f5a48] capitalize">{product.status}</span>
                  </div>
                  <p className="text-xs text-[#6f5a48]">
                    Rs {Number(product.price).toLocaleString('en-IN')} · Stock {product.stockQuantity ?? product.stock} · {product.weight || 'No weight'}
                  </p>
                  <p className="text-[11px] text-[#9a8c7f] truncate">{product.category?.name || `Category ${product.categoryId || '-'}`}</p>
                </div>
                <div className="flex md:flex-col gap-1.5">
                  <button onClick={() => openEdit(product)} className="flex-1 md:flex-none min-h-8 px-2.5 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center gap-1.5 text-[11px] font-bold">
                    <Edit3 size={13} />
                    Edit
                  </button>
                  <button onClick={() => remove(product)} className="flex-1 md:flex-none min-h-8 px-2.5 rounded-full bg-red-50 text-red-600 flex items-center justify-center gap-1.5 text-[11px] font-bold">
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {showOptionPicker && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="w-full sm:max-w-lg max-h-[92vh] bg-white rounded-t-2xl sm:rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-[#24160c]">Add Product</h2>
              <button onClick={() => setShowOptionPicker(false)} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center"><X size={18} /></button>
            </div>
            <p className="text-xs text-[#7b6a58] mb-4">Choose how you want to add products</p>
            <div className="grid gap-3">
              <button onClick={() => { setShowOptionPicker(false); openCreate(); }} className="flex items-start gap-4 p-4 rounded-xl bg-[#FFFDF7] border border-[#8B4513]/10 hover:border-[#D4A017] hover:shadow-md transition-all text-left">
                <div className="w-10 h-10 rounded-xl bg-[#D4A017]/10 flex items-center justify-center shrink-0"><Database size={20} className="text-[#D4A017]" /></div>
                <div>
                  <p className="font-black text-sm text-[#24160c]">Single Product Entry</p>
                  <p className="text-xs text-[#7b6a58] mt-0.5">Add one product with full details, weights, and images</p>
                </div>
              </button>
              <button onClick={() => { setShowOptionPicker(false); setShowBulkEntry(true); }} className="flex items-start gap-4 p-4 rounded-xl bg-[#FFFDF7] border border-[#8B4513]/10 hover:border-[#D4A017] hover:shadow-md transition-all text-left">
                <div className="w-10 h-10 rounded-xl bg-[#D4A017]/10 flex items-center justify-center shrink-0"><Table2 size={20} className="text-[#D4A017]" /></div>
                <div>
                  <p className="font-black text-sm text-[#24160c]">Bulk Product Entry</p>
                  <p className="text-xs text-[#7b6a58] mt-0.5">Add multiple products at once in a table grid</p>
                </div>
              </button>
              <button onClick={() => { setShowOptionPicker(false); setShowExcelUpload(true); }} className="flex items-start gap-4 p-4 rounded-xl bg-[#FFFDF7] border border-[#8B4513]/10 hover:border-[#D4A017] hover:shadow-md transition-all text-left">
                <div className="w-10 h-10 rounded-xl bg-[#D4A017]/10 flex items-center justify-center shrink-0"><Upload size={20} className="text-[#D4A017]" /></div>
                <div>
                  <p className="font-black text-sm text-[#24160c]">Excel Upload</p>
                  <p className="text-xs text-[#7b6a58] mt-0.5">Upload .xlsx/.xls/.csv file to import products in bulk</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {showBulkEntry && (
        <BulkProductEntry
          categories={categories}
          onClose={() => { setShowBulkEntry(false); fetchProducts(); notifyCatalogRefresh(); }}
          onSave={() => { setShowBulkEntry(false); fetchProducts(); notifyCatalogRefresh(); }}
        />
      )}

      {showExcelUpload && (
        <ExcelUpload
          onClose={() => { setShowExcelUpload(false); }}
          onSave={() => { setShowExcelUpload(false); fetchProducts(); notifyCatalogRefresh(); }}
        />
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-[#24160c]">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => { setShowForm(false); setUploadedFiles([]); }} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center"><X size={18} /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                ['Product Name', 'name'],
                ['Price', 'price'],
                ['Original Price', 'originalPrice'],
                ['Discount', 'discount'],
                ['Stock', 'stock'],
                ['Rating', 'rating'],
              ].map(([label, key]) => (
                <label key={key} className="block">
                  <span className="text-xs font-bold text-[#7b6a58] uppercase">{label}</span>
                  <input value={(form as any)[key]} onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))} className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none" />
                </label>
              ))}
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#7b6a58] uppercase">Product Weights</span>
                  <button type="button" onClick={addWeightRow} className="text-[10px] font-bold text-[#8B4513] hover:underline flex items-center gap-1">
                    <Plus size={12} /> Add Weight
                  </button>
                </div>
                {form.weights.map((w, i) => (
                  <div key={i} className="flex gap-2 mb-2 items-start">
                    <div className="flex-1 grid grid-cols-4 gap-1">
                      <input value={w.weight} onChange={e => updateWeightRow(i, 'weight', e.target.value)} placeholder="e.g. 250g" className="min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                      <input value={w.price} onChange={e => updateWeightRow(i, 'price', e.target.value)} placeholder="Price" className="min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                      <input value={w.originalPrice} onChange={e => updateWeightRow(i, 'originalPrice', e.target.value)} placeholder="Orig. Price" className="min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                      <input value={w.stock} onChange={e => updateWeightRow(i, 'stock', e.target.value)} placeholder="Stock" type="number" className="min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                    </div>
                    {form.weights.length > 1 && (
                      <button onClick={() => removeWeightRow(i)} className="min-h-9 px-2 rounded-lg bg-red-50 text-red-500 text-xs font-bold"><X size={14} /></button>
                    )}
                  </div>
                ))}
              </div>
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Category</span>
                <select value={form.category} onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))} className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none">
                  <option value="">Select category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </label>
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
                    <input value={form.image} onChange={e => { setForm(prev => ({ ...prev, image: e.target.value, imageData: '', imageFileName: '', imageMimeType: '' })); setImgPreviewError(false); setUploadedFiles([]); }} placeholder="https://example.com/product.jpg" className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none" />
                  </label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => { setShowForm(false); setUploadedFiles([]); }} className="flex-1 min-h-12 rounded-full bg-[#f8f0df] text-[#6f5a48] font-bold">Cancel</button>
              <button onClick={save} className="flex-1 min-h-12 rounded-full bg-[#8B4513] text-white font-bold">Save</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
