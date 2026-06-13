import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Edit3,
  FileUp,
  Plus,
  Search,
  Trash2,
  X,
  EyeOff,
  Eye,
  Download,
  MapPin,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { pincodeService } from '../services/pincodeService';

const emptyForm = { pincode: '', city: '', state: '', isActive: true };

export function AdminSettings() {
  const [pincodes, setPincodes] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [showBulk, setShowBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkImporting, setBulkImporting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchPincodes = useCallback(() => {
    setLoading(true);
    pincodeService.getPincodes({ search: search || undefined, page, limit })
      .then(res => {
        setPincodes(res.data.pincodes || []);
        setTotal(res.data.total || 0);
        setActiveCount(res.data.activeCount || 0);
      })
      .catch(() => toast.error('Failed to load pincodes'))
      .finally(() => setLoading(false));
  }, [search, page]);

  useEffect(() => { fetchPincodes(); }, [fetchPincodes]);

  const totalPages = Math.ceil(total / limit);

  const openCreate = () => {
    setForm(emptyForm);
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (p: any) => {
    setForm({
      pincode: p.pincode || '',
      city: p.city || '',
      state: p.state || '',
      isActive: p.isActive !== false,
    });
    setEditing(p);
    setShowForm(true);
  };

  const toggleActive = async (p: any) => {
    try {
      await pincodeService.togglePincodeStatus(p.id || p._id);
      toast.success(`Delivery ${p.isActive ? 'disabled' : 'enabled'} for ${p.pincode}`);
      fetchPincodes();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const remove = async (p: any) => {
    if (!confirm(`Delete pincode ${p.pincode}?`)) return;
    try {
      await pincodeService.deletePincode(p.id || p._id);
      toast.success(`Pincode ${p.pincode} deleted`);
      fetchPincodes();
    } catch {
      toast.error('Failed to delete pincode');
    }
  };

  const validateForm = () => {
    if (!form.pincode.trim()) { toast.error('Pincode is required'); return false; }
    if (!/^\d{6}$/.test(form.pincode.trim())) { toast.error('Pincode must be 6 digits'); return false; }
    if (!form.city.trim()) { toast.error('City is required'); return false; }
    if (!form.state.trim()) { toast.error('State is required'); return false; }
    return true;
  };

  const save = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      if (editing) {
        await pincodeService.updatePincode(editing.id || editing._id, form);
        toast.success('Pincode updated');
      } else {
        await pincodeService.createPincode(form);
        toast.success('Pincode added');
      }
      setShowForm(false);
      fetchPincodes();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to save pincode';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      setBulkText(text);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const parseBulkText = (): { pincode: string; city: string; state: string }[] => {
    const lines = bulkText.trim().split('\n').filter(Boolean);
    const results: { pincode: string; city: string; state: string }[] = [];
    for (const line of lines) {
      const parts = line.split(',').map(s => s.trim());
      if (parts.length >= 3) {
        results.push({ pincode: parts[0], city: parts[1], state: parts[2] });
      }
    }
    return results;
  };

  const handleBulkImport = async () => {
    const parsed = parseBulkText();
    if (parsed.length === 0) {
      toast.error('No valid entries found. Use format: pincode,city,state per line');
      return;
    }
    setBulkImporting(true);
    try {
      const res = await pincodeService.bulkCreatePincodes(parsed);
      const data = res.data;
      toast.success(`Imported ${data.imported} pincodes${data.skipped > 0 ? ` (${data.skipped} skipped)` : ''}`);
      setShowBulk(false);
      setBulkText('');
      fetchPincodes();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Bulk import failed';
      toast.error(msg);
    } finally {
      setBulkImporting(false);
    }
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-[#FFFDF7] drop-shadow">Delivery Zones</h1>
          <p className="text-xs text-white/70">Manage pincodes where delivery is available</p>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setShowBulk(true)}
            className="min-h-9 px-3 rounded-full bg-white/15 text-white text-xs font-black flex items-center justify-center gap-1.5 hover:bg-white/25 transition-colors"
          >
            <FileUp size={15} />
            Bulk Import
          </button>
          <button
            onClick={openCreate}
            className="min-h-9 px-3 rounded-full bg-[#D4A017] text-[#24160c] text-sm font-black flex items-center justify-center gap-1.5 shadow-lg shadow-black/20"
          >
            <Plus size={15} />
            Add Pincode
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="bg-white/95 border border-white/40 rounded-xl px-4 py-2.5 flex items-center gap-2">
          <MapPin size={16} className="text-[#8B4513]" />
          <div>
            <p className="text-[10px] text-[#6f5a48] font-bold">Active Delivery Areas</p>
            <p className="text-xl font-black text-[#24160c]">{activeCount}</p>
          </div>
        </div>
        <div className="bg-white/95 border border-white/40 rounded-xl px-4 py-2.5 flex items-center gap-2">
          <MapPin size={16} className="text-[#9a8c7f]" />
          <div>
            <p className="text-[10px] text-[#6f5a48] font-bold">Total Pincodes</p>
            <p className="text-xl font-black text-[#24160c]">{total}</p>
          </div>
        </div>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-xl p-2 shadow-sm">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B4513]" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by pincode, city, or state..."
            className="w-full min-h-9 rounded-full bg-[#FFFDF7] pl-9 pr-3 text-xs outline-none"
          />
        </div>
      </div>

      <div className="bg-white/95 border border-white/40 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="w-6 h-6 border-3 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : pincodes.length === 0 ? (
          <p className="p-6 text-center text-xs text-[#7b6a58]">
            {search ? 'No pincodes match your search' : 'No pincodes yet. Add your first delivery pincode.'}
          </p>
        ) : (
          <div className="divide-y divide-[#8B4513]/10">
            {pincodes.map((p) => (
              <div key={p.id || p._id} className="p-2.5 grid gap-2 md:grid-cols-[1fr_auto] md:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-base font-black text-[#24160c] tracking-wider">{p.pincode}</span>
                    <span className={cn(
                      'text-[10px] font-black px-1.5 py-0.5 rounded-full inline-flex items-center gap-1',
                      p.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    )}>
                      {p.isActive ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                      {p.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6f5a48]">
                    {p.city}, {p.state}
                  </p>
                  <p className="text-[10px] text-[#9a8c7f]">
                    Added {new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => toggleActive(p)}
                    className="min-h-7 w-7 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center"
                    title={p.isActive ? 'Disable' : 'Enable'}
                  >
                    {p.isActive ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                  <button
                    onClick={() => openEdit(p)}
                    className="min-h-7 w-7 rounded-full bg-[#f8f0df] text-[#5c2e0e] flex items-center justify-center"
                    title="Edit"
                  >
                    <Edit3 size={13} />
                  </button>
                  <button
                    onClick={() => remove(p)}
                    className="min-h-7 w-7 rounded-full bg-red-50 text-red-600 flex items-center justify-center"
                    title="Delete"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 p-3 border-t border-[#8B4513]/10">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-full bg-[#f8f0df] text-xs font-bold disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs text-[#6f5a48] font-bold">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-full bg-[#f8f0df] text-xs font-bold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-[#24160c]">{editing ? 'Edit Pincode' : 'Add Pincode'}</h2>
              <button onClick={() => setShowForm(false)} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Pincode *</span>
                <input
                  value={form.pincode}
                  onChange={e => setForm(prev => ({ ...prev, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                  placeholder="6-digit pincode"
                  maxLength={6}
                  className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">City *</span>
                <input
                  value={form.city}
                  onChange={e => setForm(prev => ({ ...prev, city: e.target.value }))}
                  placeholder="e.g. Mumbai, Delhi, Bangalore"
                  className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">State *</span>
                <input
                  value={form.state}
                  onChange={e => setForm(prev => ({ ...prev, state: e.target.value }))}
                  placeholder="e.g. Maharashtra, Delhi, Karnataka"
                  className="mt-1 w-full min-h-11 rounded-xl bg-[#FFFDF7] px-3 text-sm outline-none border border-[#8B4513]/10"
                />
              </label>
              <label className="flex items-center gap-3 rounded-xl bg-[#FFFDF7] px-3 min-h-11 border border-[#8B4513]/10">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={e => setForm(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="accent-[#8B4513]"
                />
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Active (delivery enabled)</span>
              </label>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 min-h-12 rounded-full bg-[#f8f0df] text-[#6f5a48] font-bold"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="flex-1 min-h-12 rounded-full bg-[#8B4513] text-white font-bold disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showBulk && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-[#24160c]">Bulk Import Pincodes</h2>
              <button onClick={() => { setShowBulk(false); setBulkText(''); }} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <p className="text-xs text-[#6f5a48]">
                Enter one pincode per line in format: <strong>pincode,city,state</strong>
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-full bg-[#f8f0df] text-sm font-bold flex items-center gap-2"
                >
                  <Download size={14} /> Upload CSV
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
              <label className="block">
                <span className="text-xs font-bold text-[#7b6a58] uppercase">Pincode Data</span>
                <textarea
                  value={bulkText}
                  onChange={e => setBulkText(e.target.value)}
                  placeholder={`110001,New Delhi,Delhi\n400001,Mumbai,Maharashtra\n700001,Kolkata,West Bengal`}
                  rows={8}
                  className="mt-1 w-full rounded-xl bg-[#FFFDF7] px-3 py-3 text-sm outline-none border border-[#8B4513]/10 font-mono"
                />
              </label>
              {bulkText.trim() && (
                <p className="text-xs text-[#6f5a48]">
                  Found <strong>{parseBulkText().length}</strong> valid entries
                </p>
              )}
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => { setShowBulk(false); setBulkText(''); }}
                className="flex-1 min-h-12 rounded-full bg-[#f8f0df] text-[#6f5a48] font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkImport}
                disabled={bulkImporting || !bulkText.trim()}
                className="flex-1 min-h-12 rounded-full bg-[#8B4513] text-white font-bold disabled:opacity-50"
              >
                {bulkImporting ? 'Importing...' : `Import ${parseBulkText().length} Pincodes`}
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
