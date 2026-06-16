import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { ArrowLeft, Check, Eye, EyeOff, Mail, Lock, KeyRound } from 'lucide-react';
import { authService } from '../services/authService';

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: '8+ characters', pass: password.length >= 8 },
    { label: 'Uppercase letter', pass: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', pass: /[a-z]/.test(password) },
    { label: 'Number', pass: /[0-9]/.test(password) },
    { label: 'Special character', pass: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ];
  const score = checks.filter(c => c.pass).length;

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1.5">
        {checks.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i < score ? 'bg-[#8B4513]' : 'bg-gray-200'}`} />
        ))}
      </div>
      <div className="space-y-0.5">
        {checks.map((c, i) => (
          <div key={i} className="flex items-center gap-1.5 text-[10px]">
            {c.pass ? <Check size={10} className="text-green-500" /> : <div className="w-2.5 h-2.5 rounded-full border border-gray-300" />}
            <span className={c.pass ? 'text-green-700' : 'text-gray-500'}>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

type Step = 'email' | 'otp' | 'reset' | 'success';

export function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('email');
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState('');

  const handleSendOtp = async () => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authService.forgotPassword({ email: email.trim() });
      toast.success('OTP sent to your email');
      setStep('otp');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to send OTP';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim() || otp.length !== 6) {
      setError('Please enter the 6-digit OTP');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authService.verifyOtp({ email: email.trim(), otp: otp.trim() });
      toast.success('OTP verified');
      setStep('reset');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid or expired OTP';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const passwordErrors: string[] = [];
    if (password.length < 8) passwordErrors.push('Minimum 8 characters');
    if (!/[A-Z]/.test(password)) passwordErrors.push('At least 1 uppercase letter');
    if (!/[a-z]/.test(password)) passwordErrors.push('At least 1 lowercase letter');
    if (!/[0-9]/.test(password)) passwordErrors.push('At least 1 number');
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) passwordErrors.push('At least 1 special character');

    if (passwordErrors.length > 0) {
      setError(passwordErrors[0]);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authService.resetPassword({ email: email.trim(), otp: otp.trim(), password });
      toast.success('Password reset successfully!');
      setStep('success');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to reset password';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-start justify-center min-h-dvh px-4 pt-8 pb-24 sm:py-12 lg:py-16 overflow-y-auto">
      <div className="w-full max-w-[380px]">
        <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(139,69,19,0.08),0_8px_32px_rgba(139,69,19,0.04)] border border-[#8B4513]/5 overflow-hidden">
          <div className="p-5 sm:p-7">
            <button
              onClick={() => step === 'email' ? navigate('/login') : setStep('email')}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8B4513] hover:underline mb-4"
            >
              <ArrowLeft size={14} /> Back to {step === 'email' ? 'Login' : step === 'otp' ? 'Email' : 'OTP'}
            </button>

            <AnimatePresence mode="wait">
              {step === 'email' && (
                <motion.div
                  key="email"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center justify-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-[#8B4513]/10 flex items-center justify-center">
                      <Lock size={22} className="text-[#8B4513]" />
                    </div>
                  </div>
                  <h1 className="text-center text-xl font-bold text-[#24160c] tracking-tight">Forgot Password?</h1>
                  <p className="text-center text-xs text-[#7b6a58] mt-1 mb-5">
                    Enter your email address and we'll send you a OTP to reset your password.
                  </p>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#5a4a3a] uppercase tracking-wider mb-1.5">Email Address</label>
                    <div className={`flex items-stretch border rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#D4A017]/30 focus-within:border-[#D4A017]/50 transition-all ${error ? 'border-red-400' : 'border-[#8B4513]/12'}`}>
                      <div className="flex items-center pl-3 pr-2 text-[#7b6a58]">
                        <Mail size={16} />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={e => { setEmail(e.target.value); setError(''); }}
                        placeholder="john@example.com"
                        className="flex-1 text-sm text-[#24160c] py-3 pr-3 outline-none bg-transparent placeholder:text-[#b5a89a] font-medium tracking-wide"
                      />
                    </div>
                    {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
                  </div>

                  <button
                    onClick={handleSendOtp}
                    disabled={loading || !email.trim()}
                    className="w-full bg-[#8B4513] text-white font-bold text-sm py-3 rounded-xl mt-5 shadow-lg shadow-[#8B4513]/20 hover:bg-[#6f3610] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-[2px] border-white/30 border-t-white rounded-full animate-spin" />
                        Sending OTP...
                      </span>
                    ) : (
                      'SEND OTP'
                    )}
                  </button>
                </motion.div>
              )}

              {step === 'otp' && (
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center justify-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-[#8B4513]/10 flex items-center justify-center">
                      <KeyRound size={22} className="text-[#8B4513]" />
                    </div>
                  </div>
                  <h1 className="text-center text-xl font-bold text-[#24160c] tracking-tight">Enter OTP</h1>
                  <p className="text-center text-xs text-[#7b6a58] mt-1 mb-5">
                    A 6-digit OTP has been sent to <strong className="text-[#24160c]">{email}</strong>
                  </p>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#5a4a3a] uppercase tracking-wider mb-1.5">OTP</label>
                    <div className={`flex items-stretch border rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#D4A017]/30 focus-within:border-[#D4A017]/50 transition-all ${error ? 'border-red-400' : 'border-[#8B4513]/12'}`}>
                      <input
                        type="text"
                        value={otp}
                        onChange={e => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                        placeholder="000000"
                        maxLength={6}
                        className="flex-1 text-lg text-[#24160c] py-3 px-3 outline-none bg-transparent placeholder:text-[#b5a89a] font-bold tracking-[0.3em] text-center"
                      />
                    </div>
                    {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
                  </div>

                  <button
                    onClick={handleVerifyOtp}
                    disabled={loading || otp.length !== 6}
                    className="w-full bg-[#8B4513] text-white font-bold text-sm py-3 rounded-xl mt-5 shadow-lg shadow-[#8B4513]/20 hover:bg-[#6f3610] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-[2px] border-white/30 border-t-white rounded-full animate-spin" />
                        Verifying...
                      </span>
                    ) : (
                      'VERIFY OTP'
                    )}
                  </button>

                  <button
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="w-full text-center text-xs text-[#8B4513] font-semibold mt-3 hover:underline"
                  >
                    Resend OTP
                  </button>
                </motion.div>
              )}

              {step === 'reset' && (
                <motion.div
                  key="reset"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center justify-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-[#8B4513]/10 flex items-center justify-center">
                      <Lock size={22} className="text-[#8B4513]" />
                    </div>
                  </div>
                  <h1 className="text-center text-xl font-bold text-[#24160c] tracking-tight">Create New Password</h1>
                  <p className="text-center text-xs text-[#7b6a58] mt-1 mb-5">
                    Your new password must be different from previously used passwords.
                  </p>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#5a4a3a] uppercase tracking-wider mb-1.5">New Password</label>
                    <div className={`flex items-stretch border rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#D4A017]/30 focus-within:border-[#D4A017]/50 transition-all ${error ? 'border-red-400' : 'border-[#8B4513]/12'}`}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={e => { setPassword(e.target.value); setError(''); }}
                        placeholder="New password"
                        className="flex-1 text-sm text-[#24160c] px-3 py-3 outline-none bg-transparent placeholder:text-[#b5a89a] font-medium tracking-wide"
                      />
                      <button
                        onClick={() => setShowPassword(!showPassword)}
                        className="px-3 flex items-center text-[#7b6a58] hover:text-[#24160c] transition-colors"
                        tabIndex={-1}
                        type="button"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <PasswordStrength password={password} />
                    {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
                  </div>

                  <div className="mt-3">
                    <label className="block text-[11px] font-semibold text-[#5a4a3a] uppercase tracking-wider mb-1.5">Confirm Password</label>
                    <div className={`flex items-stretch border rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#D4A017]/30 focus-within:border-[#D4A017]/50 transition-all ${error ? 'border-red-400' : 'border-[#8B4513]/12'}`}>
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={e => { setConfirmPassword(e.target.value); setError(''); }}
                        placeholder="Re-enter new password"
                        className="flex-1 text-sm text-[#24160c] px-3 py-3 outline-none bg-transparent placeholder:text-[#b5a89a] font-medium tracking-wide"
                      />
                      <button
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="px-3 flex items-center text-[#7b6a58] hover:text-[#24160c] transition-colors"
                        tabIndex={-1}
                        type="button"
                      >
                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {confirmPassword && password !== confirmPassword && (
                      <p className="text-[10px] text-red-500 mt-1">Passwords do not match</p>
                    )}
                  </div>

                  <button
                    onClick={handleResetPassword}
                    disabled={loading || !password || !confirmPassword}
                    className="w-full bg-[#8B4513] text-white font-bold text-sm py-3 rounded-xl mt-5 shadow-lg shadow-[#8B4513]/20 hover:bg-[#6f3610] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-[2px] border-white/30 border-t-white rounded-full animate-spin" />
                        Resetting...
                      </span>
                    ) : (
                      'RESET PASSWORD'
                    )}
                  </button>
                </motion.div>
              )}

              {step === 'success' && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex items-center justify-center mb-4">
                    <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center">
                      <Check size={28} className="text-green-500" />
                    </div>
                  </div>
                  <h1 className="text-center text-xl font-bold text-[#24160c] tracking-tight">Password Reset!</h1>
                  <p className="text-center text-xs text-[#7b6a58] mt-1 mb-5">
                    Your password has been successfully reset. You can now log in with your new password.
                  </p>

                  <button
                    onClick={() => navigate('/login')}
                    className="w-full bg-[#8B4513] text-white font-bold text-sm py-3 rounded-xl mt-2 shadow-lg shadow-[#8B4513]/20 hover:bg-[#6f3610] active:scale-[0.98] transition-all"
                  >
                    BACK TO LOGIN
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
