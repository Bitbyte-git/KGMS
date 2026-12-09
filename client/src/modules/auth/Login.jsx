import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Zap,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Building2,
  Sparkles,
  Layers,
  KeyRound,
  Eye,
  EyeOff,
} from 'lucide-react';
import { loginUser, selectAuthLoading, selectAuthError } from '../../store/slices/authSlice';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import Modal from '../../components/ui/Modal';

export const Login = () => {
  const [email, setEmail] = useState('admin@kgmsenergy.com');
  const [password, setPassword] = useState('Admin@12345');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [forcePassword, setForcePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const isLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const finishLogin = (result) => {
    if (!loginUser.fulfilled.match(result)) return;
    if (result.payload?.user?.mustChangePassword) {
      setCurrentPassword('');
      setNewPassword('');
      setForcePassword(true);
      return;
    }
    const destination = location.state?.from?.pathname || '/dashboard';
    navigate(destination, { replace: true });
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    const result = await dispatch(loginUser({ email, password }));
    finishLogin(result);
  };

  const handleQuickLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    dispatch(loginUser({ email: demoEmail, password: demoPassword })).then(finishLogin);
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F8FAFC] flex flex-col justify-between relative selection:bg-teal-500 selection:text-white">
      {/* Luxury Background Ambient Lighting */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-32 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl" />
      </div>

      {/* Top Brand Nav */}
      <header className="relative z-10 px-6 lg:px-12 py-6 flex items-center justify-between">
        <div className="flex items-center">
          <img
            src="/assets/Logo.png"
            alt="KGMS Energy Private Limited"
            className="h-11 w-auto object-contain"
          />
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
            Honda
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs">
            Cummins
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/80 shadow-2xs">
            Solar
          </span>
        </div>
      </header>

      {/* Center Hero Login Box */}
      <main className="relative z-10 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-modal border border-slate-200/90 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header Banner */}
          <div className="px-8 pt-8 pb-6 text-center border-b border-slate-100 bg-gradient-to-b from-slate-50/80 to-white">
            <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-teal-50 to-emerald-50 border border-teal-200/60 mb-3 shadow-2xs">
              <KeyRound size={26} className="text-teal-600" />
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900 tracking-tight">
              Enterprise Access Portal
            </h1>
            <p className="text-xs text-slate-500 mt-1 font-normal">
              Unified console for Sales, Inventory, Field Service & Finance
            </p>
          </div>

          {/* Form */}
          <div className="p-8">
            {error && (
              <div className="mb-5">
                <Alert type="error" title="Authentication Notice" message={error} />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-base">Executive Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="executive@kgmsenergy.com"
                    className="input-base pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label-base mb-0">Security Password</label>
                  <a
                    href="#support"
                    onClick={(e) => {
                      e.preventDefault();
                      setForgotEmail(email);
                      setForgotOpen(true);
                    }}
                    className="text-xs text-teal-600 hover:text-teal-700 hover:underline font-semibold"
                  >
                    Need assistance?
                  </a>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="input-base pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  loading={isLoading}
                  className="w-full py-3 text-sm shadow-md hover:shadow-glow-teal"
                >
                  <span>Authorize & Sign In</span>
                  <ArrowRight size={16} />
                </Button>
              </div>
            </form>

            {/* Quick Demo Persona Switcher */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Instant Demo Sign In
                </span>
                <span className="text-[10px] text-slate-400">Click to load</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@kgmsenergy.com', 'Admin@12345')}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/30 text-left transition-all group shadow-2xs"
                >
                  <p className="font-bold text-slate-800 group-hover:text-teal-700">System Admin</p>
                  <p className="text-[10px] text-slate-400">Full 3-Edition Control</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('honda.sales@kgmsenergy.com', 'Honda@12345')}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-rose-400 hover:bg-rose-50/30 text-left transition-all group shadow-2xs"
                >
                  <p className="font-bold text-slate-800 group-hover:text-rose-700">Honda Division</p>
                  <p className="text-[10px] text-slate-400">Sales & CRM Scope</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('cummins.eng@kgmsenergy.com', 'Cummins@12345')}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 text-left transition-all group shadow-2xs"
                >
                  <p className="font-bold text-slate-800 group-hover:text-blue-700">Cummins Division</p>
                  <p className="text-[10px] text-slate-400">Generators & Service</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('solar.head@kgmsenergy.com', 'Solar@12345')}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-amber-400 hover:bg-amber-50/30 text-left transition-all group shadow-2xs"
                >
                  <p className="font-bold text-slate-800 group-hover:text-amber-700">Solar Division</p>
                  <p className="text-[10px] text-slate-400">Rooftop & AMC Scope</p>
                </button>
              </div>
            </div>
          </div>

          {/* Footer Security Badges */}
          <div className="px-8 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck size={14} className="text-emerald-600" />
              Role-Based Access Control
            </span>
            <span className="font-mono text-[10px] text-slate-400">v2.4.0 Ent</span>
          </div>
        </div>
      </main>

      {/* Footer Copyright */}
      <footer className="relative z-10 px-6 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} KGMS ENERGY PRIVATE LIMITED. All rights reserved. Enterprise ERP Suite.
      </footer>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Request Password Reset"
        subtitle="Submit your registered email to notify the System Administrator"
        size="sm"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setForgotSubmitting(true);
            try {
              const { data } = await api.post('/auth/forgot-password', { email: forgotEmail });
              toast.success(data?.message || 'Password reset request submitted');
              setForgotOpen(false);
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to submit reset request');
            } finally {
              setForgotSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="label-base">Registered Email</label>
            <input
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              className="input-base"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setForgotOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={forgotSubmitting}>
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={forcePassword}
        onClose={() => {}}
        title="Set a new password"
        subtitle="This account must change the temporary password before opening the ERP"
        size="sm"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setPasswordSubmitting(true);
            try {
              await api.post('/auth/change-password', {
                currentPassword,
                newPassword,
              });
              const stored = sessionStorage.getItem('kgms_auth_user');
              if (stored) {
                const user = JSON.parse(stored);
                user.mustChangePassword = false;
                sessionStorage.setItem('kgms_auth_user', JSON.stringify(user));
              }
              toast.success('Password updated');
              setForcePassword(false);
              const destination = location.state?.from?.pathname || '/dashboard';
              navigate(destination, { replace: true });
            } catch (err) {
              toast.error(err.response?.data?.message || 'Could not update password');
            } finally {
              setPasswordSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="label-base">Current password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-base"
              required
            />
          </div>
          <div>
            <label className="label-base">New password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-base"
              minLength={8}
              required
            />
            <p className="text-[11px] text-slate-500 mt-1">
              At least 8 characters, with an uppercase letter, a number, and a symbol.
            </p>
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={passwordSubmitting}>
              Save password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Login;
