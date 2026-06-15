import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { firebaseAuth, googleProvider } from '../services/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import {
  getRedirectResult,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signInWithRedirect,
  type ConfirmationResult,
} from 'firebase/auth';

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 mt-4">
      <button
        onClick={() => onChange(!checked)}
        className={`mt-0.5 w-4 h-4 rounded-[3px] border-2 flex items-center justify-center shrink-0 transition-all ${checked ? 'bg-[#8B4513] border-[#8B4513]' : 'border-[#b5a89a] bg-white'}`}
        aria-label="Accept terms"
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 fill-white">
            <path d="M10.28 2.22a.75.75 0 0 1 0 1.06l-6 6a.75.75 0 0 1-1.06 0l-3-3a.75.75 0 0 1 1.06-1.06L3.75 7.69l5.47-5.47a.75.75 0 0 1 1.06 0Z" />
          </svg>
        )}
      </button>
      <p className="text-[11px] leading-relaxed text-[#7b6a58] select-none">{label}</p>
    </div>
  );
}

function InputField({ label, value, onChange, placeholder, type = 'text', prefix, error }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string; prefix?: string; error?: string;
}) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-[#5a4a3a] uppercase tracking-wider mb-1.5">{label}</label>
      <div className={`flex items-stretch border rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#D4A017]/30 focus-within:border-[#D4A017]/50 transition-all ${error ? 'border-red-400' : 'border-[#8B4513]/12'}`}>
        {prefix && (
          <div className="flex items-center gap-1 bg-[#8B4513]/5 px-3 border-r border-[#8B4513]/10 shrink-0">
            <span className="text-[11px] font-semibold text-[#5a4a3a]">{prefix}</span>
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 text-sm text-[#24160c] px-3 py-3 outline-none bg-transparent placeholder:text-[#b5a89a] font-medium tracking-wide"
        />
      </div>
      {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function PasswordField({ label, value, onChange, placeholder, error }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string; error?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="block text-[11px] font-semibold text-[#5a4a3a] uppercase tracking-wider mb-1.5">{label}</label>
      <div className={`flex items-stretch border rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#D4A017]/30 focus-within:border-[#D4A017]/50 transition-all ${error ? 'border-red-400' : 'border-[#8B4513]/12'}`}>
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 text-sm text-[#24160c] px-3 py-3 outline-none bg-transparent placeholder:text-[#b5a89a] font-medium tracking-wide"
        />
        <button
          onClick={() => setShow(!show)}
          className="px-3 flex items-center text-[#7b6a58] hover:text-[#24160c] transition-colors"
          tabIndex={-1}
          type="button"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

const tabs = ['login', 'signup'] as const;
type Tab = (typeof tabs)[number];

export function Login() {
  const navigate = useNavigate();
  const { login, register, firebaseLogin, user, isLoading } = useAuth();
  const [tab, setTab] = useState<Tab>('login');
  const [loading, setLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupAgreed, setSignupAgreed] = useState(false);
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtpValue, setPhoneOtpValue] = useState('');
  const [phoneOtpVerified, setPhoneOtpVerified] = useState(false);
  const [phoneOtpLoading, setPhoneOtpLoading] = useState(false);
  const [phoneOtpError, setPhoneOtpError] = useState('');
  const [phoneResendCooldown, setPhoneResendCooldown] = useState(0);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [firebaseIdToken, setFirebaseIdToken] = useState('');

  const [loginError, setLoginError] = useState('');
  const [signupErrors, setSignupErrors] = useState<Record<string, string>>({});

  const loginValid = loginEmail.trim().length > 0 && loginPassword.length > 0;

  useEffect(() => {
    if (isLoading || !user) return;
    navigate(user.role === 'admin' ? '/admin/dashboard' : '/', { replace: true });
  }, [isLoading, navigate, user]);

  useEffect(() => {
    getRedirectResult(firebaseAuth)
      .then(async (result) => {
        if (!result?.user) return;
        console.log('[Auth] Google redirect sign-in succeeded:', result.user.uid);
        setLoading(true);
        const idToken = await result.user.getIdToken();
        const res = await firebaseLogin(idToken, {
          name: result.user.displayName,
          email: result.user.email,
          avatar: result.user.photoURL,
        });
        toast.success('Signed in with Google');
        navigate(res?.user?.role === 'admin' ? '/admin/dashboard' : '/', { replace: true });
      })
      .catch((error) => {
        console.error('[Auth] Google redirect sign-in failed:', error);
        toast.error(error?.message || 'Google login failed');
      })
      .finally(() => setLoading(false));
  }, [firebaseLogin, navigate]);

  const getSignupErrors = () => {
    const errs: Record<string, string> = {};
    if (signupName.trim().length < 2) errs.name = 'Name is required';
    if (signupPhone.replace(/\D/g, '').length !== 10) errs.phone = 'Valid 10-digit mobile required';
    if (!signupEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail)) errs.email = 'Valid email required';
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(signupPassword)) {
      errs.password = 'Use 8+ chars with uppercase, lowercase and number';
    }
    if (!phoneOtpVerified || !firebaseIdToken) errs.phoneOtp = 'Please verify your mobile number first';
    return errs;
  };

  const handleLogin = async () => {
    if (!loginValid) return;
    setLoginError('');
    setLoading(true);
    try {
      const res = await login(loginEmail.trim(), loginPassword);
      if (rememberMe) {
        localStorage.setItem('remembered_email', loginEmail.trim());
      } else {
        localStorage.removeItem('remembered_email');
      }
      const userRole = res?.user?.role;
      toast.success('Welcome back to Nut Delight!');
      if (userRole === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err: any) {
      if (!err.response) {
        setLoginError('Cannot connect to server');
        toast.error('Cannot connect to server');
      } else {
        const msg = err.response?.data?.message || 'Invalid email/mobile or password';
        setLoginError(msg);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendPhoneOtp = async () => {
    const phone = signupPhone.replace(/\D/g, '');
    if (phone.length !== 10) {
      setPhoneOtpError('Please enter a valid 10-digit mobile number');
      return;
    }
    setPhoneOtpLoading(true);
    setPhoneOtpError('');
    try {
      console.log('[Auth] Sending Firebase phone OTP to:', `+91${phone}`);
      const verifier = new RecaptchaVerifier(firebaseAuth, 'firebase-recaptcha-container', {
        size: 'invisible',
        callback: () => console.log('[Auth] Firebase reCAPTCHA solved'),
        'expired-callback': () => console.warn('[Auth] Firebase reCAPTCHA expired'),
      });
      const result = await signInWithPhoneNumber(firebaseAuth, `+91${phone}`, verifier);
      setConfirmationResult(result);
      setPhoneOtpSent(true);
      setPhoneOtpVerified(false);
      setFirebaseIdToken('');
      toast.success('OTP sent to your mobile number');
      setPhoneResendCooldown(30);
      const timer = setInterval(() => {
        setPhoneResendCooldown(prev => {
          if (prev <= 1) { clearInterval(timer); return 0; }
          return prev - 1;
        });
      }, 1000);
      console.log('[Auth] Firebase phone OTP sent successfully');
    } catch (err: any) {
      console.error('[Auth] Firebase phone OTP send failed:', err);
      const msg = err?.message || 'Failed to send mobile OTP';
      setPhoneOtpError(msg);
      toast.error(msg);
    } finally {
      setPhoneOtpLoading(false);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    if (!confirmationResult) {
      setPhoneOtpError('Please request a new OTP');
      return;
    }
    if (!phoneOtpValue.trim() || phoneOtpValue.length !== 6) {
      setPhoneOtpError('Please enter the 6-digit OTP');
      return;
    }
    setPhoneOtpLoading(true);
    setPhoneOtpError('');
    try {
      console.log('[Auth] Verifying Firebase phone OTP');
      const credential = await confirmationResult.confirm(phoneOtpValue.trim());
      const idToken = await credential.user.getIdToken();
      setFirebaseIdToken(idToken);
      setPhoneOtpVerified(true);
      toast.success('Mobile number verified successfully');
      console.log('[Auth] Firebase phone OTP verified:', credential.user.phoneNumber);
    } catch (err: any) {
      console.error('[Auth] Firebase phone OTP verification failed:', err);
      const msg = err?.message || 'Invalid or expired OTP';
      setPhoneOtpError(msg);
      toast.error(msg);
    } finally {
      setPhoneOtpLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      console.log('[Auth] Starting Google login');
      const isNative = Boolean((window as any).Capacitor?.isNativePlatform?.());
      if (isNative) {
        await signInWithRedirect(firebaseAuth, googleProvider);
        return;
      }
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      console.log('[Auth] Google popup sign-in succeeded:', result.user.uid);
      const idToken = await result.user.getIdToken();
      const res = await firebaseLogin(idToken, {
        name: result.user.displayName,
        email: result.user.email,
        avatar: result.user.photoURL,
      });
      toast.success('Signed in with Google');
      navigate(res?.user?.role === 'admin' ? '/admin/dashboard' : '/', { replace: true });
    } catch (err: any) {
      console.error('[Auth] Google login failed:', err);
      if (err?.code === 'auth/popup-blocked' || err?.code === 'auth/popup-closed-by-user') {
        await signInWithRedirect(firebaseAuth, googleProvider);
        return;
      }
      const msg = err?.response?.data?.message || err?.message || 'Google login failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    const errs = getSignupErrors();
    setSignupErrors(errs);
    if (Object.keys(errs).length > 0 || !signupAgreed) return;
    setLoading(true);
    try {
      await register(signupName.trim(), signupEmail.trim(), signupPassword, signupPhone.replace(/\D/g, ''), firebaseIdToken);
      toast.success('Account created! Welcome to Nut Delight!');
      navigate('/');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Something went wrong. Please try again.';
      toast.error(msg);
      if (Array.isArray(err.response?.data?.errors)) {
        const serverErrors: Record<string, string> = {};
        err.response.data.errors.forEach((e: string) => {
          serverErrors.password = e;
        });
        setSignupErrors(prev => ({ ...prev, ...serverErrors }));
      }
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (t: Tab) => {
    setTab(t);
    setLoginError('');
    setSignupErrors({});
    setPhoneOtpSent(false);
    setPhoneOtpValue('');
    setPhoneOtpVerified(false);
    setPhoneOtpError('');
    setPhoneResendCooldown(0);
    setConfirmationResult(null);
    setFirebaseIdToken('');
  };

  return (
    <div className="flex items-start justify-center min-h-[calc(100vh-9.5rem)] px-4 py-8 sm:py-12 lg:py-16">
      <div className="w-full max-w-[380px]">
        <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(139,69,19,0.08),0_8px_32px_rgba(139,69,19,0.04)] border border-[#8B4513]/5 overflow-hidden">
          <div className="p-6 sm:p-7">
            <div className="flex items-center justify-center mb-6">
              <svg viewBox="0 0 40 40" fill="none" className="w-9 h-9">
                <ellipse cx="20" cy="22" rx="13" ry="10" fill="#D4A017" opacity={0.3} />
                <ellipse cx="20" cy="21" rx="10" ry="7.5" fill="#8B4513" opacity={0.15} />
                <path d="M20 12c0-2 1-4 3-5 3 1 5 4 5 7 0 0-2-1-4-1-2 0-4 1-4-1Z" fill="#D4A017" opacity={0.5} />
                <path d="M20 14c0-1.5.8-3 2-3.5 1.5.5 2.5 2 2.5 3.5 0 0-1-.5-2-.5s-2.5.5-2.5.5Z" fill="#8B4513" opacity={0.3} />
              </svg>
            </div>

            <div className="flex bg-[#8B4513]/5 rounded-lg p-0.5 mb-6">
              {tabs.map(t => (
                <button
                  key={t}
                  onClick={() => switchTab(t)}
                  className={`flex-1 text-sm font-bold py-2 rounded-md transition-all ${
                    tab === t
                      ? 'bg-white text-[#24160c] shadow-sm'
                      : 'text-[#7b6a58] hover:text-[#24160c]'
                  }`}
                >
                  {t === 'login' ? 'Login' : 'Sign Up'}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {tab === 'login' ? (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.2 }}
                >
                  <h1 className="text-center text-xl font-bold text-[#24160c] tracking-tight">Welcome Back</h1>
                  <p className="text-center text-xs text-[#7b6a58] mt-1 mb-5">Sign in to your Nut Delight account</p>

                  <InputField
                    label="Email or Mobile"
                    value={loginEmail}
                    onChange={v => { setLoginEmail(v); setLoginError(''); }}
                    placeholder="john@example.com or 9876543210"
                  />

                  <div className="mt-3">
                    <PasswordField
                      label="Password"
                      value={loginPassword}
                      onChange={v => { setLoginPassword(v); setLoginError(''); }}
                      placeholder="Enter your password"
                      error={loginError}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={e => setRememberMe(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-[#b5a89a] text-[#8B4513] focus:ring-[#D4A017]/30 accent-[#8B4513]"
                      />
                      <span className="text-[11px] text-[#7b6a58]">Remember me</span>
                    </label>
                    <button
                      onClick={() => navigate('/forgot-password')}
                      className="text-[11px] text-[#8B4513] font-semibold hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    onClick={handleLogin}
                    disabled={!loginValid || loading}
                    className="w-full bg-[#8B4513] text-white font-bold text-sm py-3 rounded-xl mt-4 shadow-lg shadow-[#8B4513]/20 hover:bg-[#6f3610] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-[2px] border-white/30 border-t-white rounded-full animate-spin" />
                        Signing in...
                      </span>
                    ) : (
                      'LOGIN'
                    )}
                  </button>

                  <div className="flex items-center gap-3 mt-4">
                    <div className="flex-1 h-px bg-[#8B4513]/8" />
                    <span className="text-[10px] text-[#b5a89a] font-medium uppercase tracking-wider">OR</span>
                    <div className="flex-1 h-px bg-[#8B4513]/8" />
                  </div>

                  <button
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2.5 text-sm font-medium py-2.5 mt-3 rounded-xl border border-[#8B4513]/10 hover:border-[#8B4513]/20 hover:text-[#8B4513] text-[#7b6a58] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Continue with Google
                  </button>

                  <button onClick={() => switchTab('signup')} className="w-full text-center text-xs text-[#7b6a58] mt-4 hover:text-[#24160c] transition-colors">
                    Don't have an account?{' '}
                    <span className="text-[#8B4513] font-bold hover:underline">Sign up</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="signup"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  <h1 className="text-center text-xl font-bold text-[#24160c] tracking-tight">Create Account</h1>
                  <p className="text-center text-xs text-[#7b6a58] mt-1 mb-5">Join Nut Delight for exclusive offers and easy ordering</p>

                  <InputField
                    label="Full Name"
                    value={signupName}
                    onChange={v => setSignupName(v)}
                    placeholder="John Doe"
                    error={signupErrors.name}
                  />

                  <div className="mt-3">
                    <label className="block text-[11px] font-semibold text-[#5a4a3a] uppercase tracking-wider mb-1.5">Mobile Number</label>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <div className={`flex items-stretch border rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#D4A017]/30 focus-within:border-[#D4A017]/50 transition-all ${signupErrors.phone ? 'border-red-400' : 'border-[#8B4513]/12'}`}>
                          <div className="flex items-center gap-1 bg-[#8B4513]/5 px-3 border-r border-[#8B4513]/10 shrink-0">
                            <span className="text-[11px] font-semibold text-[#5a4a3a]">+91</span>
                          </div>
                          <input
                            type="text"
                            value={signupPhone}
                            onChange={e => {
                              setSignupPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                              setPhoneOtpError('');
                              setPhoneOtpVerified(false);
                              setPhoneOtpSent(false);
                              setPhoneOtpValue('');
                              setFirebaseIdToken('');
                              setConfirmationResult(null);
                            }}
                            placeholder="98765 43210"
                            className="flex-1 text-sm text-[#24160c] px-3 py-3 outline-none bg-transparent placeholder:text-[#b5a89a] font-medium tracking-wide"
                          />
                        </div>
                        {signupErrors.phone && <p className="text-[10px] text-red-500 mt-1">{signupErrors.phone}</p>}
                      </div>
                      <button
                        onClick={handleSendPhoneOtp}
                        disabled={phoneOtpLoading || phoneOtpVerified || signupPhone.length !== 10 || phoneResendCooldown > 0}
                        className={`px-3 py-3 rounded-xl font-bold text-xs transition-all shrink-0 ${
                          phoneOtpVerified
                            ? 'bg-green-50 text-green-600 border border-green-200'
                            : 'bg-[#8B4513] text-white hover:bg-[#6f3610] shadow-lg shadow-[#8B4513]/20 disabled:opacity-40 disabled:cursor-not-allowed'
                        }`}
                      >
                        {phoneOtpLoading ? (
                          <span className="flex items-center gap-1">
                            <div className="w-3 h-3 border-[2px] border-white/30 border-t-white rounded-full animate-spin" />
                          </span>
                        ) : phoneOtpVerified ? (
                          <ShieldCheck size={18} />
                        ) : phoneResendCooldown > 0 ? (
                          `${phoneResendCooldown}s`
                        ) : phoneOtpSent ? (
                          'Resend'
                        ) : (
                          'Send OTP'
                        )}
                      </button>
                    </div>
                  </div>

                  {phoneOtpSent && !phoneOtpVerified && (
                    <div className="mt-3 animate-[fadeIn_0.2s_ease-out]">
                      <label className="block text-[11px] font-semibold text-[#5a4a3a] uppercase tracking-wider mb-1.5">Mobile OTP</label>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <div className={`flex items-stretch border rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#D4A017]/30 focus-within:border-[#D4A017]/50 transition-all ${phoneOtpError || signupErrors.phoneOtp ? 'border-red-400' : 'border-[#8B4513]/12'}`}>
                            <input
                              type="text"
                              value={phoneOtpValue}
                              onChange={e => { setPhoneOtpValue(e.target.value.replace(/\D/g, '').slice(0, 6)); setPhoneOtpError(''); }}
                              placeholder="000000"
                              maxLength={6}
                              className="flex-1 text-lg text-[#24160c] py-3 px-3 outline-none bg-transparent placeholder:text-[#b5a89a] font-bold tracking-[0.3em] text-center"
                            />
                          </div>
                        </div>
                        <button
                          onClick={handleVerifyPhoneOtp}
                          disabled={phoneOtpLoading || phoneOtpValue.length !== 6}
                          className="px-4 py-3 rounded-xl font-bold text-xs bg-[#D4A017] text-white hover:bg-[#b8910f] shadow-lg shadow-[#D4A017]/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                        >
                          {phoneOtpLoading ? (
                            <span className="flex items-center gap-1">
                              <div className="w-3 h-3 border-[2px] border-white/30 border-t-white rounded-full animate-spin" />
                            </span>
                          ) : (
                            'Verify OTP'
                          )}
                        </button>
                      </div>
                      {(phoneOtpError || signupErrors.phoneOtp) && <p className="text-[10px] text-red-500 mt-1">{phoneOtpError || signupErrors.phoneOtp}</p>}
                    </div>
                  )}

                  {phoneOtpVerified && (
                    <div className="mt-3 flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2.5">
                      <ShieldCheck size={16} className="text-green-600 shrink-0" />
                      <span className="text-[11px] font-semibold text-green-700">Mobile number verified successfully</span>
                    </div>
                  )}

                  <div className="mt-3">
                    <InputField
                      label="Email Address"
                      type="email"
                      value={signupEmail}
                      onChange={setSignupEmail}
                      placeholder="john@example.com"
                      error={signupErrors.email}
                    />
                  </div>
                  <div id="firebase-recaptcha-container" />

                  <div className="mt-3">
                    <PasswordField
                      label="Password"
                      value={signupPassword}
                      onChange={v => setSignupPassword(v)}
                      placeholder="8+ chars, upper/lowercase, number"
                      error={signupErrors.password}
                    />
                  </div>

                  <Checkbox
                    checked={signupAgreed}
                    onChange={setSignupAgreed}
                    label={
                      <>By continuing, I agree to the{' '}
                        <button className="text-[#8B4513] font-medium hover:underline">Terms of Use</button>
                        {' & '}
                        <button className="text-[#8B4513] font-medium hover:underline">Privacy Policy</button>
                      </>
                    }
                  />

                  <button
                    onClick={handleSignup}
                    disabled={!signupAgreed || !phoneOtpVerified || !firebaseIdToken || loading}
                    className="w-full bg-[#8B4513] text-white font-bold text-sm py-3 rounded-xl mt-5 shadow-lg shadow-[#8B4513]/20 hover:bg-[#6f3610] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-[2px] border-white/30 border-t-white rounded-full animate-spin" />
                        Creating account...
                      </span>
                    ) : (
                      'CREATE ACCOUNT'
                    )}
                  </button>

                  <button onClick={() => switchTab('login')} className="w-full text-center text-xs text-[#7b6a58] mt-4 hover:text-[#24160c] transition-colors">
                    Already have an account?{' '}
                    <span className="text-[#8B4513] font-bold hover:underline">Login</span>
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
