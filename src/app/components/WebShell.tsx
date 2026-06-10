import { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router';
import { Heart, Search, ShoppingCart, BadgePercent, MapPin, ChevronDown, X, Loader2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { ProfileDropdown } from './ProfileDropdown';
import { cn } from '../lib/utils';

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

function LocationSelector() {
  const [location, setLocation] = useState<{ city: string; state: string; pincode: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `${NOMINATIM_BASE}/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&addressdetails=1`,
            { headers: { 'User-Agent': 'NutDelightApp/1.0' } }
          );
          const data = await res.json();
          const addr = data.address || {};
          setLocation({
            city: addr.city || addr.town || addr.village || addr.county || addr.state_district || '',
            state: addr.state || '',
            pincode: addr.postcode || '',
          });
        } catch {
          setLocation(null);
        } finally {
          setLoading(false);
        }
      },
      () => {
        setLoading(false);
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setManualOpen(false);
        setSuggestions([]);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleManualSearch = async (query: string) => {
    setManualInput(query);
    if (query.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(
        `${NOMINATIM_BASE}/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&limit=5&countrycodes=in`,
        { headers: { 'User-Agent': 'NutDelightApp/1.0' } }
      );
      const data = await res.json();
      setSuggestions(
        data.map((item: any) => {
          const a = item.address || {};
          return [a.city || a.town || a.village || a.county || '', a.state || '', a.postcode || ''].filter(Boolean).join(', ');
        }).filter(Boolean)
      );
    } catch {
      setSuggestions([]);
    }
  };

  const selectSuggestion = (s: string) => {
    const parts = s.split(', ');
    const pincode = parts[parts.length - 1]?.match(/^\d{6}$/) ? parts.pop()! : '';
    const state = parts.length > 1 ? parts.pop()! : '';
    const city = parts.join(', ');
    setLocation({ city, state, pincode });
    setManualOpen(false);
    setManualInput('');
    setSuggestions([]);
  };

  return (
    <div ref={dropdownRef} className="relative shrink-0">
      <button
        onClick={() => setManualOpen(!manualOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-[#8B4513]/8 transition-all text-left max-w-[180px]"
      >
        <MapPin size={14} className="text-[#8B4513] shrink-0" />
        {loading ? (
          <Loader2 size={12} className="animate-spin text-[#7b6a58]" />
        ) : location ? (
          <span className="text-[11px] font-semibold text-[#24160c] truncate">
            {location.city}, {location.state} {location.pincode}
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-[#7b6a58]">Select Location</span>
        )}
        <ChevronDown size={12} className="text-[#7b6a58] shrink-0" />
      </button>

      {manualOpen && (
        <div className="absolute top-full left-0 mt-1 w-72 bg-white rounded-2xl border border-[#8B4513]/10 shadow-xl p-3 z-50">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7b6a58]" />
            <input
              type="text"
              placeholder="Search city or pincode..."
              value={manualInput}
              onChange={(e) => handleManualSearch(e.target.value)}
              className="w-full rounded-xl border border-[#8B4513]/12 bg-[#FFFDF7] pl-9 pr-3 py-2 text-xs outline-none focus:ring-2 focus:ring-[#D4A017]/30"
              autoFocus
            />
          </div>
          {suggestions.length > 0 && (
            <div className="mt-2 space-y-0.5 max-h-48 overflow-y-auto">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => selectSuggestion(s)}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#5c3a22] hover:bg-[#f8f0df] transition-all"
                >
                  <MapPin size={12} className="inline mr-1.5 text-[#8B4513]" />
                  {s}
                </button>
              ))}
            </div>
          )}
          {manualInput.trim().length >= 3 && suggestions.length === 0 && (
            <p className="text-[10px] text-[#9a8c7f] mt-2 px-1">No locations found. Try a different search.</p>
          )}
        </div>
      )}
    </div>
  );
}

export function WebShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { itemCount } = useCart();

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#24160c] flex flex-col overflow-x-hidden">
      <div className="bg-[#5c2e0e] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-center gap-1.5 text-center">
          <BadgePercent size={13} className="text-[#D4A017]" />
          Free delivery across India on orders above ₹999
        </div>
      </div>

      <header className="bg-[#FFFDF7]/95 backdrop-blur-xl border-b border-[#8B4513]/8 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 h-14">
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => navigate('/home')}
                className="flex items-center gap-2"
                aria-label="Go to ND home"
              >
                <div className="w-9 h-9 rounded-full bg-[#8B4513] text-[#D4A017] flex items-center justify-center font-black text-sm shadow-md">
                  ND
                </div>
                <div className="text-left hidden sm:block">
                  <p className="font-extrabold leading-none tracking-wide text-[#24160c] text-sm">Nut Delight</p>
                  <p className="text-[9px] text-[#6f5a48] leading-tight tracking-wide">Premium Dry Fruits</p>
                </div>
              </button>
              <div className="hidden sm:block w-px h-6 bg-[#8B4513]/10 mx-1" />
              <LocationSelector />
            </div>

            <div className="flex-1 max-w-lg mx-auto">
              <button
                onClick={() => navigate('/search')}
                className="w-full flex items-center gap-2 bg-white border border-[#8B4513]/12 rounded-full px-4 py-2.5 text-left shadow-sm hover:border-[#D4A017]/30 hover:shadow-md transition-all"
              >
                <Search size={16} className="text-[#8B4513]" />
                <span className="text-sm text-[#7b6a58]">Search almonds, cashews, gift boxes...</span>
              </button>
            </div>

            <div className="flex items-center gap-0.5">
              <button onClick={() => navigate('/search')} className="md:hidden w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#8B4513]/8" aria-label="Search">
                <Search size={17} />
              </button>
              <button onClick={() => navigate('/wishlist')} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#8B4513]/8" aria-label="Wishlist">
                <Heart size={17} />
              </button>
              <button onClick={() => navigate('/cart')} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#8B4513]/8 relative" aria-label="Cart">
                <ShoppingCart size={17} />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#4CAF50] text-white text-[8px] font-black h-3.5 min-w-3.5 px-1 rounded-full flex items-center justify-center ring-2 ring-[#FFFDF7]">
                    {itemCount}
                  </span>
                )}
              </button>
              <ProfileDropdown />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#24160c] text-[#FFFDF7] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-6 md:grid-cols-5">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-full bg-[#D4A017] text-[#24160c] flex items-center justify-center font-black text-sm">ND</div>
              <div>
                <h2 className="text-lg font-black">Nut Delight</h2>
                <p className="text-xs text-white/65">Premium Dry Fruits & Healthy Snacks</p>
              </div>
            </div>
            <p className="text-xs text-white/70 max-w-sm leading-5">
              Premium dry fruits, nuts, seeds, and gift boxes sourced for freshness and delivered across India.
            </p>
            <div className="flex gap-2 mt-4">
              {['Instagram', 'Facebook', 'YouTube', 'WhatsApp'].map((label) => (
                <button key={label} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#D4A017] hover:text-[#24160c] transition-colors text-[10px] font-bold" aria-label={label}>
                  {label[0]}
                </button>
              ))}
            </div>
          </div>

          {[
            ['Shop', 'Almonds', 'Cashews', 'Gift Boxes', 'Organic Collection', 'Full Catalog'],
            ['Customer Service', 'Track Order', 'Returns', 'Bulk Orders', 'Support'],
            ['Policies', 'Shipping Policy', 'Privacy Policy', 'Terms of Use', 'Refund Policy'],
          ].map(([title, ...links]) => (
            <div key={title}>
              <h3 className="font-bold mb-3 text-[#D4A017] text-xs uppercase tracking-wider">{title}</h3>
              <div className="space-y-2">
                {links.map((link) => (
                  <button
                    key={link}
                    onClick={() => link === 'Full Catalog' && navigate('/dry-fruits')}
                    className="block text-xs text-white/70 hover:text-white"
                  >
                    {link}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div>
            <h3 className="font-bold mb-3 text-[#D4A017] text-xs uppercase tracking-wider">Contact</h3>
            <div className="space-y-2 text-xs text-white/70">
              <p>+91 98765 43210</p>
              <p>care@nutdelight.in</p>
              <p>ND Foods, Mumbai, Maharashtra 400001</p>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-3 text-center text-[10px] text-white/55">
          &copy; 2026 Nut Delight. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
