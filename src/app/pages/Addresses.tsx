import { useEffect, useState } from 'react';
import {
  Briefcase, Crosshair, Home, Loader2, LocateFixed, MapPin,
  MoreHorizontal, Pencil, Plus, Star, Trash2, X, ArrowLeft,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { addressService, type Address } from '../services/addressService';
import { LocationPicker } from '../components/LocationPicker';
import { useLocationAccess } from '../contexts/LocationContext';
import { useAddressModal } from '../contexts/AddressModalContext';

const emptyForm = {
  fullName: '',
  phone: '',
  houseNo: '',
  apartment: '',
  street: '',
  area: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
  landmark: '',
  isDefault: false,
  label: 'home' as const,
  latitude: undefined as number | undefined,
  longitude: undefined as number | undefined,
};

const labelConfig = {
  home: { icon: Home, bg: 'bg-[#e8f1ff] text-[#2563eb]' },
  work: { icon: Briefcase, bg: 'bg-[#fff5d8] text-[#b7791f]' },
  other: { icon: MapPin, bg: 'bg-[#f0f7ed] text-[#4CAF50]' },
};

export function Addresses() {
  const { isOpen, closeAddressModal } = useAddressModal();
  const {
    selectedLocation,
    isDetecting,
    deliveryQuote,
    requestCurrentLocation,
    selectMapLocation,
    selectAddress,
    refreshDeliveryQuote,
  } = useLocationAccess();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) fetchAddresses();
  }, [isOpen]);

  useEffect(() => {
    refreshDeliveryQuote();
  }, [selectedLocation?.pincode]);

  async function fetchAddresses() {
    setLoading(true);
    if (!localStorage.getItem('token')) {
      setAddresses([]);
      setLoading(false);
      return;
    }
    try {
      const res = await addressService.getAddresses();
      setAddresses(res.data || []);
    } catch {
      toast.error('Failed to load addresses');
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
      houseNo: addr.houseNo || addr.addressLine1,
      apartment: addr.apartment || addr.addressLine2 || '',
      street: addr.street || '',
      area: addr.area || '',
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      landmark: addr.landmark || '',
      isDefault: addr.isDefault,
      label: addr.label,
      latitude: addr.latitude || addr.location?.coordinates?.[1],
      longitude: addr.longitude || addr.location?.coordinates?.[0],
    });
    setEditingId(addr._id);
    setShowForm(true);
  }

  async function handleUseCurrentLocation() {
    const location = await requestCurrentLocation();
    if (!location) return;
    setForm({
      ...emptyForm,
      addressLine1: location.addressLine1 || '',
      houseNo: location.addressLine1 || '',
      addressLine2: location.addressLine2 || '',
      apartment: location.addressLine2 || '',
      city: location.city,
      state: location.state,
      pincode: location.pincode,
      latitude: location.latitude,
      longitude: location.longitude,
      label: 'other',
    });
    setShowForm(true);
  }

  function handleConfirmMap(location: {
    latitude: number;
    longitude: number;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    pincode: string;
  }) {
    selectMapLocation({ ...location, source: 'map' });
    setForm({
      ...emptyForm,
      addressLine1: location.addressLine1,
      houseNo: location.addressLine1,
      addressLine2: location.addressLine2,
      apartment: location.addressLine2,
      city: location.city,
      state: location.state,
      pincode: location.pincode,
      label: 'other',
      latitude: location.latitude,
      longitude: location.longitude,
    });
    setShowMap(false);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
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
      const payload = {
        ...form,
        addressLine1: form.houseNo || form.addressLine1,
        addressLine2: form.apartment || form.addressLine2,
      };
      if (editingId) {
        await addressService.updateAddress(editingId, payload);
        toast.success('Address updated successfully.');
      } else {
        const res = await addressService.createAddress(payload);
        toast.success(`Delivery address set to: ${payload.label}`);
        selectAddress(res.data);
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
      toast.success('Address removed successfully.');
      setMenuOpenId(null);
      await fetchAddresses();
    } catch {
      toast.error('Failed to delete address');
    }
  }

  async function handleSetDefault(id: string) {
    try {
      await addressService.setDefaultAddress(id);
      setMenuOpenId(null);
      await fetchAddresses();
      toast.success('Address updated successfully.');
    } catch {
      toast.error('Failed to set default');
    }
  }

  function handleClose() {
    closeAddressModal();
  }

  if (!isOpen) return null;

  const headerTitle = showForm
    ? editingId ? 'Edit Address' : 'Add New Address'
    : 'Delivery Location';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative w-full md:max-w-[750px] md:w-[90%] max-h-[92vh] md:max-h-[85vh] overflow-y-auto rounded-t-2xl md:rounded-2xl bg-[#FFFDF7] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-30 bg-[#FFFDF7] border-b border-[#8B4513]/10 px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                {showForm && (
                  <button
                    onClick={() => setShowForm(false)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-[#8B4513]/8"
                    aria-label="Back"
                  >
                    <ArrowLeft size={18} className="text-[#24160c]" />
                  </button>
                )}
                <h2 className="text-base md:text-lg font-black text-[#24160c] truncate">
                  {headerTitle}
                </h2>
              </div>
              <button
                onClick={handleClose}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-[#8B4513]/8"
                aria-label="Close"
              >
                <X size={18} className="text-[#6f5a48]" />
              </button>
            </div>

            {showForm ? (
              <div className="px-4 py-4">
                <form onSubmit={handleSave} className="space-y-3.5">
                  <div>
                    <p className="mb-1.5 text-[11px] font-black uppercase text-[#6f5a48] tracking-wide">Address Type</p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['home', 'work', 'other'] as const).map((label) => {
                        const cfg = labelConfig[label];
                        const Icon = cfg.icon;
                        return (
                          <button key={label} type="button" onClick={() => setForm({ ...form, label })}
                            className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 py-2.5 text-[11px] font-black capitalize transition-all ${form.label === label ? 'border-[#8B4513] bg-[#FFFDF7]' : 'border-[#8B4513]/10 hover:border-[#8B4513]/25'}`}>
                            <Icon size={17} className={form.label === label ? 'text-[#8B4513]' : 'text-[#9a8c7f]'} />
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      ['Full Name', 'fullName', 'text', true],
                      ['Mobile Number', 'phone', 'tel', true],
                      ['House / Flat / Apt.', 'houseNo', 'text', true],
                      ['Street / Area', 'street', 'text', true],
                      ['Landmark (Optional)', 'landmark', 'text', false],
                      ['City', 'city', 'text', true],
                      ['State', 'state', 'text', true],
                      ['Pincode', 'pincode', 'text', true],
                    ].map(([label, key, type, required]) => (
                      <div key={key as string}>
                        <label className="text-[11px] font-bold text-[#5c3a22]">{label as string}</label>
                        <input
                          type={type as string}
                          required={required as boolean}
                          value={(form as any)[key as string]}
                          onChange={(e) => {
                            const value = e.target.value;
                            setForm((current) => ({
                              ...current,
                              [key as string]: value,
                              ...(key === 'houseNo' ? { addressLine1: value } : {}),
                              ...(key === 'street' ? { area: value } : {}),
                            }));
                          }}
                          className="mt-1 w-full rounded-xl border border-[#8B4513]/15 bg-[#FFFDF7] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/35"
                        />
                      </div>
                    ))}
                  </div>

                  <label className="flex items-center gap-2.5">
                    <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="h-4 w-4 accent-[#8B4513]" />
                    <span className="text-sm font-bold text-[#5c3a22]">Mark as Default</span>
                  </label>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button type="submit" disabled={saving} className="min-h-11 rounded-full bg-[#8B4513] text-sm font-black text-white transition-all hover:bg-[#6f3610] disabled:opacity-60">
                      {saving ? 'Saving...' : 'Save Address'}
                    </button>
                    <button type="button" onClick={() => setShowForm(false)} className="min-h-11 rounded-full border border-[#8B4513]/15 text-sm font-bold text-[#5c3a22] transition-all hover:bg-[#FFFDF7]">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="px-4 py-4 space-y-4">
                <div className="grid gap-2.5 md:grid-cols-2">
                  <button
                    onClick={handleUseCurrentLocation}
                    disabled={isDetecting}
                    className="flex items-start gap-3 rounded-xl border border-[#8B4513]/12 bg-white p-3.5 text-left shadow-sm transition-all hover:border-[#8B4513]/25 disabled:opacity-70"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B4513] text-white">
                      {isDetecting ? <Loader2 size={18} className="animate-spin" /> : <LocateFixed size={18} />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold">{isDetecting ? 'Detecting Location...' : 'Use Current Location'}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-[#6f5a48]">Auto-detect using GPS.</span>
                    </span>
                  </button>

                  <button
                    onClick={() => setShowMap(true)}
                    className="flex items-start gap-3 rounded-xl border border-[#8B4513]/12 bg-white p-3.5 text-left shadow-sm transition-all hover:border-[#8B4513]/25"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4A017] text-[#24160c]">
                      <Crosshair size={18} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold">Locate on Map</span>
                      <span className="mt-0.5 block text-xs leading-5 text-[#6f5a48]">Pin your exact location on the map.</span>
                    </span>
                  </button>
                </div>

                {selectedLocation && (
                  <div className="rounded-xl border border-[#4CAF50]/20 bg-[#f4fbf1] p-3.5">
                    <div className="flex items-start gap-2.5">
                      <MapPin size={16} className="mt-0.5 shrink-0 text-[#4CAF50]" />
                      <div>
                        <p className="text-sm font-bold text-[#225b2b]">Location detected successfully.</p>
                        <p className="mt-0.5 text-xs text-[#3e6b45]">
                          {[selectedLocation.city, selectedLocation.state, selectedLocation.pincode].filter(Boolean).join(', ')}
                        </p>
                        {deliveryQuote && (
                          <p className="mt-1.5 text-xs font-bold text-[#225b2b]">{deliveryQuote.availabilityMessage}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#24160c]">Saved Addresses</h3>
                    <button onClick={openAddForm} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#8B4513] px-3.5 text-xs font-bold text-white transition-all hover:bg-[#6f3610]">
                      <Plus size={14} /> Add New
                    </button>
                  </div>

                  {loading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 size={22} className="animate-spin text-[#8B4513]" />
                    </div>
                  ) : addresses.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#8B4513]/20 bg-white px-4 py-8 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f8f0df]">
                        <MapPin size={22} className="text-[#8B4513]" />
                      </div>
                      <p className="text-sm font-bold text-[#24160c]">No saved addresses found.</p>
                      <button onClick={openAddForm} className="mt-3 rounded-full bg-[#8B4513] px-5 py-2 text-xs font-bold text-white transition-all hover:bg-[#6f3610]">
                        Add New Address
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <AnimatePresence>
                        {addresses.map((addr) => {
                          const cfg = labelConfig[addr.label] || labelConfig.other;
                          const Icon = cfg.icon;
                          return (
                            <motion.div
                              key={addr._id}
                              layout
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="relative rounded-xl border border-[#8B4513]/10 bg-white p-3.5 shadow-sm"
                            >
                              <button onClick={() => selectAddress(addr)} className="w-full text-left">
                                <div className="flex items-start gap-2.5">
                                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${cfg.bg}`}>
                                    <Icon size={16} />
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="text-sm font-bold capitalize text-[#24160c]">{addr.label}</span>
                                      {addr.isDefault && (
                                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#D4A017]/12 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#9c6b00]">
                                          <Star size={9} /> Default
                                        </span>
                                      )}
                                    </div>
                                    <p className="mt-0.5 text-sm font-semibold text-[#24160c]">{addr.fullName}</p>
                                    <p className="mt-0.5 text-xs leading-5 text-[#6f5a48]">
                                      {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                                      {addr.street ? `, ${addr.street}` : ''}{addr.area ? `, ${addr.area}` : ''}, {addr.city}, {addr.state} - {addr.pincode}
                                      {addr.landmark ? `, Landmark: ${addr.landmark}` : ''}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-[#9a8c7f]">Mobile: {addr.phone}</p>
                                  </span>
                                </div>
                              </button>

                              <div className="absolute right-2.5 top-2.5">
                                <button onClick={() => setMenuOpenId(menuOpenId === addr._id ? null : addr._id)} className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#f8f0df]" aria-label="Address actions">
                                  <MoreHorizontal size={15} />
                                </button>
                                {menuOpenId === addr._id && (
                                  <>
                                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpenId(null)} />
                                    <div className="absolute right-0 top-8 z-20 w-40 rounded-xl border border-[#8B4513]/10 bg-white py-1.5 shadow-xl">
                                      <button onClick={() => { openEditForm(addr); setMenuOpenId(null); }} className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#24160c] hover:bg-[#f8f0df]">
                                        <Pencil size={13} /> Edit
                                      </button>
                                      {!addr.isDefault && (
                                        <button onClick={() => handleSetDefault(addr._id)} className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#24160c] hover:bg-[#f8f0df]">
                                          <Star size={13} /> Mark Default
                                        </button>
                                      )}
                                      <button onClick={() => handleDelete(addr._id)} className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#d4183d] hover:bg-red-50">
                                        <Trash2 size={13} /> Delete
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>

          {showMap && (
            <LocationPicker
              onConfirm={handleConfirmMap}
              onClose={() => setShowMap(false)}
              initialLat={selectedLocation?.latitude}
              initialLng={selectedLocation?.longitude}
            />
          )}
        </div>
      )}
    </AnimatePresence>
  );
}
