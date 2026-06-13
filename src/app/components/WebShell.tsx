import { Outlet, useNavigate } from 'react-router';
import { Heart, Search, ShoppingCart, BadgePercent, MapPin, ChevronDown, Loader2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { ProfileDropdown } from './ProfileDropdown';
import { useLocationAccess } from '../contexts/LocationContext';
import { useAddressModal } from '../contexts/AddressModalContext';

function LocationSelector() {
  const { openAddressModal } = useAddressModal();
  const { selectedLocation, isDetecting } = useLocationAccess();

  return (
    <div className="relative shrink-0">
      <button
        onClick={openAddressModal}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-[#8B4513]/8 transition-all text-left max-w-[180px]"
      >
        <MapPin size={14} className="text-[#8B4513] shrink-0" />
        {isDetecting ? (
          <Loader2 size={12} className="animate-spin text-[#7b6a58]" />
        ) : selectedLocation ? (
          <span className="text-[11px] font-semibold text-[#24160c] truncate">
            {selectedLocation.city}, {selectedLocation.state} {selectedLocation.pincode}
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-[#7b6a58]">Select Location</span>
        )}
        <ChevronDown size={12} className="text-[#7b6a58] shrink-0" />
      </button>
    </div>
  );
}

export function WebShell() {
  const navigate = useNavigate();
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
