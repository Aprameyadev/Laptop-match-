import React from 'react';
import { Link } from '../router.tsx';
import { BrandLogo } from './BrandLogo.tsx';
import { LaptopMatchSeal } from './CertificationBadge.tsx';
import { Laptop, ShieldCheck, AlertCircle, Award, Cpu, Flame, Scale, BookOpen, HeartHandshake } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-stone-800">
          
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <BrandLogo variant="full" theme="dark" />

            <p className="text-stone-400 text-xs sm:text-sm max-w-sm leading-relaxed">
              The independent authority for student computing. Matching laptop hardware against university degree syllabi, software toolchains, and real-world student budgets.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <LaptopMatchSeal />
            </div>

            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-800 text-[11px] text-stone-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>2026 Academic Syllabus Standards Active</span>
            </div>
          </div>

          {/* Academic Utilities Col */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-500 font-mono mb-4">Academic Tools</div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-400">
              <li>
                <Link href="/quiz" className="hover:text-stone-100 transition-colors flex items-center gap-1.5">
                  <span>Match My Degree</span>
                  <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">2 Min</span>
                </Link>
              </li>
              <li>
                <Link href="/will-it-run" className="hover:text-stone-100 transition-colors flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-amber-400" />
                  <span>Will It Run My Software?</span>
                </Link>
              </li>
              <li>
                <Link href="/methodology" className="hover:text-stone-100 transition-colors flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>Academic Standard Protocol</span>
                </Link>
              </li>
              <li>
                <Link href="/deals" className="hover:text-rose-400 font-medium transition-colors flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-rose-500" />
                  <span>Deal Radar (Student Price Drops)</span>
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-stone-100 transition-colors flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-stone-400" />
                  <span>Side-by-Side Comparison</span>
                </Link>
              </li>
              <li>
                <Link href="/advisor" className="hover:text-stone-100 transition-colors">AI Hardware Advisor</Link>
              </li>
            </ul>
          </div>

          {/* Degree Guides Col */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-300 font-mono mb-4">Degree Standards</div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-400">
              <li><Link href="/best-laptops-for-engineering-students" className="hover:text-stone-100 transition-colors">Engineering (CAD & FEA)</Link></li>
              <li><Link href="/best-laptops-for-coding" className="hover:text-stone-100 transition-colors">Computer Science & Containers</Link></li>
              <li><Link href="/best-laptops-under-50000" className="hover:text-stone-100 transition-colors">Budget Floor (Under ₹50k)</Link></li>
              <li><Link href="/best-laptops-under-70000" className="hover:text-stone-100 transition-colors">Sweet Spot (Under ₹70k)</Link></li>
              <li><Link href="/best-laptops-under-100000" className="hover:text-stone-100 transition-colors">Undergrad Longevity (₹1L)</Link></li>
              <li><Link href="/guides" className="hover:text-amber-400 font-medium transition-colors">All Academic Guides &rarr;</Link></li>
            </ul>
          </div>

          {/* Legal & Trust Col */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-300 font-mono mb-4">Independence & Trust</div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-400">
              <li><Link href="/about" className="hover:text-stone-100 transition-colors">About LaptopMatch</Link></li>
              <li><Link href="/about#our-brand" className="hover:text-amber-400 font-medium transition-colors">Our Brand & Philosophy &rarr;</Link></li>
              <li><Link href="/methodology" className="hover:text-stone-100 transition-colors">Our Testing Standard</Link></li>
              <li><Link href="/affiliate-disclosure" className="hover:text-stone-100 transition-colors">Affiliate & Ethics Disclosure</Link></li>
              <li><Link href="/privacy" className="hover:text-stone-100 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-stone-100 transition-colors">Terms of Service</Link></li>
              <li><Link href="/contact" className="hover:text-stone-100 transition-colors">University Lab Feedback</Link></li>
              <li><Link href="/monetization" className="hover:text-emerald-400 transition-colors text-xs">Partner Portal</Link></li>
            </ul>
          </div>

        </div>

        {/* Mandatory Independent Disclosure */}
        <div className="pt-8 pb-4">
          <div className="p-4 rounded-2xl bg-stone-900/90 border border-stone-800 text-xs text-stone-400 leading-relaxed flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-stone-200 block mb-1">The LaptopMatch Independence Charter:</span>
              “LaptopMatch provides 100% deterministic, unbiased academic hardware recommendations. No computer manufacturer or merchant can pay for top placement, boosted match percentages, or review tampering. Always verify final specifications and pricing with the retailer before purchasing.”
              <span className="block mt-1 text-stone-500">
                Notice: All current catalog entries are labeled “Development data”. To prevent misleading prices, live prices display “Price unavailable” until a verified real-time retailer feed is connected.
              </span>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} LaptopMatch™. The Academic Computing Authority. Built for students.</p>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <span>Deterministic Scoring</span>
            <span>·</span>
            <span>Zero Sponsored Rankings</span>
            <span>·</span>
            <span>Syllabus Calibrated</span>
          </div>
        </div>

      </div>
    </footer>
  );
}

