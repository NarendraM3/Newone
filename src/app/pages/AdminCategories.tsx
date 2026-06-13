import { useEffect, useState } from 'react';
import { Edit3, ImagePlus, Plus, Search, Trash2, X, EyeOff, Eye, ArrowUp, ArrowDown } from 'lucide-react';
import { toast } from 'sonner';
import { categoryService } from '../services/categoryService';
import { resolveImageUrl } from '../lib/utils';

const emptyForm = {
  name: '',
  icon: '',
  image: '',
  imageData: '',
  imageFileName: '',
  imageMimeType: '',
  displayOrder: '0',
  isActive: true,
};

export function AdminCategories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const notifyCatalogRefresh = () => {
    window.dispatchEvent(new Event('catalog:refresh'));
  };

  const fetchCategories = () => {
    setLoading(true);
    categoryService.getCategories()
      .then(res => setCategories(res.data || []))
      .catch(() => toast.error('Failed to load categories'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const filtered = categories.filter(cat =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    const nextOrder = categories.length > 0
      ? String(Math.max(...categories.map(c => Number(c.displayOrder || 0))) + 1)
      : '1';
    setForm({ ...emptyForm, displayOrder: nextOrder });
    setEditing(null);
    setUploadedFiles([]);
    setShowForm(true);
  };

  const openEdit = (cat: any) => {
    setForm({
      name: cat.name || '',
      icon: cat.icon || '',
      image: cat.image || '',
      imageData: '',
      imageFileName: '',
      imageMimeType: '',
      displayOrder: String(cat.displayOrder ?? cat.display_order ?? 0),
      isActive: cat.isActive !== false,
    });
    setEditing(cat);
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
    if (!form.name.trim()) {
      toast.error('Category name is required');
      return;
    }

    const payload: any = {
      name: form.name.trim(),
      icon: form.icon || '',
      image: form.image.trim() || '',
      displayOrder: parseInt(form.displayOrder, 10) || 0,
      isActive: form.isActive,
    };

    if (form.imageData) {
      payload.imageData = form.imageData;
      payload.imageFileName = form.imageFileName;
      payload.imageMimeType = form.imageMimeType;
    }

    try {
      if (editing) {
        await categoryService.updateCategory(editing.id || editing._id, payload);
        toast.success('Category updated');
      } else {
        await categoryService.createCategory(payload);
        toast.success('Category created');
      }
      setShowForm(false);
      setUploadedFiles([]);
      fetchCategories();
      notifyCatalogRefresh();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to save category';
      toast.error(msg);
    }
  };

  const remove = async (cat: any) => {
    if (!confirm(`Delete "${cat.name}"? Associated products will be deactivated.`)) return;
    try {
      await categoryService.deleteCategory(cat.id || cat._id);
      toast.success('Category deleted');
      fetchCategories();
      notifyCatalogRefresh();
    } catch {
      toast.error('Failed to delete category');
    }
  };

  const toggleActive = async (cat: any) => {
    try {
      await categoryService.updateCategory(cat.id || cat._id, { isActive: !cat.isActive });
      toast.success(`Category ${cat.isActive ? 'disabled' : 'enabled'}`);
      fetchCategories();
      notifyCatalogRefresh();
    } catch {
      toast.error('Failed to update category');
    }
  };

  const moveOrder = (cat: any, direction: 1 | -1) => {
    const sorted = [...categories].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    const idx = sorted.findIndex(c => (c.id || c._id) === (cat.id || cat._id));
    const target = idx + direction;
    if (target < 0 || target >= sorted.length) return;
    const swapCat = sorted[target];
    Promise.all([
      categoryService.updateCategory(cat.id || cat._id, { displayOrder: swapCat.displayOrder ?? 0 }),
      categoryService.updateCategory(swapCat.id || swapCat._id, { displayOrder: cat.displayOrder ?? 0 }),
    ]).then(() => {
      toast.success('Order updated');
      fetchCategories();
      notifyCatalogRefresh();
    }).catch(() => toast.error('Failed to reorder'));
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-[#FFFDF7] drop-shadow">Category Management</h1>
          <p className="text-xs text-white/70">Add, edit, reorder and manage dry fruit categories</p>
        </div>
        <button onClick={openCreate} className="min-h-9 px-3 rounded-full bg-[#D4A017] text-[#24160c] text-sm font-black flex items-center justify-center gap-1.5 shadow-lg shadow-black/20">
          <Plus size={16} />
          Add Category
        </button>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-xl p-2 shadow-sm">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B4513]" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full min-h-9 rounded-full bg-[#FFFDF7] pl-9 pr-3 text-xs outline-none"
          />
        </div>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="w-6 h-6 border-3 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-center text-xs text-[#7b6a58]">
            {search ? 'No categories match your search' : 'No categories yet. Add your first category.'}
          </p>
        ) : (
          <div className="divide-y divide-[#8B4513]/10">
            {filtered.map((cat, index) => (
              <div key={cat.id || cat._id} className="p-2.5 grid gap-2 md:grid-cols-[56px_1fr_auto] md:items-center">
                <div className="w-11 h-11 rounded-xl bg-[#f8f0df] overflow-hidden shrink-0">
                  {resolveImageUrl(cat.image) ? (
                    <img src={resolveImageUrl(cat.image)} alt={cat.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = ''; (e.target as HTMLImageElement).style.display = 'none'; const p = (e.target as HTMLImageElement).parentElement; if (p) { p.innerHTML = `<span class="flex items-center justify-center w-full h-full text-[#8B4513] font-black text-sm">${cat.name.charAt(0)}</span>`; } }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#8B4513] font-black text-sm">
                      {cat.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="font-black text-[#24160c] truncate text-sm">{cat.name}</h2>
                    <span className={cn(
                      'text-[10px] font-black px-1.5 py-0.5 rounded-full',
                      cat.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    )}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#f8f0df] text-[#6f5a48]">
                      #{cat.displayOrder ?? 0}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#8B4513]/10 text-[#8B4513]">
                      {cat.count || cat.productCount || 0} pdt
                    </span>
                  </div>
                  {cat.icon && (
                    <p className="text-[11px] text-[#9a8c7f]">Icon: {cat.icon}</p>
                  )}
                </div>
                <div className="flex md:flex-col gap-1.5">
                  <div className="flex gap-1">
                    <button
                      onClick={() => moveOrder(cat, -1)}
                      disabled={index === 0}
                      className="min-h-7 w-7 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      onClick={() => moveOrder(cat, 1)}
                      disabled={index === filtered.length - 1}
                      className="min-h-7 w-7 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => toggleActive(cat)}
                      className="min-h-7 w-7 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center"
                      title={cat.isActive ? 'Disable' : 'Enable'}
                    >
                      {cat.isActive ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    <button
                      onClick={() => openEdit(cat)}
                      className="min-h-7 w-7 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center"
                      title="Edit"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      onClick={() => remove(cat)}
                      className="min-h-7 w-7 rounded-full bg-red-50 text-red-600 flex items-center justify-center"
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-[#24160c]">{editing ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={() => { setShowForm(false); setUploadedFiles([]); }} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Category Name *</span>
                <input
                  value={form.name}
                  onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Almonds, Cashews, Dates"
                  className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-bold text-[#7b6a58] uppercase">Icon Name</span>
                  <input
                    value={form.icon}
                    onChange={e => setForm(prev => ({ ...prev, icon: e.target.value }))}
                    placeholder="e.g. Nut, Gift, Star"
                    className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-[#7b6a58] uppercase">Display Order</span>
                  <input
                    type="number"
                    min="0"
                    value={form.displayOrder}
                    onChange={e => setForm(prev => ({ ...prev, displayOrder: e.target.value }))}
                    className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                  />
                </label>
              </div>
              <label className="flex items-center gap-3 rounded-xl bg-[#FFFDF7] px-3 min-h-11 border border-[#8B4513]/10">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={e => setForm(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="accent-[#8B4513]"
                />
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Active / Enabled</span>
              </label>
              <div className="grid sm:grid-cols-[140px_1fr] gap-3">
                <div className="h-32 rounded-xl bg-[#FFFDF7] border border-[#8B4513]/10 overflow-hidden flex items-center justify-center">
                  {form.imageData || resolveImageUrl(form.image) ? (
                    <img
                      src={form.imageData || resolveImageUrl(form.image)}
                      alt="Category preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).src = ''; (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  ) : (
                    <div className="text-center p-4">
                      <ImagePlus size={28} className="text-[#c9b9a6] mx-auto" />
                      <p className="text-[10px] text-[#9a8c7f] mt-1">No image</p>
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  <label className="block">
                    <span className="text-xs font-bold text-[#7b6a58] uppercase">Upload Image</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={e => handleImageFile(e.target.files?.[0])}
                      className="mt-1 w-full rounded-xl bg-[#FFFDF7] px-3 py-3 text-sm outline-none border border-[#8B4513]/10"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-[#7b6a58] uppercase">Image URL</span>
                    <input
                      value={form.image}
                      onChange={e => {
                        setForm(prev => ({ ...prev, image: e.target.value, imageData: '', imageFileName: '', imageMimeType: '' }));
                        setUploadedFiles([]);
                      }}
                      placeholder="https://example.com/category.jpg"
                      className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                    />
                  </label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => { setShowForm(false); setUploadedFiles([]); }}
                className="flex-1 min-h-12 rounded-full bg-[#f8f0df] text-[#6f5a48] font-bold"
              >
                Cancel
              </button>
              <button onClick={save} className="flex-1 min-h-12 rounded-full bg-[#8B4513] text-white font-bold">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}
