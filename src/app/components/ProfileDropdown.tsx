import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  Package, Heart, Gift, Phone, Crown, Wallet, Tag,
  CreditCard, MapPin, UserCheck, LogOut, User,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAddressModal } from '../contexts/AddressModalContext';

interface MenuItem {
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  path: string;
  badge?: string;
}

const menuItems: MenuItem[] = [
  { label: 'Orders', icon: Package, path: '/orders' },
  { label: 'Wishlist', icon: Heart, path: '/wishlist' },
  { label: 'Gift Cards', icon: Gift, path: '/gift-cards' },
  { label: 'Contact Us', icon: Phone, path: '/contact' },
  { label: 'Nut Delight Insider', icon: Crown, path: '/insider', badge: 'New' },
  { label: 'My Credit', icon: Wallet, path: '/credit' },
  { label: 'Coupons', icon: Tag, path: '/coupons' },
  { label: 'Saved Cards', icon: CreditCard, path: '/saved-cards' },
  { label: 'Saved Addresses', icon: MapPin, path: '/addresses' },
  { label: 'Edit Profile', icon: UserCheck, path: '/profile' },
];

export function ProfileDropdown() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { openAddressModal } = useAddressModal();

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const handleMouseEnter = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimerRef.current = setTimeout(() => setOpen(false), 150);
  };

  const handleNavigate = (path: string) => {
    setOpen(false);
    if (path === '/addresses') {
      openAddressModal();
      return;
    }
    navigate(path);
  };

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/');
  };

  const avatarLetter = user?.name ? user.name.charAt(0).toUpperCase() : 'N';

  return (
    <div
      ref={dropdownRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-8 h-8 rounded-full border-2 border-[#8B4513]/15 flex items-center justify-center hover:border-[#D4A017]/50 hover:bg-[#FFFDF7] transition-all overflow-hidden cursor-pointer"
        aria-label="Profile menu"
        aria-expanded={open}
      >
        <User size={14} className="text-[#8B4513]" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 top-full mt-2 w-60 z-50 bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.12)] border border-[#8B4513]/10 overflow-hidden"
            style={{
              animation: 'dropdownIn 0.15s ease-out',
            }}
          >
            <style>{`
              @keyframes dropdownIn {
                from { opacity: 0; transform: scale(0.95) translateY(-4px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
              }
            `}</style>

            {/* User Info Header */}
            <div className="px-4 py-3 border-b border-[#8B4513]/8">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#8B4513] text-[#D4A017] flex items-center justify-center font-black text-sm flex-shrink-0 shadow-inner">
                  {avatarLetter}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-[#24160c] text-sm leading-tight truncate">
                    Hello {user?.name || 'Guest'}
                  </p>
                  <p className="text-[10px] text-[#8B4513]/50 leading-tight mt-0.5 truncate">
                    {user?.phone || user?.email || 'Sign in to your account'}
                  </p>
                </div>
              </div>
              {!user && (
                <button
                  onClick={() => { setOpen(false); navigate('/login'); }}
                  className="w-full mt-3 bg-[#8B4513] text-white font-bold text-sm py-3 rounded-xl hover:bg-[#6f3610] active:scale-[0.98] transition-all shadow-md shadow-[#8B4513]/20 tracking-wide"
                >
                  LOGIN / SIGNUP
                </button>
              )}
            </div>

            {/* Menu Items */}
            <div className="py-1 max-h-[280px] overflow-y-auto">
              {menuItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleNavigate(item.path)}
                  className="w-full flex items-center gap-3 px-4 py-1.5 text-xs text-[#24160c]/70 hover:bg-[#8B4513]/5 hover:text-[#24160c] transition-colors cursor-pointer"
                >
                  <item.icon size={14} className="text-[#8B4513]/40 flex-shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] font-bold text-white bg-[#d4183d] px-1.5 py-[2px] rounded-sm leading-none">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Logout */}
            <div className="border-t border-[#8B4513]/8">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2 text-xs text-[#d4183d]/70 hover:bg-[#d4183d]/5 hover:text-[#d4183d] transition-colors cursor-pointer"
              >
                <LogOut size={14} className="text-[#d4183d]/40 flex-shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
