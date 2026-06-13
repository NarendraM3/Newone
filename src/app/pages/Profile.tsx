import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Bell, FileText, MapPin, LogOut, ChevronRight, Shield, Camera, Package, User } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { useAddressModal } from '../contexts/AddressModalContext';
import { cameraService } from '../services/cameraService';
import { authService } from '../services/authService';
import { Capacitor } from '@capacitor/core';
import { toast } from 'sonner';

export function Profile() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  const { openAddressModal } = useAddressModal();
  const [avatarLoading, setAvatarLoading] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  const settingsItems = [
    { icon: User, label: 'Edit Profile', action: () => navigate('/edit-profile') },
    { icon: MapPin, label: 'Saved Addresses', action: () => openAddressModal() },
    { icon: Package, label: 'My Orders', action: () => navigate('/orders') },
    { icon: Bell, label: 'Notifications', action: () => navigate('/settings') },
    { icon: FileText, label: 'Privacy Policy', action: () => navigate('/support') },
  ];

  if (user?.role === 'admin') {
    settingsItems.push({ icon: Shield, label: 'Admin Dashboard', action: () => navigate('/admin') });
  }

  settingsItems.push({ icon: LogOut, label: 'Logout', action: handleLogout, danger: true });

  const uploadAvatar = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      setAvatarLoading(true);
      try {
        const res = await authService.updateProfile({ avatar: String(reader.result) });
        updateUser(res.data);
        toast.success('Profile photo updated');
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to update photo');
      } finally {
        setAvatarLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-full bg-[#FFFDF7] pb-4 sm:pb-6">
      <div className="bg-white px-4 sm:px-6 pt-5 sm:pt-8 pb-5 sm:pb-8 lg:pt-6 rounded-b-2xl sm:rounded-b-3xl shadow-sm mb-3 sm:mb-6 relative border-b border-[#8B4513]/8">
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-0.5 sm:p-1 bg-gradient-to-tr from-[#8B4513] to-[#D4A017] relative">
            <div className="w-full h-full bg-white rounded-full overflow-hidden border-2 border-white">
              {user?.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-[#f8f0df] flex items-center justify-center text-[#8B4513] text-lg sm:text-2xl font-bold">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
            </div>
            {Capacitor.isNativePlatform() ? (
              <button
                onClick={async () => {
                  setAvatarLoading(true);
                  const photo = await cameraService.pickFromGallery();
                  if (photo) {
                    const res = await authService.updateProfile({ avatar: photo });
                    updateUser(res.data);
                    toast.success('Profile photo updated');
                  }
                  setAvatarLoading(false);
                }}
                disabled={avatarLoading}
                className="absolute -bottom-0.5 -right-0.5 w-5 h-5 sm:w-7 sm:h-7 bg-[#8B4513] text-white rounded-full flex items-center justify-center shadow-md border-2 border-white"
              >
                <Camera size={9} />
              </button>
            ) : (
              <label className="absolute -bottom-0.5 -right-0.5 w-5 h-5 sm:w-7 sm:h-7 bg-[#8B4513] text-white rounded-full flex items-center justify-center shadow-md border-2 border-white cursor-pointer">
                <Camera size={9} />
                <input type="file" accept="image/*" className="hidden" disabled={avatarLoading} onChange={e => e.target.files?.[0] && uploadAvatar(e.target.files[0])} />
              </label>
            )}
          </div>
          <div>
            <p className="text-[8px] sm:text-[10px] uppercase tracking-[0.18em] text-[#D4A017] font-black mb-0.5 sm:mb-1">Profile Dashboard</p>
            <h1 className="text-lg sm:text-2xl font-bold text-[#24160c] leading-tight mb-0.5 sm:mb-1">{user?.name || 'User'}</h1>
            <p className="text-xs sm:text-sm text-[#6f5a48]">{user?.phone || 'Mobile not added'}</p>
            <p className="text-xs sm:text-sm text-[#6f5a48]">{user?.email || ''}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4 sm:mt-8">
          <div onClick={() => navigate('/orders')} className="bg-[#FFFDF7] rounded-xl sm:rounded-2xl p-2 sm:p-3 text-center cursor-pointer active:bg-[#f8f0df] transition-colors border border-[#8B4513]/8">
            <span className="block text-base sm:text-xl font-bold text-[#24160c]">0</span>
            <span className="text-[10px] sm:text-xs text-[#6f5a48] font-medium">Orders</span>
          </div>
          <div className="bg-[#FFFDF7] rounded-xl sm:rounded-2xl p-2 sm:p-3 text-center border border-[#8B4513]/8">
            <span className="block text-base sm:text-xl font-bold text-[#24160c]">0</span>
            <span className="text-[10px] sm:text-xs text-[#6f5a48] font-medium">Notifications</span>
          </div>
          <div onClick={() => navigate('/wishlist')} className="bg-[#FFFDF7] rounded-xl sm:rounded-2xl p-2 sm:p-3 text-center cursor-pointer active:bg-[#f8f0df] transition-colors border border-[#8B4513]/8">
            <span className="block text-base sm:text-xl font-bold text-[#24160c]">{user?.wishlist?.length || 0}</span>
            <span className="text-[10px] sm:text-xs text-[#6f5a48] font-medium">Saved</span>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 space-y-2 sm:space-y-3">
        <div className="pt-1 sm:pt-2">
          <p className="text-[8px] sm:text-[10px] uppercase tracking-[0.16em] text-[#D4A017] font-black px-1 mb-2 sm:mb-3">Settings</p>
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-[#8B4513]/8 overflow-hidden">
            {settingsItems.map((item, idx) => (
              <motion.button
                key={idx}
                whileTap={{ scale: 0.98 }}
                onClick={item.action}
                className={`w-full flex items-center justify-between p-3 sm:p-4 ${idx < settingsItems.length - 1 ? 'border-b border-[#8B4513]/8' : ''}`}
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center ${item.danger ? 'bg-red-50 text-red-500' : 'bg-[#f8f0df] text-[#8B4513]'}`}>
                    <item.icon size={16} />
                  </div>
                  <span className={`text-xs sm:text-base font-semibold ${item.danger ? 'text-red-600' : 'text-[#24160c]'}`}>{item.label}</span>
                </div>
                {!item.danger && <ChevronRight size={16} className="text-[#9a8c7f]" />}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
