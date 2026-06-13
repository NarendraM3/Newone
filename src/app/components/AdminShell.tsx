import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import {
  BarChart3,
  Bell,
  Boxes,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ReceiptText,
  Settings,
  Star,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/popular-products', label: 'Popular', icon: Star },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/banners', label: 'Banners', icon: Image },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="h-full flex flex-col bg-[#24160c]/95 text-white shadow-2xl shadow-black/30">
      <div className="px-5 py-5 border-b border-white/10">
        <p className="text-lg font-black">Nut Delight Admin</p>
        <p className="text-xs text-white/60 mt-0.5">Premium dry fruit operations</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) => cn(
              'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors',
              isActive ? 'bg-[#D4A017] text-[#24160c] shadow-sm' : 'text-white/75 hover:bg-white/10 hover:text-white'
            )}
          >
            <item.icon size={19} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-white/10">
        <button onClick={handleLogout} className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/70 hover:bg-white/10">
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </div>
  );
}

export function AdminShell() {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="min-h-screen lg:grid lg:grid-cols-[260px_1fr] bg-fixed"
      style={{
        background:
          "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('/images/dry.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <aside className="hidden lg:block sticky top-0 h-screen">
        <NavContent />
      </aside>

      <header className="lg:hidden sticky top-0 z-40 bg-[#24160c]/95 text-white backdrop-blur border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <button onClick={() => setOpen(true)} className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
          <Menu size={22} />
        </button>
        <p className="text-sm font-black">Nut Delight Admin</p>
        <div className="w-11" />
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-label="Close admin menu" />
          <div className="relative h-full w-[82vw] max-w-xs">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3 z-10 w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center">
              <X size={20} />
            </button>
            <NavContent onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main className="min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
