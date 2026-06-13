import { useEffect, useState } from 'react';
import { Edit3, ImagePlus, Plus, Search, Trash2, X, EyeOff, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { bannerService } from '../services/bannerService';
import { resolveImageUrl } from '../lib/utils';

const emptyForm = {
  title: '',
  subtitle: '',
  description: '',
  buttonText: 'Shop Now',
  buttonLink: '/search',
  image: '',
  imageData: '',
  imageFileName: '',
  imageMimeType: '',
  displayOrder: '0',
  isActive: true,
};

export function AdminBanners() {
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchBanners = () => {
    setLoading(true);
    bannerService.getBanners({ admin: true })
      .then(res => setBanners(res.data || []))
      .catch(() => toast.error('Failed to load banners'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBanners(); }, []);

  const filtered = banners.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.subtitle.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    const nextOrder = banners.length > 0
      ? String(Math.max(...banners.map(b => Number(b.displayOrder || 0))) + 1)
      : '1';
    setForm({ ...emptyForm, displayOrder: nextOrder });
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (b: any) => {
    setForm({
      title: b.title || '',
      subtitle: b.subtitle || '',
      description: b.description || '',
      buttonText: b.buttonText || 'Shop Now',
      buttonLink: b.buttonLink || '/search',
      image: b.image || '',
      imageData: '',
      imageFileName: '',
      imageMimeType: '',
      displayOrder: String(b.displayOrder ?? 0),
      isActive: b.isActive !== false,
    });
    setEditing(b);
    setShowForm(true);
  };

  const handleImageFile = (file?: File) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Upload JPG, JPEG, PNG or WEBP images only');
      return;
    }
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
    if (!form.title.trim()) {
      toast.error('Banner title is required');
      return;
    }

    const payload: any = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      buttonText: form.buttonText.trim() || 'Shop Now',
      buttonLink: form.buttonLink.trim() || '/search',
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
        await bannerService.updateBanner(editing.id || editing._id, payload);
        toast.success('Banner updated');
      } else {
        await bannerService.createBanner(payload);
        toast.success('Banner created');
      }
      setShowForm(false);
      fetchBanners();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to save banner';
      toast.error(msg);
    }
  };

  const remove = async (b: any) => {
    if (!confirm(`Delete banner "${b.title || 'Untitled'}"?`)) return;
    try {
      await bannerService.deleteBanner(b.id || b._id);
      toast.success('Banner deleted');
      fetchBanners();
    } catch {
      toast.error('Failed to delete banner');
    }
  };

  const toggleActive = async (b: any) => {
    try {
      await bannerService.updateBanner(b.id || b._id, { isActive: !b.isActive });
      toast.success(`Banner ${b.isActive ? 'disabled' : 'enabled'}`);
      fetchBanners();
    } catch {
      toast.error('Failed to update banner');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#FFFDF7] drop-shadow">Banner Management</h1>
          <p className="text-sm text-white/80 mt-1">Add, edit, and manage homepage banners</p>
        </div>
        <button onClick={openCreate} className="min-h-11 px-4 rounded-full bg-[#D4A017] text-[#24160c] text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-black/20">
          <Plus size={18} />
          Add Banner
        </button>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-2xl p-3 shadow-sm">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B4513]" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search banners..."
            className="w-full min-h-11 rounded-full bg-[#FFFDF7] pl-10 pr-3 text-sm outline-none"
          />
        </div>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-8 h-8 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#7b6a58]">
            {search ? 'No banners match your search' : 'No banners yet. Add your first banner.'}
          </p>
        ) : (
          <div className="divide-y divide-[#8B4513]/10">
            {filtered.map((b) => (
              <div key={b.id || b._id} className="p-4 grid gap-3 md:grid-cols-[120px_1fr_auto] md:items-center">
                <div className="w-28 h-20 rounded-xl bg-[#f8f0df] overflow-hidden">
                  {resolveImageUrl(b.image) ? (
                    <img src={resolveImageUrl(b.image)} alt={b.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#8B4513] font-black text-lg">ND</div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-black text-[#24160c] truncate">{b.title || 'Untitled'}</h2>
                    <span className={cn(
                      'text-[11px] font-black px-2 py-1 rounded-full',
                      b.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    )}>
                      {b.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-[#f8f0df] text-[#6f5a48]">
                      Order #{b.displayOrder ?? 0}
                    </span>
                  </div>
                  {b.subtitle && (
                    <p className="text-xs text-[#9a8c7f] mt-1 truncate">{b.subtitle}</p>
                  )}
                  {b.description && (
                    <p className="text-[11px] text-[#7b6a58] mt-0.5 line-clamp-2">{b.description}</p>
                  )}
                  <p className="text-[10px] text-[#c9b9a6] mt-0.5">
                    Button: "{b.buttonText || 'Shop Now'}" → {b.buttonLink || '/search'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => toggleActive(b)}
                    className="min-h-9 w-9 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center"
                    title={b.isActive ? 'Disable' : 'Enable'}
                  >
                    {b.isActive ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button
                    onClick={() => openEdit(b)}
                    className="min-h-9 w-9 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center"
                    title="Edit"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    onClick={() => remove(b)}
                    className="min-h-9 w-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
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
              <h2 className="text-lg font-black text-[#24160c]">{editing ? 'Edit Banner' : 'Add Banner'}</h2>
              <button onClick={() => setShowForm(false)} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Title *</span>
                <input
                  value={form.title}
                  onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Premium Dry Fruits Delivered Across India"
                  className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Subtitle</span>
                <input
                  value={form.subtitle}
                  onChange={e => setForm(prev => ({ ...prev, subtitle: e.target.value }))}
                  placeholder="e.g. Luxury natural snacking"
                  className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Description</span>
                <textarea
                  value={form.description}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="e.g. Fresh, healthy and naturally sourced dry fruits for daily snacking."
                  rows={3}
                  className="mt-1 w-full rounded-xl bg-[#FFFDF7] px-3 py-3 text-sm outline-none border border-[#8B4513]/10 resize-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-bold text-[#7b6a58] uppercase">Button Text</span>
                  <input
                    value={form.buttonText}
                    onChange={e => setForm(prev => ({ ...prev, buttonText: e.target.value }))}
                    placeholder="Shop Now"
                    className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-[#7b6a58] uppercase">Button Link</span>
                  <input
                    value={form.buttonLink}
                    onChange={e => setForm(prev => ({ ...prev, buttonLink: e.target.value }))}
                    placeholder="/search"
                    className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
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
                <label className="flex items-center gap-3 rounded-xl bg-[#FFFDF7] px-3 min-h-11 border border-[#8B4513]/10 mt-1">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={e => setForm(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="accent-[#8B4513]"
                  />
                  <span className="text-xs font-bold text-[#7b6a58] uppercase">Active / Enabled</span>
                </label>
              </div>
              <div className="grid sm:grid-cols-[140px_1fr] gap-3">
                <div className="h-32 rounded-xl bg-[#FFFDF7] border border-[#8B4513]/10 overflow-hidden flex items-center justify-center">
                  {form.imageData || resolveImageUrl(form.image) ? (
                    <img
                      src={form.imageData || resolveImageUrl(form.image)}
                      alt="Banner preview"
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
                      }}
                      placeholder="https://example.com/banner.jpg"
                      className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                    />
                  </label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setShowForm(false)}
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
