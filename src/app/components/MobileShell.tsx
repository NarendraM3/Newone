import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import {
  Home, Search, ShoppingCart, Heart, User, MapPin, ChevronDown, LayoutGrid, Loader2, BadgePercent,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

const BOTTOM_NAV_ROUTES = ['/home', '/search', '/cart', '/profile', '/dry-fruits', '/wishlist'];

function MobileLocationRow() {
  const [location, setLocation] = useState<{ city: string; state: string } | null>(null);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="flex items-center gap-1.5 min-w-0">
      <MapPin size={16} className="text-[#8B4513] shrink-0" />
      <div className="min-w-0">
        <p className="text-[10px] text-[#7b6a58] leading-tight text-left">Deliver to</p>
        <div className="flex items-center gap-0.5">
          {loading ? (
            <Loader2 size={12} className="animate-spin text-[#7b6a58]" />
          ) : location ? (
            <span className="text-xs font-semibold text-[#24160c] truncate max-w-[130px] block">
              {location.city}, {location.state}
            </span>
          ) : (
            <span className="text-xs font-semibold text-[#7b6a58]">Select Location</span>
          )}
          <ChevronDown size={12} className="text-[#7b6a58] shrink-0" />
        </div>
      </div>
    </div>
  );
}

export function MobileShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { itemCount } = useCart();
  const { user } = useAuth();

  const showBottomNav = BOTTOM_NAV_ROUTES.includes(location.pathname);
  const openProfile = () => navigate(user ? '/profile' : '/login');

  const navItems = [
    { icon: Home, label: 'Home', path: '/home' },
    { icon: LayoutGrid, label: 'Categories', path: '/dry-fruits' },
    { icon: Heart, label: 'Wishlist', path: '/wishlist' },
    { icon: ShoppingCart, label: 'Cart', path: '/cart', badge: itemCount },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  return (
    <div className="min-h-screen bg-[#FFFDF7] font-sans text-[#24160c] overflow-x-hidden">
      <div className="w-full min-h-screen bg-[#FFFDF7] relative flex flex-col">

        {/* Mobile Header */}
        <header className="bg-[#FFFDF7]/95 border-b border-[#8B4513]/8 z-50 pt-safe shadow-sm">
          <div className="bg-[#5c2e0e] text-white text-[10px] font-semibold py-1 flex items-center justify-center gap-1.5">
            <BadgePercent size={12} className="text-[#D4A017]" />
            Free delivery across India on orders above ₹999
          </div>

          {/* Location / Profile Row */}
          <div className="flex items-center justify-between px-3.5 pt-2 pb-1.5 gap-2 min-w-0">
            <MobileLocationRow />
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => navigate('/wishlist')}
                className="w-9 h-9 rounded-full bg-white border border-[#8B4513]/10 flex items-center justify-center shrink-0 hover:bg-[#8B4513]/10 active:scale-95 transition-all shadow-sm"
                aria-label="Wishlist"
              >
                <Heart size={17} className="text-[#8B4513]" />
              </button>
              <button
                onClick={() => navigate('/cart')}
                className="w-9 h-9 rounded-full bg-white border border-[#8B4513]/10 flex items-center justify-center shrink-0 hover:bg-[#8B4513]/10 active:scale-95 transition-all shadow-sm relative"
                aria-label="Cart"
              >
                <ShoppingCart size={17} className="text-[#8B4513]" />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#4CAF50] text-white text-[9px] font-black h-4 min-w-4 px-0.5 rounded-full flex items-center justify-center ring-2 ring-[#FFFDF7]">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </button>
              <button
                onClick={openProfile}
                className="w-9 h-9 rounded-full bg-white border border-[#8B4513]/10 flex items-center justify-center shrink-0 hover:bg-[#8B4513]/10 active:scale-95 transition-all shadow-sm"
                aria-label="Profile"
              >
                <User size={18} className="text-[#8B4513]" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="px-3.5 pb-2.5">
            <button
              onClick={() => navigate('/search')}
              className="w-full min-h-10 flex items-center gap-2 bg-white border border-[#8B4513]/12 rounded-full px-3.5 py-2 text-left shadow-sm hover:border-[#D4A017]/30 hover:shadow-md active:scale-[0.99] transition-all"
            >
              <Search size={16} className="text-[#8B4513]" />
              <span className="text-[13px] text-[#7b6a58] truncate">Search almonds, cashews, pistachios...</span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth bg-[#FFFDF7] w-full max-w-full",
          showBottomNav ? "pb-24" : "pb-0"
        )}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="min-h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Navigation */}
        {showBottomNav && (
          <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#8B4513]/8 pb-safe pt-1.5 px-1 shadow-[0_-6px_28px_rgba(36,22,12,0.08)] z-50">
            <div className="flex justify-around items-center max-w-md mx-auto">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => item.path === '/profile' ? openProfile() : navigate(item.path)}
                    className={cn(
                      'relative min-h-[50px] min-w-0 flex-1 max-w-[64px] px-1 py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95',
                      isActive && 'bg-[#8B4513]/8'
                    )}
                  >
                    <div className="relative">
                      <item.icon
                        size={isActive ? 22 : 20}
                        className={cn(
                          "transition-colors duration-200",
                          isActive ? "text-[#8B4513]" : "text-gray-400"
                        )}
                        strokeWidth={isActive ? 2.5 : 2}
                      />
                      {(item.badge ?? 0) > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 bg-[#4CAF50] text-white text-[9px] font-black h-3.5 min-w-3.5 px-0.5 rounded-full flex items-center justify-center ring-2 ring-white">
                          {item.badge > 99 ? '99+' : item.badge}
                        </span>
                      )}
                    </div>
                    <span className={cn(
                      "text-[9px] font-bold transition-colors leading-none truncate w-full text-center",
                      isActive ? "text-[#8B4513]" : "text-gray-400"
                    )}>
                      {item.label}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute -top-1.5 w-5 h-1 bg-[#8B4513] rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
