import React, { useState, useEffect } from 'react';
import { useRouter, Link } from '../router.tsx';
import { Laptop } from '../types.ts';
import { db } from '../db/store.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { getAffiliateOffersForLaptop, getAmazonOffer, getBrandDirectOffer } from '../engine/affiliate.ts';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Cpu,
  Layers,
  HardDrive,
  Monitor,
  Battery,
  Weight,
  ArrowRight,
  Info,
  Calendar,
  Sparkles,
  Scale,
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Printer,
  FileText,
  Bell,
  Share2,
  Flame
} from 'lucide-react';
import { NotFoundView } from './NotFoundView.tsx';
import { ChatInterface } from '../components/ChatInterface.tsx';
import { StudentDiscountCalculator } from '../components/StudentDiscountCalculator.tsx';
import { LoanJustificationModal } from '../components/LoanJustificationModal.tsx';
import { PriceDropAlertModal } from '../components/PriceDropAlertModal.tsx';
import { getDealForLaptop } from '../engine/deals.ts';
import { useLaptopMetadata } from '../utils/seo.ts';

export function LaptopDetailView({ slug }: { slug: string }) {
  const { navigate } = useRouter();
  const { user, isLaptopSaved, saveLaptop, removeSavedLaptop, openAuthModal } = useAuth();
  const [laptop, setLaptop] = useState<Laptop | null | undefined>(undefined);
  const [alternatives, setAlternatives] = useState<Laptop[]>([]);
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [showPriceAlertModal, setShowPriceAlertModal] = useState(false);

  const deal = laptop ? getDealForLaptop(laptop.slug) : undefined;

  // Dynamically inject unique meta titles, descriptions, OpenGraph, Twitter, canonical, and Schema.org
  useLaptopMetadata(laptop);

  useEffect(() => {
    // Look up in database
    const found = db.getLaptopBySlug(slug);
    if (!found) {
      setLaptop(null); // triggers 404
      return;
    }

    setLaptop(found);

    // Find alternatives (other laptops in catalog excluding this one)
    const others = db.getAllLaptops().filter(l => l.id !== found.id).slice(0, 3);
    setAlternatives(others);
  }, [slug]);

  const handleToggleSave = async () => {
    if (!laptop) return;
    if (!user) {
      openAuthModal('login');
      return;
    }
    if (isLaptopSaved(laptop.slug)) {
      await removeSavedLaptop(laptop.slug);
    } else {
      await saveLaptop(laptop.slug, `Saved from laptop detail page`);
    }
  };

  if (laptop === undefined) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-stone-400 text-sm animate-pulse">Loading laptop specifications...</div>
      </div>
    );
  }

  // Proper 404 on invalid slug
  if (laptop === null) {
    return <NotFoundView requestedSlug={slug} />;
  }

  const amazonOffer = getAmazonOffer(laptop);
  const brandOffer = getBrandDirectOffer(laptop);
  const allOffers = getAffiliateOffersForLaptop(laptop);
  const isSaved = isLaptopSaved(laptop.slug);

  return (
    <div className="py-10 sm:py-16 bg-stone-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-xs text-stone-500">
            <li><Link href="/" className="hover:text-stone-900">Home</Link></li>
            <li>/</li>
            <li><Link href="/quiz" className="hover:text-stone-900">Laptops</Link></li>
            <li>/</li>
            <li className="font-semibold text-stone-900 truncate max-w-xs">{laptop.model}</li>
          </ol>
        </nav>

        {/* Hero Card */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-stone-100">
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-xs font-semibold uppercase tracking-wider bg-stone-100 text-stone-700">
                  {laptop.brand}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Spec Sheet
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
                {laptop.model}
              </h1>

              <p className="text-sm text-stone-500">
                Series: {laptop.series} · Operating System: {laptop.operating_system} · Chassis: {laptop.build_quality}
              </p>
            </div>

            <div className="md:text-right shrink-0 space-y-3">
              <div>
                <div className="inline-block px-3.5 py-1.5 bg-stone-100 border border-stone-200 rounded-lg text-sm font-bold text-stone-700">
                  {laptop.display_price_text || 'Price unavailable'}
                </div>
                <span className="text-[11px] text-stone-400 block mt-1">
                  Development data · Verified specifications
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap md:justify-end items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSave}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  {isSaved ? <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
                  <span>{isSaved ? 'Saved in Account' : 'Save Laptop'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowLoanModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 transition-colors cursor-pointer"
                  title="Export formal document for parents or bank education loan"
                >
                  <Printer className="w-3.5 h-3.5 text-stone-500" />
                  <span>Parent / Loan Sheet (PDF)</span>
                </button>

                <Link
                  href="/will-it-run"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Test Course Software &rarr;</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setShowPriceAlertModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 transition-colors cursor-pointer"
                  title="Notify me when price drops"
                >
                  <Bell className="w-3.5 h-3.5 text-amber-600" />
                  <span>Price Drop Alert</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const priceText = laptop.reference_price_inr ? `around ₹${laptop.reference_price_inr.toLocaleString('en-IN')}` : '';
                    const shareText = `🔥 Check this laptop for college: ${laptop.brand} ${laptop.model} ${priceText}. Syllabus test & student pricing: ${window.location.href}`;
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition-colors cursor-pointer"
                  title="Share to College WhatsApp Group"
                >
                  <Share2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp</span>
                </button>

                {amazonOffer && (
                  <a
                    href={amazonOffer.affiliate_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Buy on Amazon</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                {brandOffer && (
                  <a
                    href={brandOffer.affiliate_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>{brandOffer.partner_name || brandOffer.retailer_name}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                  </a>
                )}

                <a
                  href={`/api/redirect?url=${encodeURIComponent(laptop.source_url)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 text-xs font-semibold rounded-xl shadow-sm transition-colors"
                >
                  <span>Verify Spec Sheet</span>
                  <ExternalLink className="w-3.5 h-3.5 text-stone-300" />
                </a>
              </div>
            </div>

          </div>

          {/* Verification Audit Stamp */}
          <div className="mt-4 pt-2 flex flex-wrap items-center justify-between text-xs text-stone-400 gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              <span>Last verified: <strong className="text-stone-700">{laptop.verified_at}</strong></span>
            </div>
            <div>
              Source: <a href={laptop.source_url} target="_blank" rel="noopener noreferrer" className="text-stone-600 hover:underline">{laptop.source_url}</a>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* WHO IT IS FOR VS WHO SHOULD AVOID */}
        {/* ---------------------------------------------------- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-stone-900">Who it is for</h3>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              {laptop.who_its_for}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-stone-900">Who should avoid it</h3>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              {laptop.who_should_avoid}
            </p>
          </div>

        </div>

        {/* ---------------------------------------------------- */}
        {/* STUDENT DISCOUNT & CASHBACK CALCULATOR */}
        {/* ---------------------------------------------------- */}
        <div className="mb-8">
          <StudentDiscountCalculator laptop={laptop} />
        </div>

        {/* ---------------------------------------------------- */}
        {/* FULL SPECIFICATION MATRIX */}
        {/* ---------------------------------------------------- */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm mb-8 space-y-6">
          <div className="border-b border-stone-100 pb-4">
            <h2 className="text-xl font-bold text-stone-900">Source-Verified Hardware Specifications</h2>
            <p className="text-xs text-stone-500 mt-0.5">Checked against official manufacturer technical documentation.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
            
            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-100">
              <div className="text-stone-400 font-medium mb-1 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" /> Processor (CPU)
              </div>
              <div className="font-bold text-stone-900 text-sm">{laptop.cpu}</div>
              <div className="text-stone-500 mt-1">{laptop.cpu_brand} · {laptop.cpu_generation}</div>
            </div>

            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-100">
              <div className="text-stone-400 font-medium mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Graphics (GPU)
              </div>
              <div className="font-bold text-stone-900 text-sm">{laptop.gpu}</div>
              <div className="text-stone-500 mt-1">VRAM: {laptop.gpu_vram}</div>
            </div>

            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-100">
              <div className="text-stone-400 font-medium mb-1 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Memory (RAM)
              </div>
              <div className="font-bold text-stone-900 text-sm">{laptop.ram}GB {laptop.ram_type}</div>
              <div className="text-stone-500 mt-1">
                Upgradeable: <strong className={laptop.ram_upgradeable ? 'text-emerald-700' : 'text-amber-700'}>
                  {laptop.ram_upgradeable ? 'Yes (SO-DIMM slot available)' : 'No (Soldered memory)'}
                </strong>
              </div>
            </div>

            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-100">
              <div className="text-stone-400 font-medium mb-1 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5" /> Storage
              </div>
              <div className="font-bold text-stone-900 text-sm">{laptop.storage}GB {laptop.storage_type}</div>
              <div className="text-stone-500 mt-1">PCIe NVMe Solid State Drive</div>
            </div>

            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-100">
              <div className="text-stone-400 font-medium mb-1 flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5" /> Display & Refresh Rate
              </div>
              <div className="font-bold text-stone-900 text-sm">{laptop.display_size}" {laptop.resolution}</div>
              <div className="text-stone-500 mt-1">{laptop.refresh_rate}Hz · {laptop.panel_type} ({laptop.color_gamut})</div>
            </div>

            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-100">
              <div className="text-stone-400 font-medium mb-1 flex items-center gap-1.5">
                <Battery className="w-3.5 h-3.5" /> Battery & Weight
              </div>
              <div className="font-bold text-stone-900 text-sm">{laptop.weight} kg · {laptop.battery}</div>
              <div className="text-stone-500 mt-1">Tested for student day portability</div>
            </div>

          </div>

          {/* I/O Ports and Connectivity */}
          <div className="pt-2">
            <span className="text-xs font-semibold text-stone-700 block mb-2">Available I/O Ports & Networking:</span>
            <div className="flex flex-wrap gap-2">
              {laptop.ports.map((port, i) => (
                <span key={i} className="px-2.5 py-1 bg-stone-100 text-stone-800 text-xs rounded-md border border-stone-200">
                  {port}
                </span>
              ))}
              <span className="px-2.5 py-1 bg-stone-100 text-stone-800 text-xs rounded-md border border-stone-200">
                {laptop.wifi}
              </span>
              <span className="px-2.5 py-1 bg-stone-100 text-stone-800 text-xs rounded-md border border-stone-200">
                Webcam: {laptop.webcam}
              </span>
            </div>
          </div>

        </div>

        {/* ---------------------------------------------------- */}
        {/* SUITABILITY OVERVIEWS */}
        {/* ---------------------------------------------------- */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm mb-8 space-y-6">
          <h2 className="text-xl font-bold text-stone-900">Curriculum & Student Suitability Breakdown</h2>

          <div className="space-y-4 text-sm text-stone-600">
            <div>
              <h4 className="font-bold text-stone-900 mb-1">Performance Overview</h4>
              <p className="leading-relaxed">{laptop.performance_overview}</p>
            </div>

            <div>
              <h4 className="font-bold text-stone-900 mb-1">Student Suitability</h4>
              <p className="leading-relaxed">{laptop.student_suitability}</p>
            </div>

            <div>
              <h4 className="font-bold text-stone-900 mb-1">Coding & Compilation Suitability</h4>
              <p className="leading-relaxed">{laptop.coding_suitability}</p>
            </div>

            <div>
              <h4 className="font-bold text-stone-900 mb-1">Gaming Capability</h4>
              <p className="leading-relaxed">{laptop.gaming_suitability}</p>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* PROS, CONS & WARNINGS */}
        {/* ---------------------------------------------------- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          
          {/* Pros */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
            <span className="font-bold text-emerald-900 flex items-center gap-1.5 mb-3 text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Key Strengths (Pros)
            </span>
            <ul className="space-y-2 text-xs text-stone-600">
              {laptop.pros.map((p, i) => (
                <li key={i}>• {p}</li>
              ))}
            </ul>
          </div>

          {/* Cons */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
            <span className="font-bold text-stone-900 flex items-center gap-1.5 mb-3 text-sm">
              <Info className="w-4 h-4 text-stone-500 shrink-0" />
              Known Trade-offs (Cons)
            </span>
            <ul className="space-y-2 text-xs text-stone-600">
              {laptop.cons.map((c, i) => (
                <li key={i}>• {c}</li>
              ))}
            </ul>
          </div>

        </div>

        {/* Warnings Banner */}
        {laptop.warnings.length > 0 && (
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 mb-8 text-xs text-amber-900">
            <div className="font-bold flex items-center gap-2 mb-2 text-amber-950 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Crucial Student Advisories for this Machine:</span>
            </div>
            <ul className="space-y-1.5 text-amber-800 list-disc pl-5">
              {laptop.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* GEMINI AI ADVISOR FOR THIS MODEL */}
        {/* ---------------------------------------------------- */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Gemini Hardware Guidance</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-stone-900 mt-0.5">
                Ask the AI Advisor about {laptop.brand} {laptop.model}
              </h3>
            </div>
            <Link
              href="/advisor"
              className="text-xs font-semibold text-stone-600 hover:text-stone-900 underline"
            >
              Open Full Advisor &rarr;
            </Link>
          </div>
          <ChatInterface 
            contextLaptopSlug={laptop.slug} 
            isCompact={true} 
            initialRole="academic" 
          />
        </div>

        {/* ---------------------------------------------------- */}
        {/* ALTERNATIVES */}
        {/* ---------------------------------------------------- */}
        {alternatives.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-bold text-stone-900 mb-4">Alternatives to consider</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {alternatives.map((alt) => (
                <Link
                  key={alt.id}
                  href={`/laptops/${alt.slug}`}
                  className="p-4 bg-white rounded-xl border border-stone-200 hover:border-stone-400 transition-all flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider">{alt.brand}</span>
                    <h4 className="text-sm font-bold text-stone-900 mt-1">{alt.model}</h4>
                    <p className="text-xs text-stone-500 mt-1">{alt.cpu.split('(')[0]} · {alt.ram}GB RAM</p>
                  </div>
                  <div className="mt-4 pt-2 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-800">
                    <span>View specs</span>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Guides Banner */}
        <div className="p-6 bg-white rounded-2xl border border-stone-200 shadow-sm mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <BookOpen className="w-5 h-5 text-stone-700 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <h4 className="text-sm font-bold text-stone-900">Need academic curriculum advice?</h4>
              <p className="text-xs text-stone-500 mt-0.5">Explore our dedicated guides for Engineering students (SolidWorks & ANSYS), CS coders, and budget tiers under ₹50k / ₹70k.</p>
            </div>
          </div>
          <Link
            href="/guides"
            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-900 rounded-xl text-xs font-semibold shrink-0 transition-colors"
          >
            Explore Guides &rarr;
          </Link>
        </div>

        {/* Mandatory Affiliate Disclosure Card */}
        <div className="p-4 rounded-xl bg-stone-100 border border-stone-200 text-xs text-stone-500 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
          <div>
            <strong>Affiliate & Independent Recommendation Notice:</strong> LaptopMatch provides independent recommendations. When you purchase through verified retailer links, we may earn an affiliate commission at no extra cost to you. We never alter our deterministic scoring engine for commissions. Always verify real-time price and configuration on the retailer site.
          </div>
        </div>

      </div>

      {/* Parent & Loan Spec Sheet Export Modal */}
      <LoanJustificationModal
        laptop={laptop}
        isOpen={showLoanModal}
        onClose={() => setShowLoanModal(false)}
      />

      {/* Price Drop Alert Modal */}
      <PriceDropAlertModal
        laptop={laptop}
        deal={deal}
        isOpen={showPriceAlertModal}
        onClose={() => setShowPriceAlertModal(false)}
      />
    </div>
  );
}
