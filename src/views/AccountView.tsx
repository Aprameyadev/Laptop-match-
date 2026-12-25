import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../router.tsx';
import { 
  User, 
  Bookmark, 
  History, 
  ExternalLink, 
  Trash2, 
  Calendar, 
  Cpu, 
  HardDrive, 
  Battery, 
  Sparkles, 
  KeyRound, 
  LogOut, 
  CheckCircle2, 
  AlertCircle,
  Laptop as LaptopIcon,
  ShieldCheck,
  Scale
} from 'lucide-react';
import { getAmazonOffer, getBrandDirectOffer } from '../engine/affiliate.ts';

interface AccountViewProps {
  onNavigate?: (view: string, param?: string) => void;
  onCompareToggle?: (slug: string) => void;
  comparisonSlugs?: string[];
}

export function AccountView({ onNavigate, onCompareToggle, comparisonSlugs = [] }: AccountViewProps) {
  const router = useRouter();
  const { 
    user, 
    savedLaptops, 
    savedResults, 
    removeSavedLaptop, 
    deleteQuizResult, 
    logout,
    openAuthModal,
    token
  } = useAuth();

  const handleNavigate = (view: string, param?: string) => {
    if (onNavigate) {
      onNavigate(view, param);
    } else {
      if (view === 'laptop-detail' && param) {
        router.navigate(`/laptops/${param}`);
      } else if (view === 'detail' && param) {
        router.navigate(`/laptops/${param}`);
      } else if (view === 'compare' && param) {
        router.navigate(`/compare?slugs=${param}`);
      } else {
        router.navigate(`/${view}`);
      }
    }
  };

  const [activeTab, setActiveTab] = useState<'laptops' | 'results' | 'security'>('laptops');
  const [passwordChangeStatus, setPasswordChangeStatus] = useState<{ type: 'idle' | 'success' | 'error'; message?: string }>({ type: 'idle' });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  // If not logged in, prompt user to log in or register
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-stone-100 rounded-2xl flex items-center justify-center text-stone-700">
          <User className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 mb-2">Student Account & Saved Items</h1>
        <p className="text-stone-600 max-w-md mx-auto text-sm mb-6">
          Sign in or create your free student account to save quiz recommendations, bookmark laptops, and compare configurations across sessions.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => openAuthModal('login')}
            className="py-2.5 px-6 bg-stone-900 hover:bg-stone-800 text-white font-medium text-sm rounded-xl transition-colors cursor-pointer"
          >
            Log In
          </button>
          <button
            onClick={() => openAuthModal('signup')}
            className="py-2.5 px-6 bg-stone-100 hover:bg-stone-200 text-stone-900 font-medium text-sm rounded-xl transition-colors cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </div>
    );
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsChangingPass(true);
    setPasswordChangeStatus({ type: 'idle' });

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        setPasswordChangeStatus({ type: 'error', message: data.error || 'Failed to change password' });
      } else {
        setPasswordChangeStatus({ type: 'success', message: 'Your password has been changed successfully.' });
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch {
      setPasswordChangeStatus({ type: 'error', message: 'Network error updating password.' });
    } finally {
      setIsChangingPass(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8 text-stone-900">
      
      {/* Account Profile Header */}
      <div className="p-6 md:p-8 bg-white rounded-2xl border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-stone-900 text-white flex items-center justify-center font-bold text-xl shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">{user.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                Verified Student
              </span>
            </div>
            <p className="text-sm text-stone-500">{user.email}</p>
            <div className="flex items-center gap-4 mt-2 text-xs text-stone-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Joined {new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </span>
              <span>•</span>
              <span>{savedLaptops.length} saved laptops</span>
              <span>•</span>
              <span>{savedResults.length} saved quiz results</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleNavigate('quiz')}
            className="py-2 px-4 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Retake Quiz</span>
          </button>
          <button
            onClick={logout}
            className="py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div role="tablist" aria-label="Account sections" className="flex overflow-x-auto border-b border-stone-200 gap-6 text-sm font-medium scrollbar-none">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'laptops'}
          onClick={() => setActiveTab('laptops')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'laptops'
              ? 'border-stone-900 text-stone-900'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved Laptops ({savedLaptops.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'results'}
          onClick={() => setActiveTab('results')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'results'
              ? 'border-stone-900 text-stone-900'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Saved Recommendations ({savedResults.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'security'}
          onClick={() => setActiveTab('security')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'security'
              ? 'border-stone-900 text-stone-900'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Security & Password</span>
        </button>
      </div>

      {/* TAB 1: SAVED LAPTOPS */}
      {activeTab === 'laptops' && (
        <div className="space-y-4">
          {savedLaptops.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-stone-200">
              <LaptopIcon className="w-12 h-12 mx-auto text-stone-300 mb-3" />
              <h3 className="text-lg font-semibold text-stone-800">No saved laptops yet</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-4">
                Bookmark laptops while browsing the catalog or taking the recommendation quiz to compare them later.
              </p>
              <button
                onClick={() => handleNavigate('quiz')}
                className="py-2 px-5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                Find Recommended Laptops
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedLaptops.map((item) => {
                const laptop = item.laptop;
                const isComparing = comparisonSlugs.includes(laptop.slug);
                const amazonOffer = getAmazonOffer(laptop);
                const brandOffer = getBrandDirectOffer(laptop);

                return (
                  <div
                    key={item.id}
                    className="p-5 bg-white rounded-2xl border border-stone-200 hover:border-stone-300 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Brand & badges */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-md bg-stone-100 text-stone-700">
                          {laptop.brand}
                        </span>
                        <span className="text-[11px] text-stone-400">
                          Saved {new Date(item.saved_at).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-base font-bold text-stone-900 hover:text-stone-700 transition-colors">
                        <button
                          onClick={() => handleNavigate('detail', laptop.slug)}
                          className="text-left cursor-pointer hover:underline"
                        >
                          {laptop.brand} {laptop.model}
                        </button>
                      </h3>

                      {/* Specs pills */}
                      <div className="grid grid-cols-2 gap-2 my-3 text-xs text-stone-600 bg-stone-50 p-3 rounded-xl">
                        <div className="flex items-center gap-1.5">
                          <Cpu className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span className="truncate">{laptop.cpu}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <HardDrive className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>{laptop.ram}GB RAM / {laptop.storage}GB</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Battery className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>{laptop.battery} ({laptop.weight}kg)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>Verified Spec Sheet</span>
                        </div>
                      </div>

                      {/* User Notes */}
                      {item.notes && (
                        <p className="text-xs text-stone-500 italic bg-amber-50/60 border border-amber-100 rounded-lg p-2 mb-3">
                          "{item.notes}"
                        </p>
                      )}
                    </div>

                    {/* Actions & Affiliate CTA */}
                    <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        {onCompareToggle && (
                          <button
                            onClick={() => onCompareToggle(laptop.slug)}
                            className={`py-1.5 px-3 rounded-lg font-medium transition-colors flex items-center gap-1 cursor-pointer ${
                              isComparing
                                ? 'bg-stone-900 text-white'
                                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                            <span>{isComparing ? 'In Compare' : 'Compare'}</span>
                          </button>
                        )}
                        <button
                          onClick={() => removeSavedLaptop(laptop.slug)}
                          className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                          title="Remove from saved"
                          aria-label={`Remove ${laptop.brand} ${laptop.model} from saved laptops`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {amazonOffer ? (
                          <a
                            href={amazonOffer.affiliate_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-stone-950 rounded-lg font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Buy on Amazon</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <button
                            onClick={() => handleNavigate('detail', laptop.slug)}
                            className="py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg font-medium"
                          >
                            View Specs
                          </button>
                        )}
                        {brandOffer && (
                          <a
                            href={brandOffer.affiliate_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-1.5 px-3 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 rounded-lg font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>{brandOffer.partner_name}</span>
                            <ExternalLink className="w-3 h-3 text-stone-500" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SAVED RECOMMENDATIONS */}
      {activeTab === 'results' && (
        <div className="space-y-4">
          {savedResults.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-stone-200">
              <History className="w-12 h-12 mx-auto text-stone-300 mb-3" />
              <h3 className="text-lg font-semibold text-stone-800">No saved quiz sessions</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-4">
                Take the recommendation quiz to generate tailor-made matches for your university degree and click "Save Results to Account".
              </p>
              <button
                onClick={() => handleNavigate('quiz')}
                className="py-2 px-5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                Start Quiz Now
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {savedResults.map((result) => (
                <div
                  key={result.id}
                  className="p-6 bg-white rounded-2xl border border-stone-200 hover:border-stone-300 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-base font-bold text-stone-900">{result.title}</h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-stone-500">
                        <span className="font-semibold text-stone-700">{result.answers.course}</span>
                        <span>•</span>
                        <span>Budget: ₹{result.answers.budget.toLocaleString('en-IN')}</span>
                        <span>•</span>
                        <span>Saved {new Date(result.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteQuizResult(result.id)}
                      className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors self-start sm:self-center cursor-pointer"
                      title="Delete saved recommendation"
                      aria-label={`Delete saved recommendation ${result.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Top Recommendations Preview */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-3 border-t border-stone-100">
                    {result.top_recommendations.map((rec) => (
                      <div
                        key={rec.laptop_slug}
                        className="p-3 bg-stone-50 rounded-xl border border-stone-100 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                              {rec.category}
                            </span>
                            <span className="text-xs font-extrabold text-stone-900">
                              {rec.match_percentage}%
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-stone-800 line-clamp-2">
                            {rec.laptop_name}
                          </p>
                        </div>
                        <button
                          onClick={() => handleNavigate('detail', rec.laptop_slug)}
                          className="mt-2 text-[11px] font-medium text-stone-600 hover:text-stone-900 underline text-left cursor-pointer"
                        >
                          View Specifications &rarr;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SECURITY & PASSWORD CHANGE */}
      {activeTab === 'security' && (
        <div className="max-w-xl bg-white rounded-2xl border border-stone-200 p-6 md:p-8 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-stone-900">Update Password</h3>
            <p className="text-xs text-stone-500 mt-1">
              Ensure your account is protected with a unique, secure password. Passwords are saved with salting and scrypt key derivation.
            </p>
          </div>

          {passwordChangeStatus.type === 'error' && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{passwordChangeStatus.message}</span>
            </div>
          )}

          {passwordChangeStatus.type === 'success' && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{passwordChangeStatus.message}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label htmlFor="account-current-password" className="block text-xs font-semibold text-stone-700 mb-1">Current Password</label>
              <input
                id="account-current-password"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label htmlFor="account-new-password" className="block text-xs font-semibold text-stone-700 mb-1">New Password (min. 6 characters)</label>
              <input
                id="account-new-password"
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isChangingPass}
              className="py-2.5 px-5 bg-stone-900 hover:bg-stone-800 active:scale-[0.99] text-white font-medium text-xs rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isChangingPass ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
