import React, { useState, useEffect, useRef } from 'react';
import { Link, useRouter } from '../router.tsx';
import { BrandLogo } from './BrandLogo.tsx';
import { BookOpen, ArrowRight, Menu, X, Scale, User, LogOut, Sparkles, Cpu, Flame, Coins, Award, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export function Header() {
  const { path } = useRouter();
  const { user, openAuthModal, logout, savedLaptops } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guidesOpen, setGuidesOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const guidesRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGuidesOpen(false);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (guidesRef.current && !guidesRef.current.contains(target)) {
        setGuidesOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-stone-50/95 backdrop-blur-md border-b border-stone-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Authoritative Brandmark Logo */}
        <BrandLogo variant="full" />

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-medium text-stone-600">
          <Link
            href="/methodology"
            id="nav-methodology"
            className={`flex items-center gap-1.5 hover:text-stone-950 transition-colors whitespace-nowrap ${path === '/methodology' ? 'text-stone-950 font-bold' : ''}`}
          >
            <Award className="w-4 h-4 text-amber-600" />
            <span>Academic Standard</span>
          </Link>

          {/* Guides Menu */}
          <div
            ref={guidesRef}
            className="relative"
            onMouseEnter={() => setGuidesOpen(true)}
            onMouseLeave={() => setGuidesOpen(false)}
          >
            <div className="flex items-center">
              <Link
                href="/guides"
                id="nav-browse-guides"
                className={`flex items-center gap-1.5 hover:text-stone-950 transition-colors cursor-pointer py-2 whitespace-nowrap ${path.startsWith('/guides') || path.startsWith('/best-laptops') ? 'text-stone-950 font-bold' : ''}`}
                onClick={() => setGuidesOpen(false)}
              >
                <BookOpen className="w-4 h-4 text-stone-400" />
                <span>Degree Guides</span>
              </Link>
              <button
                type="button"
                aria-label="Toggle degree guides menu"
                aria-expanded={guidesOpen}
                onClick={() => setGuidesOpen(prev => !prev)}
                className="p-1 text-stone-400 hover:text-stone-900 cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {guidesOpen && (
              <div className="absolute left-0 mt-0 w-72 bg-white rounded-2xl shadow-xl border border-stone-200 py-2.5 z-50 animate-in fade-in slide-in-from-top-1">
                <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400 font-mono">Curated Branch Guides</div>
                <Link
                  href="/best-laptops-for-engineering-students"
                  className="block px-3.5 py-2 text-xs text-stone-700 hover:bg-stone-50 hover:text-stone-950 transition-colors"
                  onClick={() => setGuidesOpen(false)}
                >
                  <strong className="block text-stone-950 font-bold">Engineering Students</strong>
                  <span className="text-stone-500 text-[11px]">SolidWorks, ANSYS, CAD viewports & thermals</span>
                </Link>
                <Link
                  href="/best-laptops-for-coding"
                  className="block px-3.5 py-2 text-xs text-stone-700 hover:bg-stone-50 hover:text-stone-950 transition-colors"
                  onClick={() => setGuidesOpen(false)}
                >
                  <strong className="block text-stone-950 font-bold">Coding & Computer Science</strong>
                  <span className="text-stone-500 text-[11px]">Docker, Linux terminals, 16GB+ RAM</span>
                </Link>

                <div className="border-t border-stone-100 my-1.5"></div>
                <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400 font-mono">By Budget Tier</div>
                <Link
                  href="/best-laptops-under-50000"
                  className="block px-3.5 py-1.5 text-xs text-stone-700 hover:bg-stone-50 hover:text-stone-950 transition-colors"
                  onClick={() => setGuidesOpen(false)}
                >
                  Best Laptops under ₹50,000
                </Link>
                <Link
                  href="/best-laptops-under-70000"
                  className="block px-3.5 py-1.5 text-xs text-stone-700 hover:bg-stone-50 hover:text-stone-950 transition-colors"
                  onClick={() => setGuidesOpen(false)}
                >
                  Best Laptops under ₹70,000
                </Link>
                <Link
                  href="/best-laptops-under-100000"
                  className="block px-3.5 py-1.5 text-xs text-stone-700 hover:bg-stone-50 hover:text-stone-950 transition-colors"
                  onClick={() => setGuidesOpen(false)}
                >
                  Best Laptops under ₹1,00,000
                </Link>

                <div className="border-t border-stone-100 my-1.5"></div>
                <Link
                  href="/guides"
                  className="block px-3.5 py-2 text-xs font-bold text-amber-700 hover:bg-amber-50/50 transition-colors text-center"
                  onClick={() => setGuidesOpen(false)}
                >
                  View All Degree Guides &rarr;
                </Link>
              </div>
            )}
          </div>

          <Link
            href="/will-it-run"
            id="nav-will-it-run"
            className={`flex items-center gap-1.5 hover:text-stone-950 transition-colors ${path === '/will-it-run' ? 'text-stone-950 font-bold' : ''}`}
          >
            <Cpu className="w-4 h-4 text-stone-400" />
            <span>Will It Run?</span>
          </Link>

          <Link
            href="/compare"
            id="nav-compare"
            className={`flex items-center gap-1.5 hover:text-stone-950 transition-colors ${path === '/compare' ? 'text-stone-950 font-bold' : ''}`}
          >
            <Scale className="w-4 h-4 text-stone-400" />
            <span>Compare</span>
          </Link>

          <Link
            href="/deals"
            id="nav-deals"
            className={`flex items-center gap-1.5 hover:text-rose-600 transition-colors ${path === '/deals' ? 'text-rose-600 font-bold' : ''}`}
          >
            <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
            <span>Deal Radar</span>
            <span className="px-1.5 py-0.2 bg-rose-100 text-rose-700 text-[10px] font-black rounded-full uppercase">
              Hot
            </span>
          </Link>

          <Link
            href="/advisor"
            id="nav-advisor"
            className={`flex items-center gap-1.5 hover:text-stone-950 transition-colors ${path === '/advisor' || path === '/chat' ? 'text-stone-950 font-bold' : ''}`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>AI Advisor</span>
          </Link>
        </nav>

        {/* Desktop User Account & Primary CTA */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {user ? (
            <div ref={userMenuRef} className="relative" onMouseLeave={() => setUserDropdownOpen(false)}>
              <button
                type="button"
                aria-expanded={userDropdownOpen}
                aria-haspopup="menu"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-800 transition-colors cursor-pointer shadow-2xs"
              >
                <div className="w-5 h-5 rounded-full bg-stone-900 text-amber-400 flex items-center justify-center text-[10px] font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span>{user.name.split(' ')[0]}</span>
                {savedLaptops.length > 0 && (
                  <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded-full text-[10px] font-bold">
                    {savedLaptops.length}
                  </span>
                )}
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-2xl shadow-xl border border-stone-200 py-1.5 z-50 animate-in fade-in">
                  <div className="px-3.5 py-2.5 border-b border-stone-100 text-xs">
                    <p className="font-bold text-stone-950">{user.name}</p>
                    <p className="text-stone-400 text-[11px] truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/account"
                    className="flex items-center gap-2 px-3.5 py-2 text-xs text-stone-700 hover:bg-stone-50 hover:text-stone-950"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>My Account & Saved Items</span>
                  </Link>
                  <Link
                    href="/monetization"
                    className="flex items-center gap-2 px-3.5 py-2 text-xs text-emerald-700 hover:bg-emerald-50 hover:text-emerald-950 font-medium"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Monetization & Partner IDs</span>
                  </Link>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      logout();
                    }}
                    className="w-full text-left flex items-center gap-2 px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => openAuthModal('login')}
                className="px-3 py-1.5 text-xs font-semibold text-stone-700 hover:text-stone-950 rounded-lg transition-colors cursor-pointer"
              >
                Log in
              </button>
              <button
                onClick={() => openAuthModal('signup')}
                className="px-3 py-1.5 text-xs font-semibold text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
              >
                Sign up
              </button>
            </div>
          )}

          <Link
            href="/quiz"
            id="header-cta-find-laptop"
            className="inline-flex items-center gap-2 bg-stone-950 hover:bg-stone-800 text-stone-50 font-semibold text-xs px-4 py-2 rounded-xl transition-all shadow-sm active:scale-98"
          >
            <span>Match Laptop</span>
            <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
          </Link>
        </div>

        {/* Mobile menu toggle button */}
        <button
          id="mobile-menu-toggle"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          className="lg:hidden p-2 text-stone-700 hover:text-stone-950 rounded-md focus:outline-none focus:ring-2 focus:ring-stone-900"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div id="mobile-nav-drawer" className="lg:hidden bg-white border-b border-stone-200 px-4 pt-3 pb-6 space-y-3">
          {/* User Status Bar in Mobile */}
          {user ? (
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-6 h-6 rounded-full bg-stone-900 text-amber-400 flex items-center justify-center font-bold text-xs">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-stone-900">{user.name}</p>
                  <p className="text-[11px] text-stone-500">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Link
                  href="/account"
                  className="px-2.5 py-1 bg-white border border-stone-200 rounded-lg font-medium text-stone-800"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Account
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-rose-600 font-medium"
                >
                  Log out
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('login');
                }}
                className="py-2 text-center text-xs font-semibold border border-stone-200 rounded-xl text-stone-800"
              >
                Log in
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('signup');
                }}
                className="py-2 text-center text-xs font-semibold bg-stone-950 text-white rounded-xl"
              >
                Sign up
              </button>
            </div>
          )}

          <Link
            href="/methodology"
            className="block py-2 text-stone-800 font-medium text-sm flex items-center gap-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Award className="w-4 h-4 text-amber-600" />
            <span>Academic Standard & Methodology</span>
          </Link>
          <Link
            href="/will-it-run"
            className="block py-2 text-stone-800 font-medium text-sm flex items-center gap-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Cpu className="w-4 h-4 text-amber-600" />
            <span>Will It Run My Software?</span>
          </Link>
          <Link
            href="/deals"
            className="block py-2 text-rose-600 font-medium text-sm flex items-center gap-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Flame className="w-4 h-4 text-rose-500" />
            <span>Deal Radar (Student Price Drops)</span>
          </Link>
          <Link
            href="/guides"
            className="block py-2 text-stone-800 font-medium text-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            All Degree Buying Guides
          </Link>

          <div className="pt-2 border-t border-stone-100">
            <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider block mb-1">Featured Degree Guides</span>
            <Link
              href="/best-laptops-for-engineering-students"
              className="block py-1.5 text-xs text-stone-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              • Best for Engineering (CAD/FEA)
            </Link>
            <Link
              href="/best-laptops-for-coding"
              className="block py-1.5 text-xs text-stone-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              • Best for Coding (Docker/Linux)
            </Link>
            <Link
              href="/best-laptops-under-50000"
              className="block py-1.5 text-xs text-stone-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              • Laptops under ₹50,000
            </Link>
            <Link
              href="/best-laptops-under-70000"
              className="block py-1.5 text-xs text-stone-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              • Laptops under ₹70,000
            </Link>
          </div>

          <Link
            href="/compare"
            className="block py-2 text-stone-800 font-medium text-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            Compare Laptops
          </Link>

          <Link
            href="/advisor"
            className="flex items-center gap-2 py-2 text-stone-800 font-medium text-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>AI Hardware Advisor</span>
          </Link>

          <div className="pt-3">
            <Link
              href="/quiz"
              className="w-full flex items-center justify-center gap-2 bg-stone-950 text-white font-semibold py-2.5 rounded-xl text-xs"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>Match My Degree</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

