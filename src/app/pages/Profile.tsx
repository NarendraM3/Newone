import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Bell, FileText, MapPin, LogOut, ChevronRight, Shield, Camera, Heart, Package, Save, KeyRound, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { cameraService } from '../services/cameraService';
import { authService } from '../services/authService';
import { Capacitor } from '@capacitor/core';
import { toast } from 'sonner';

export function Profile() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [mobileForm, setMobileForm] = useState({ phone: user?.phone || user?.mobileNumber || '', otp: '' });
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setProfileForm({ name: user?.name || '', email: user?.email || '' });
    setMobileForm(prev => ({ ...prev, phone: user?.phone || user?.mobileNumber || '' }));
  }, [user?.name, user?.email, user?.phone, user?.mobileNumber]);

  const menuItems = [
    { icon: Package, label: 'My Orders', path: '/orders' },
    { icon: Heart, label: 'Wishlist', path: '/wishlist' },
    { icon: MapPin, label: 'Saved Addresses', path: '/addresses' },
    { icon: Bell, label: 'Notifications', path: '/settings' },
    { icon: FileText, label: 'Privacy Policy', path: '/support' },
  ];

  if (user?.role === 'admin') {
    menuItems.unshift({ icon: Shield, label: 'Admin Dashboard', path: '/admin' });
  }

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await authService.updateProfile(profileForm);
      updateUser(res.data);
      toast.success('Profile updated');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    setSaving(true);
    try {
      await authService.updateProfile(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '' });
      toast.success('Password changed. Please login again on other devices.');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.response?.data?.errors?.[0] || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const sendMobileOtp = async () => {
    const phone = mobileForm.phone.replace(/\D/g, '').slice(-10);
    if (phone.length !== 10) {
      toast.error('Enter a valid 10-digit mobile number');
      return;
    }
    try {
      const res = await authService.sendOtp({ phone });
      setMobileOtpSent(true);
      toast.success(res.data.otp ? `OTP sent: ${res.data.otp}` : 'OTP sent');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    }
  };

  const changeMobile = async () => {
    const phone = mobileForm.phone.replace(/\D/g, '').slice(-10);
    setSaving(true);
    try {
      await authService.verifyPhoneOtp({ phone, otp: mobileForm.otp });
      const res = await authService.updateProfile({ phone });
      updateUser(res.data);
      setMobileOtpSent(false);
      setMobileForm({ phone, otp: '' });
      toast.success('Mobile number updated');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update mobile');
    } finally {
      setSaving(false);
    }
  };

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
    <div className="min-h-full bg-[#FFFDF7] pb-6">
      <div className="bg-white px-6 pt-8 pb-8 lg:pt-6 rounded-b-3xl shadow-sm mb-6 relative border-b border-[#8B4513]/8">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-[#8B4513] to-[#D4A017] relative">
            <div className="w-full h-full bg-white rounded-full overflow-hidden border-2 border-white">
              {user?.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-[#f8f0df] flex items-center justify-center text-[#8B4513] text-2xl font-bold">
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
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#8B4513] text-white rounded-full flex items-center justify-center shadow-md border-2 border-white"
              >
                <Camera size={12} />
              </button>
            ) : (
              <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#8B4513] text-white rounded-full flex items-center justify-center shadow-md border-2 border-white cursor-pointer">
                <Camera size={12} />
                <input type="file" accept="image/*" className="hidden" disabled={avatarLoading} onChange={e => e.target.files?.[0] && uploadAvatar(e.target.files[0])} />
              </label>
            )}
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#D4A017] font-black mb-1">Profile Dashboard</p>
            <h1 className="text-2xl font-bold text-[#24160c] leading-tight mb-1">{user?.name || 'User'}</h1>
            <p className="text-[#6f5a48] text-sm">{user?.phone || 'Mobile not added'}</p>
            <p className="text-[#6f5a48] text-sm">{user?.email || ''}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-8">
          <div onClick={() => navigate('/orders')} className="bg-[#FFFDF7] rounded-2xl p-3 text-center cursor-pointer active:bg-[#f8f0df] transition-colors border border-[#8B4513]/8">
            <span className="block text-xl font-bold text-[#24160c]">0</span>
            <span className="text-xs text-[#6f5a48] font-medium">Orders</span>
          </div>
          <div className="bg-[#FFFDF7] rounded-2xl p-3 text-center border border-[#8B4513]/8">
            <span className="block text-xl font-bold text-[#24160c]">0</span>
            <span className="text-xs text-[#6f5a48] font-medium">Notifications</span>
          </div>
          <div onClick={() => navigate('/wishlist')} className="bg-[#FFFDF7] rounded-2xl p-3 text-center cursor-pointer active:bg-[#f8f0df] transition-colors border border-[#8B4513]/8">
            <span className="block text-xl font-bold text-[#24160c]">{user?.wishlist?.length || 0}</span>
            <span className="text-xs text-[#6f5a48] font-medium">Saved</span>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-3">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#8B4513]/8 space-y-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#D4A017] font-black">Account Details</p>
            <p className="text-xs text-[#6f5a48] mt-1">Registered {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</p>
          </div>
          <input
            value={profileForm.name}
            onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
            className="w-full bg-[#FFFDF7] border border-[#8B4513]/10 rounded-xl px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/30"
            placeholder="Name"
          />
          <input
            value={profileForm.email}
            onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
            className="w-full bg-[#FFFDF7] border border-[#8B4513]/10 rounded-xl px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#D4A017]/30"
            placeholder="Email"
            type="email"
          />
          <button onClick={saveProfile} disabled={saving} className="w-full bg-[#8B4513] text-white rounded-xl py-3 font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50">
            <Save size={16} /> Save Profile
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#8B4513]/8 space-y-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#D4A017] font-black">Change Mobile</p>
          <div className="flex gap-2">
            <input
              value={mobileForm.phone}
              onChange={e => setMobileForm({ ...mobileForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10), otp: '' })}
              className="flex-1 bg-[#FFFDF7] border border-[#8B4513]/10 rounded-xl px-3 py-3 text-sm outline-none"
              placeholder="Mobile Number"
            />
            <button onClick={sendMobileOtp} className="bg-[#8B4513] text-white rounded-xl px-3 font-bold text-xs">
              <Phone size={16} />
            </button>
          </div>
          {mobileOtpSent && (
            <div className="flex gap-2">
              <input
                value={mobileForm.otp}
                onChange={e => setMobileForm({ ...mobileForm, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                className="flex-1 bg-[#FFFDF7] border border-[#8B4513]/10 rounded-xl px-3 py-3 text-sm outline-none"
                placeholder="OTP"
              />
              <button onClick={changeMobile} disabled={saving || mobileForm.otp.length !== 6} className="bg-[#D4A017] text-white rounded-xl px-4 font-bold text-xs disabled:opacity-50">Verify</button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#8B4513]/8 space-y-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#D4A017] font-black">Change Password</p>
          <input
            value={passwordForm.currentPassword}
            onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
            className="w-full bg-[#FFFDF7] border border-[#8B4513]/10 rounded-xl px-3 py-3 text-sm outline-none"
            placeholder="Current Password"
            type="password"
          />
          <input
            value={passwordForm.newPassword}
            onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            className="w-full bg-[#FFFDF7] border border-[#8B4513]/10 rounded-xl px-3 py-3 text-sm outline-none"
            placeholder="New Password"
            type="password"
          />
          <button onClick={changePassword} disabled={saving || !passwordForm.currentPassword || !passwordForm.newPassword} className="w-full bg-[#8B4513] text-white rounded-xl py-3 font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50">
            <KeyRound size={16} /> Change Password
          </button>
        </div>

        {menuItems.map((item, idx) => (
          <motion.button
            key={idx}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(item.path)}
            className="w-full bg-white p-4 rounded-2xl flex items-center justify-between shadow-sm border border-[#8B4513]/8"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center text-[#8B4513]">
                <item.icon size={20} />
              </div>
              <span className="font-semibold text-[#24160c]">{item.label}</span>
            </div>
            <ChevronRight size={20} className="text-[#9a8c7f]" />
          </motion.button>
        ))}

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className="w-full bg-red-50 p-4 rounded-2xl flex items-center justify-between shadow-sm border border-red-100 mt-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-red-500">
              <LogOut size={20} />
            </div>
            <span className="font-semibold text-red-600">Logout</span>
          </div>
        </motion.button>
      </div>
    </div>
  );
}
