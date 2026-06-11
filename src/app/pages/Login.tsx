import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

function FormatPhone({ value }: { value: string }) {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 5) return <>{digits}</>;
  return <>{`${digits.slice(0, 5)} ${digits.slice(5)}`}</>;
}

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

function InputField({ label, value, onChange, placeholder, type = 'text', prefix }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string; prefix?: string;
}) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-[#5a4a3a] uppercase tracking-wider mb-1.5">{label}</label>
      <div className="flex items-stretch border border-[#8B4513]/12 rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#D4A017]/30 focus-within:border-[#D4A017]/50 transition-all">
        {prefix && (
          <div className="flex items-center gap-1 bg-[#8B4513]/5 px-3 border-r border-[#8B4513]/10 shrink-0">
            <span className="text-[11px] font-semibold text-[#5a4a3a]">🇮🇳</span>
            <span className="text-sm font-semibold text-[#24160c]">{prefix}</span>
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
    </div>
  );
}

const tabs = ['login', 'signup'] as const;
type Tab = (typeof tabs)[number];

export function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [tab, setTab] = useState<Tab>('login');
  const [loading, setLoading] = useState(false);

  const [loginPhone, setLoginPhone] = useState('6306662023');
  const [loginAgreed, setLoginAgreed] = useState(false);

  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupAgreed, setSignupAgreed] = useState(false);

  const loginPhoneDigits = loginPhone.replace(/\D/g, '');
  const loginValid = loginPhoneDigits.length === 10;

  const signupValid = signupName.trim().length > 0 && signupPhone.replace(/\D/g, '').length === 10;

  const handleLogin = async () => {
    if (!loginValid || !loginAgreed) return;
    setLoading(true);
    try {
      await new Promise(r => setTimeout(r, 1200));
      const email = `user_${loginPhoneDigits}@nutdelight.app`;
      const password = 'nd_' + loginPhoneDigits;
      await login(email, password);
      toast.success('Welcome back to Nut Delight!');
      navigate('/home');
    } catch (err: any) {
      if (err.response?.status === 401) {
        await new Promise(r => setTimeout(r, 400));
        const email = `user_${loginPhoneDigits}@nutdelight.app`;
        const password = 'nd_' + loginPhoneDigits;
        await register('User', email, password, loginPhoneDigits);
        toast.success('Welcome to Nut Delight!');
        navigate('/home');
      } else {
        toast.error(err.response?.data?.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    if (!signupValid || !signupAgreed) return;
    setLoading(true);
    try {
      const email = signupEmail.trim() || `user_${signupPhone.replace(/\D/g, '')}@nutdelight.app`;
      const password = 'nd_' + signupPhone.replace(/\D/g, '');
      await register(signupName.trim(), email, password, signupPhone.replace(/\D/g, ''));
      toast.success('Account created! Welcome to Nut Delight!');
      navigate('/home');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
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
                  onClick={() => setTab(t)}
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
                  <h1 className="text-center text-xl font-bold text-[#24160c] tracking-tight">Login</h1>
                  <p className="text-center text-xs text-[#7b6a58] mt-1 mb-5">Enter your mobile number to continue</p>

                  <InputField
                    label="Mobile Number"
                    value={loginPhone}
                    onChange={v => setLoginPhone(v.replace(/\D/g, ''))}
                    placeholder="98765 43210"
                    prefix="+91"
                  />

                  <Checkbox
                    checked={loginAgreed}
                    onChange={setLoginAgreed}
                    label={
                      <>By continuing, I agree to the{' '}
                        <button className="text-[#8B4513] font-medium hover:underline">Terms of Use</button>
                        {' & '}
                        <button className="text-[#8B4513] font-medium hover:underline">Privacy Policy</button>
                      </>
                    }
                  />

                  <button
                    onClick={handleLogin}
                    disabled={!loginValid || !loginAgreed || loading}
                    className="w-full bg-[#8B4513] text-white font-bold text-sm py-3 rounded-xl mt-5 shadow-lg shadow-[#8B4513]/20 hover:bg-[#6f3610] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-[2px] border-white/30 border-t-white rounded-full animate-spin" />
                        Please wait...
                      </span>
                    ) : (
                      'CONTINUE'
                    )}
                  </button>

                  <div className="flex items-center gap-3 mt-5">
                    <div className="flex-1 h-px bg-[#8B4513]/8" />
                    <span className="text-[10px] text-[#b5a89a] font-medium uppercase tracking-wider">OR</span>
                    <div className="flex-1 h-px bg-[#8B4513]/8" />
                  </div>

                  <button className="w-full flex items-center justify-center gap-2.5 text-sm font-medium py-2.5 mt-3 rounded-xl border border-[#8B4513]/10 hover:border-[#8B4513]/20 hover:text-[#8B4513] text-[#7b6a58] transition-all">
                    <svg viewBox="0 0 24 24" className="w-4 h-4">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Continue with Google
                  </button>

                  <button onClick={() => setTab('signup')} className="w-full text-center text-xs text-[#7b6a58] mt-4 hover:text-[#24160c] transition-colors">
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
                    onChange={setSignupName}
                    placeholder="John Doe"
                  />

                  <div className="mt-3">
                    <InputField
                      label="Mobile Number"
                      value={signupPhone}
                      onChange={v => setSignupPhone(v.replace(/\D/g, ''))}
                      placeholder="98765 43210"
                      prefix="+91"
                    />
                  </div>

                  <div className="mt-3">
                    <InputField
                      label="Email (optional)"
                      value={signupEmail}
                      onChange={setSignupEmail}
                      placeholder="john@example.com"
                      type="email"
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
                    disabled={!signupValid || !signupAgreed || loading}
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

                  <button onClick={() => setTab('login')} className="w-full text-center text-xs text-[#7b6a58] mt-4 hover:text-[#24160c] transition-colors">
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
