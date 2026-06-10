import { useState, useEffect } from 'react';
import {
  MapPin, Home, Briefcase, Pencil, Trash2, Star, Plus, X, ChevronLeft,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { addressService } from '../services/addressService';
import { indianStates } from '../data/mock';

interface Address {
  _id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
  label: 'home' | 'work' | 'other';
}

const emptyForm = {
  fullName: '', phone: '', addressLine1: '', addressLine2: '',
  city: '', state: 'Maharashtra', pincode: '', landmark: '',
  isDefault: false, label: 'home' as const,
};

const labelConfig = {
  home: { icon: Home, bg: 'bg-blue-50 text-blue-600' },
  work: { icon: Briefcase, bg: 'bg-amber-50 text-amber-600' },
  other: { icon: MapPin, bg: 'bg-gray-50 text-gray-600' },
};

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (address: Address) => void;
  selectedId?: string | null;
}

export function AddressModal({ isOpen, onClose, onSelect, selectedId }: AddressModalProps) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) fetchAddresses();
  }, [isOpen]);

  async function fetchAddresses() {
    setLoading(true);
    try {
      const res = await addressService.getAddresses();
      setAddresses(res.data);
    } catch {
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEditForm(addr: Address) {
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      landmark: addr.landmark || '',
      isDefault: addr.isDefault,
      label: addr.label,
    });
    setEditingId(addr._id);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.addressLine1.trim() || !form.city.trim() || !form.pincode.trim()) {
      toast.error('Please fill all required fields');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error('Enter a valid 10-digit mobile number');
      return;
    }
    if (!/^\d{6}$/.test(form.pincode)) {
      toast.error('Enter a valid 6-digit pincode');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await addressService.updateAddress(editingId, form);
        toast.success('Address updated');
      } else {
        await addressService.createAddress(form);
        toast.success('Address added');
      }
      setShowForm(false);
      await fetchAddresses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await addressService.deleteAddress(id);
      toast.success('Address deleted');
      await fetchAddresses();
    } catch {
      toast.error('Failed to delete address');
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative bg-white w-full max-w-lg mx-4 rounded-3xl shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-5 border-b border-[#8B4513]/10 rounded-t-3xl">
              {showForm ? (
                <>
                  <button onClick={() => setShowForm(false)} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#f8f0df]">
                    <ChevronLeft size={20} className="text-[#24160c]" />
                  </button>
                  <h2 className="text-lg font-black text-[#24160c]">
                    {editingId ? 'Edit Address' : 'Add Address'}
                  </h2>
                  <div className="w-9" />
                </>
              ) : (
                <>
                  <h2 className="text-lg font-black text-[#24160c]">Select Delivery Address</h2>
                  <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#f8f0df]">
                    <X size={20} className="text-[#6f5a48]" />
                  </button>
                </>
              )}
            </div>

            {showForm ? (
              <div className="p-5">
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="flex gap-2">
                    {(['home', 'work', 'other'] as const).map((lbl) => {
                      const cfg = labelConfig[lbl];
                      const Icon = cfg.icon;
                      return (
                        <button key={lbl} type="button" onClick={() => setForm({ ...form, label: lbl })}
                          className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl border-2 transition-all ${form.label === lbl ? 'border-[#8B4513] bg-[#FFFDF7]' : 'border-[#8B4513]/10'}`}
                        >
                          <Icon size={18} className={form.label === lbl ? 'text-[#8B4513]' : 'text-[#9a8c7f]'} />
                          <span className={`text-[10px] font-bold capitalize ${form.label === lbl ? 'text-[#8B4513]' : 'text-[#6f5a48]'}`}>{lbl}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#5c3a22]">Full Name</label>
                    <input type="text" required value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#5c3a22]">Mobile</label>
                      <input type="tel" required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#5c3a22]">Pincode</label>
                      <input type="text" required value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#5c3a22]">Address Line 1</label>
                    <input type="text" required value={form.addressLine1} onChange={e => setForm({ ...form, addressLine1: e.target.value })} placeholder="House/Flat No., Street"
                      className="mt-1.5 w-full rounded-xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40" />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#5c3a22]">Address Line 2 (optional)</label>
                    <input type="text" value={form.addressLine2} onChange={e => setForm({ ...form, addressLine2: e.target.value })} placeholder="Area, Landmark"
                      className="mt-1.5 w-full rounded-xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40" />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#5c3a22]">City</label>
                      <input type="text" required value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#5c3a22]">State</label>
                      <select value={form.state} onChange={e => setForm({ ...form, state: e.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40">
                        {indianStates.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#5c3a22]">Landmark</label>
                      <input type="text" value={form.landmark} onChange={e => setForm({ ...form, landmark: e.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-[#8B4513]/15 bg-[#FFFDF7] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/40" />
                    </div>
                  </div>

                  <label className="flex items-center gap-3 py-1">
                    <input type="checkbox" checked={form.isDefault} onChange={e => setForm({ ...form, isDefault: e.target.checked })}
                      className="w-4 h-4 accent-[#8B4513]" />
                    <span className="text-sm font-bold text-[#5c3a22]">Set as default address</span>
                  </label>

                  <button type="submit" disabled={saving}
                    className="w-full bg-[#8B4513] text-white rounded-full py-3.5 font-black hover:bg-[#6f3610] transition-colors disabled:opacity-60">
                    {saving ? 'Saving...' : editingId ? 'Update Address' : 'Save Address'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-5 space-y-3">
                {loading ? (
                  <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-4 border-[#8B4513] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 rounded-full bg-[#f8f0df] mx-auto flex items-center justify-center mb-4">
                      <MapPin size={28} className="text-[#8B4513]" />
                    </div>
                    <h3 className="font-black text-[#24160c] mb-1">No saved addresses</h3>
                    <p className="text-sm text-[#6f5a48] mb-5">Add a delivery address to continue</p>
                    <button onClick={openAddForm}
                      className="inline-flex items-center gap-2 bg-[#8B4513] text-white rounded-full px-6 py-3 font-black">
                      <Plus size={18} /> Add Address
                    </button>
                  </div>
                ) : (
                  <>
                    {addresses.map((addr) => {
                      const cfg = labelConfig[addr.label] || labelConfig.other;
                      const Icon = cfg.icon;
                      const isSelected = selectedId === addr._id;
                      return (
                        <motion.div
                          key={addr._id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`rounded-2xl border-2 p-4 transition-all cursor-pointer ${isSelected ? 'border-[#8B4513] bg-[#FFFDF7]' : 'border-[#8B4513]/10 bg-white hover:border-[#8B4513]/30'}`}
                          onClick={() => onSelect(addr)}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cfg.bg}`}>
                              <Icon size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-sm font-bold text-[#24160c] capitalize">{addr.label}</span>
                                {addr.isDefault && (
                                  <span className="flex items-center gap-0.5 text-[10px] font-bold text-[#D4A017] bg-[#D4A017]/10 px-1.5 py-0.5 rounded">
                                    <Star size={10} /> DEFAULT
                                  </span>
                                )}
                              </div>
                              <p className="text-sm font-bold text-[#24160c]">{addr.fullName}</p>
                              <p className="text-xs text-[#6f5a48] mt-0.5 leading-relaxed">
                                {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}, {addr.city}, {addr.state} - {addr.pincode}
                              </p>
                              <p className="text-xs text-[#9a8c7f] mt-0.5">Phone: {addr.phone}</p>
                            </div>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-[#8B4513] flex items-center justify-center shrink-0">
                                <div className="w-2 h-2 rounded-full bg-white" />
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#8B4513]/10">
                            <button onClick={(e) => { e.stopPropagation(); openEditForm(addr); }}
                              className="flex items-center gap-1.5 text-xs font-bold text-[#6f5a48] hover:text-[#8B4513] px-3 py-1.5 rounded-full hover:bg-[#f8f0df]">
                              <Pencil size={13} /> Edit
                            </button>
                            {!addr.isDefault && (
                              <button onClick={async (e) => { e.stopPropagation(); await addressService.setDefaultAddress(addr._id); toast.success('Default address updated'); fetchAddresses(); }}
                                className="flex items-center gap-1.5 text-xs font-bold text-[#6f5a48] hover:text-[#D4A017] px-3 py-1.5 rounded-full hover:bg-[#f8f0df]">
                                <Star size={13} /> Set Default
                              </button>
                            )}
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(addr._id); }}
                              className="flex items-center gap-1.5 text-xs font-bold text-[#6f5a48] hover:text-red-500 px-3 py-1.5 rounded-full hover:bg-red-50 ml-auto">
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                    <button onClick={openAddForm}
                      className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#8B4513]/20 py-3.5 text-sm font-bold text-[#8B4513] hover:bg-[#FFFDF7] hover:border-[#8B4513]/40 transition-all">
                      <Plus size={18} /> Add New Address
                    </button>
                  </>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
