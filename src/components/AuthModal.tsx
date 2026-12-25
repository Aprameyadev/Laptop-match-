import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { 
  X, 
  Lock, 
  Mail, 
  User as UserIcon, 
  ArrowRight, 
  KeyRound, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export function AuthModal() {
  const { 
    authModalOpen, 
    authModalTab, 
    closeAuthModal, 
    openAuthModal, 
    login, 
    signup, 
    forgotPassword, 
    resetPassword 
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'signup' | 'forgot' | 'reset'>('login');
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // UI states
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setActiveTab(authModalTab);
    setError(null);
    setSuccessMsg(null);
  }, [authModalTab, authModalOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && authModalOpen) {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const res = await login(email, password);
    setIsSubmitting(false);
    if (!res.success) {
      setError(res.error || 'Login failed. Please check your credentials.');
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const res = await signup(name, email, password);
    setIsSubmitting(false);
    if (!res.success) {
      setError(res.error || 'Failed to create account.');
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const res = await forgotPassword(email);
    setIsSubmitting(false);
    if (res.success) {
      if (res.resetToken) {
        setSuccessMsg('Reset token generated (sandbox mode). Use it below to set your new password.');
        setGeneratedToken(res.resetToken);
        setResetToken(res.resetToken);
      } else {
        setGeneratedToken(null);
        setSuccessMsg(res.message || 'If that email is registered, password reset instructions have been prepared.');
      }
    } else {
      setError(res.message);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const res = await resetPassword(resetToken, newPassword);
    setIsSubmitting(false);
    if (res.success) {
      setSuccessMsg(res.message);
      setTimeout(() => {
        setActiveTab('login');
        setSuccessMsg('Password updated! Please log in.');
      }, 1200);
    } else {
      setError(res.message);
    }
  };

  const fillDemoStudent = () => {
    setEmail('student@university.edu');
    setPassword('Student2026!');
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={closeAuthModal}
    >
      <div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-2xl p-6 sm:p-8 overflow-hidden text-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-700 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-stone-600" />
            <span>Student Account</span>
          </div>
          <h2 id="auth-modal-title" className="text-2xl font-bold tracking-tight text-stone-900">
            {activeTab === 'login' && 'Welcome back'}
            {activeTab === 'signup' && 'Create your account'}
            {activeTab === 'forgot' && 'Reset your password'}
            {activeTab === 'reset' && 'Set new password'}
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            {activeTab === 'login' && 'Log in to access your saved laptops and past quiz recommendations.'}
            {activeTab === 'signup' && 'Save recommendations, track budget models, and bookmark laptops.'}
            {activeTab === 'forgot' && 'Enter your university email to receive a password reset token.'}
            {activeTab === 'reset' && 'Enter your reset token and select a new secure password.'}
          </p>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* TAB 1: LOGIN FORM */}
        {activeTab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="auth-login-email" className="block text-xs font-semibold text-stone-700 mb-1">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="auth-login-password" className="block text-xs font-semibold text-stone-700">Password</label>
                <button
                  type="button"
                  onClick={() => { setError(null); setActiveTab('forgot'); }}
                  className="text-xs text-stone-500 hover:text-stone-900 transition-colors font-medium cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 active:scale-[0.99] text-white font-medium text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Logging in...' : 'Log in'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Quick Demo Student Fill Button (Dev Only) */}
            {import.meta.env.DEV && (
              <div className="pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={fillDemoStudent}
                  className="w-full py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Quick-fill Demo Account (Alex Sharma)</span>
                </button>
              </div>
            )}

            <div className="text-center pt-2 text-xs text-stone-500">
              Don't have an account yet?{' '}
              <button
                type="button"
                onClick={() => { setError(null); setActiveTab('signup'); }}
                className="text-stone-900 font-semibold underline underline-offset-2 hover:text-stone-700 cursor-pointer"
              >
                Sign up free
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: SIGNUP FORM */}
        {activeTab === 'signup' && (
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label htmlFor="auth-signup-name" className="block text-xs font-semibold text-stone-700 mb-1">Full Name</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-signup-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Sharma"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-signup-email" className="block text-xs font-semibold text-stone-700 mb-1">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-signup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-signup-password" className="block text-xs font-semibold text-stone-700 mb-1">Create Password (min. 6 characters)</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-signup-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 active:scale-[0.99] text-white font-medium text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Creating account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center pt-2 text-xs text-stone-500">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => { setError(null); setActiveTab('login'); }}
                className="text-stone-900 font-semibold underline underline-offset-2 hover:text-stone-700 cursor-pointer"
              >
                Log in
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: FORGOT PASSWORD FORM */}
        {activeTab === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label htmlFor="auth-forgot-email" className="block text-xs font-semibold text-stone-700 mb-1">Registered email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
                />
              </div>
            </div>

            {generatedToken && (
              <div className="p-3 bg-stone-100 rounded-xl border border-stone-200 space-y-1.5 text-xs">
                <div className="font-semibold text-stone-800 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-stone-600" />
                  <span>Reset Token Generated (Sandbox Mode):</span>
                </div>
                <div className="p-1.5 bg-white rounded border border-stone-200 font-mono text-[11px] break-all select-all text-stone-900">
                  {generatedToken}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResetToken(generatedToken);
                    setActiveTab('reset');
                  }}
                  className="text-stone-900 font-semibold underline text-xs pt-1 block cursor-pointer"
                >
                  Continue to Reset Password Form &rarr;
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 active:scale-[0.99] text-white font-medium text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Submitting...' : 'Generate Reset Token'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between pt-2 text-xs text-stone-500">
              <button
                type="button"
                onClick={() => { setError(null); setActiveTab('login'); }}
                className="text-stone-700 hover:text-stone-900 font-medium cursor-pointer"
              >
                &larr; Back to login
              </button>
              <button
                type="button"
                onClick={() => { setError(null); setActiveTab('reset'); }}
                className="text-stone-900 font-medium hover:underline cursor-pointer"
              >
                Already have a token?
              </button>
            </div>
          </form>
        )}

        {/* TAB 4: RESET PASSWORD FORM */}
        {activeTab === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label htmlFor="auth-reset-token" className="block text-xs font-semibold text-stone-700 mb-1">Reset Token</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-reset-token"
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste reset token here"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white font-mono text-xs transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-reset-password" className="block text-xs font-semibold text-stone-700 mb-1">New Password (min 6 chars)</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-reset-password"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 active:scale-[0.99] text-white font-medium text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Updating password...' : 'Update Password'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center pt-2 text-xs text-stone-500">
              <button
                type="button"
                onClick={() => { setError(null); setActiveTab('login'); }}
                className="text-stone-700 hover:text-stone-900 font-medium cursor-pointer"
              >
                &larr; Back to login
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
