import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Camera, Save, User } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import { cameraService } from '../services/cameraService';
import { Capacitor } from '@capacitor/core';
import { toast } from 'sonner';

export function EditProfile() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [saving, setSaving] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await authService.updateProfile(profileForm);
      updateUser(res.data);
      toast.success('Profile updated');
      navigate(-1);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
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
    <div className="min-h-full bg-[#FFFDF7] pb-4 sm:pb-6">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#8B4513] mb-3 sm:mb-6">
          <ArrowLeft size={15} /> Back
        </button>

        <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm border border-[#8B4513]/8">
          <div className="flex flex-col items-center mb-6">
            <p className="text-[8px] sm:text-[10px] uppercase tracking-[0.18em] text-[#D4A017] font-black mb-3">Edit Profile</p>

            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-0.5 sm:p-1 bg-gradient-to-tr from-[#8B4513] to-[#D4A017] relative">
              <div className="w-full h-full bg-white rounded-full overflow-hidden border-2 border-white">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#f8f0df] flex items-center justify-center text-[#8B4513] text-xl sm:text-2xl font-bold">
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
                  className="absolute -bottom-0.5 -right-0.5 w-6 h-6 sm:w-7 sm:h-7 bg-[#8B4513] text-white rounded-full flex items-center justify-center shadow-md border-2 border-white"
                >
                  <Camera size={10} />
                </button>
              ) : (
                <label className="absolute -bottom-0.5 -right-0.5 w-6 h-6 sm:w-7 sm:h-7 bg-[#8B4513] text-white rounded-full flex items-center justify-center shadow-md border-2 border-white cursor-pointer">
                  <Camera size={10} />
                  <input type="file" accept="image/*" className="hidden" disabled={avatarLoading} onChange={e => e.target.files?.[0] && uploadAvatar(e.target.files[0])} />
                </label>
              )}
            </div>
          </div>

          <div className="space-y-3 sm:space-y-4">
            <input
              value={profileForm.name}
              onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full bg-[#FFFDF7] border border-[#8B4513]/10 rounded-xl px-4 py-3 sm:py-3.5 text-sm sm:text-base outline-none focus:ring-2 focus:ring-[#D4A017]/30"
              placeholder="Full Name"
            />
            <input
              value={profileForm.email}
              onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
              className="w-full bg-[#FFFDF7] border border-[#8B4513]/10 rounded-xl px-4 py-3 sm:py-3.5 text-sm sm:text-base outline-none focus:ring-2 focus:ring-[#D4A017]/30"
              placeholder="Email Address"
              type="email"
            />
            <button
              onClick={saveProfile}
              disabled={saving}
              className="w-full bg-[#8B4513] text-white rounded-xl py-3 sm:py-3.5 font-bold text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-[#6f3610] transition-colors"
            >
              <Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
