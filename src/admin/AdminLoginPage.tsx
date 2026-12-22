import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { OFFICIAL_LOGO_PATH } from '../data/mediaRegistry';
import { adminFetch, type AdminUser } from './adminApi';

interface AdminLoginPageProps {
  onAuthenticated: (user: AdminUser) => void;
}

export function AdminLoginPage({ onAuthenticated }: AdminLoginPageProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [forceChangeUser, setForceChangeUser] = useState<AdminUser | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminFetch<{
      needsSetup: boolean;
      defaultUsername?: string;
      authenticated: boolean;
      user: AdminUser | null;
    }>('/auth/status')
      .then((res) => {
        if (!active) return;
        if (res.authenticated && res.user) {
          if (res.user.mustChangePassword) {
            setForceChangeUser(res.user);
          } else {
            onAuthenticated(res.user);
            navigate('/admin', { replace: true });
          }
          return;
        }
        setNeedsSetup(res.needsSetup);
        if (res.needsSetup && res.defaultUsername) {
          setUsername(res.defaultUsername);
        }
      })
      .catch(() => {
        if (active) setError('Unable to reach the authentication server.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [navigate, onAuthenticated]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await adminFetch<{ user: AdminUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      if (res.user.mustChangePassword) {
        setCurrentPassword(password);
        setPassword('');
        setConfirmPassword('');
        setForceChangeUser(res.user);
      } else {
        onAuthenticated(res.user);
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Please choose a password of at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await adminFetch<{ user: AdminUser }>('/auth/setup', {
        method: 'POST',
        body: JSON.stringify({ username, password, email }),
      });
      onAuthenticated(res.user);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForceChange = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await adminFetch<{ user: AdminUser }>('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword: password }),
      });
      onAuthenticated(res.user);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password update failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#101E19] flex items-center justify-center text-[#C6A66A] text-xs uppercase tracking-[0.24em]">
        Verifying Secure Session…
      </div>
    );
  }

  return (
    <div className="min-h-screen min-h-dvh bg-[#101E19] text-[#F5F1E8] flex flex-col items-center justify-center px-3 sm:px-4 py-8 sm:py-12 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(198,166,106,0.14),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(52,69,54,0.35),transparent_50%)]" />

      <div className="relative z-10 w-full max-w-md bg-[#172B22] border border-[#C6A66A]/35 p-6 sm:p-10 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-white px-3.5 py-2 border border-[#C6A66A]/45 mb-5">
            <img src={OFFICIAL_LOGO_PATH} alt="Sambodhi Retreat" className="h-10 w-auto object-contain" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] mb-2">
            Private Website Management
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
            {forceChangeUser
              ? 'Update Your Password'
              : needsSetup
              ? 'Claim Administrator Access'
              : 'Administrator Sign In'}
          </h1>
          <p className="text-xs text-[#D9D0BD]/80 mt-2 leading-relaxed">
            {forceChangeUser
              ? 'For your security, please replace the initial password before entering the dashboard.'
              : needsSetup
              ? 'Complete one-time setup to lock and secure your Sambodhi Retreat CMS.'
              : 'Authorised staff access only. All sessions are protected and logged.'}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 bg-red-950/60 border border-red-400/40 text-red-100 px-3.5 py-3 text-xs leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
            <span>{error}</span>
          </div>
        )}

        {forceChangeUser ? (
          <form onSubmit={handleForceChange} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="new-pw" className="block text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                New Password
              </label>
              <input
                id="new-pw"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-3 bg-[#101E19] border border-[#C6A66A]/30 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="confirm-pw" className="block text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                Confirm New Password
              </label>
              <input
                id="confirm-pw"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-3 bg-[#101E19] border border-[#C6A66A]/30 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d5b982] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{submitting ? 'Updating…' : 'Save New Password & Enter'}</span>
            </button>
          </form>
        ) : needsSetup ? (
          <form onSubmit={handleSetup} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="setup-user" className="block text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                Administrator Username
              </label>
              <input
                id="setup-user"
                type="text"
                required
                minLength={3}
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-3 bg-[#101E19] border border-[#C6A66A]/30 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="setup-email" className="block text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                Recovery Email (Optional)
              </label>
              <input
                id="setup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-3 bg-[#101E19] border border-[#C6A66A]/30 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="setup-pw" className="block text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                Create Strong Password (min 8 chars)
              </label>
              <input
                id="setup-pw"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-3 bg-[#101E19] border border-[#C6A66A]/30 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="setup-pw2" className="block text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                Confirm Password
              </label>
              <input
                id="setup-pw2"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-3 bg-[#101E19] border border-[#C6A66A]/30 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d5b982] transition-colors disabled:opacity-60 cursor-pointer mt-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{submitting ? 'Securing Account…' : 'Create Admin Account'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="login-user" className="block text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                Username
              </label>
              <input
                id="login-user"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-3 bg-[#101E19] border border-[#C6A66A]/30 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="login-pw" className="block text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-pw"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-3.5 pr-11 py-3 bg-[#101E19] border border-[#C6A66A]/30 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#D9D0BD]/70 hover:text-[#C6A66A] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d5b982] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Signing In…' : 'Sign In to Dashboard'}</span>
            </button>
          </form>
        )}

        <div className="mt-8 pt-5 border-t border-[#C6A66A]/20 flex items-center justify-between text-[11px] text-[#D9D0BD]/65">
          <span>Encrypted Server Session</span>
          <a href="/" className="text-[#C6A66A] hover:underline">
            Return to Website
          </a>
        </div>
      </div>
    </div>
  );
}
