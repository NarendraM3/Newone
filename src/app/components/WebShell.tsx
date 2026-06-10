import { Outlet, useNavigate, useLocation } from 'react-router';
import { Heart, Search, ShoppingCart, BadgePercent, Nut } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { ProfileDropdown } from './ProfileDropdown';
import { cn } from '../lib/utils';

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
          <div className="flex items-center justify-between gap-4 h-14">
            <button
              onClick={() => navigate('/home')}
              className="flex items-center gap-2 shrink-0"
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

            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => navigate('/dry-fruits')}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all',
                  location.pathname === '/dry-fruits'
                    ? 'bg-[#8B4513] text-white'
                    : 'text-[#5c3a22] hover:bg-[#8B4513]/8'
                )}
              >
                <Nut size={13} />
                Catalog
              </button>
              <button
                onClick={() => navigate('/search')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold text-[#5c3a22] hover:bg-[#8B4513]/8 transition-all"
              >
                <Search size={13} />
                Search
              </button>
            </nav>
            <div className="flex-1 max-w-md mx-auto hidden md:block">
              <button
                onClick={() => navigate('/search')}
                className="w-full flex items-center gap-2 bg-white border border-[#8B4513]/12 rounded-full px-3.5 py-2 text-left shadow-sm hover:border-[#D4A017]/30 hover:shadow-md transition-all"
              >
                <Search size={15} className="text-[#8B4513]" />
                <span className="text-xs text-[#7b6a58]">Search almonds, cashews, gift boxes...</span>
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
