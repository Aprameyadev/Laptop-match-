import React, { useState, useEffect } from 'react';
import { useRouter, Link } from '../router.tsx';
import { QuizAnswers, RecommendationResult, SavedRecommendationSummary } from '../types.ts';
import { getRecommendations } from '../engine/scoring.ts';
import { QuizAnswersSchema, decodeQuizAnswers, encodeQuizAnswers } from '../engine/validation.ts';
import { REAL_LAPTOPS_CATALOG } from '../data/laptops.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { getAmazonOffer, getBrandDirectOffer } from '../engine/affiliate.ts';
import {
  Sparkles,
  ArrowRight,
  RotateCcw,
  Edit3,
  Share2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Scale,
  Cpu,
  Layers,
  HardDrive,
  Monitor,
  Battery,
  Weight,
  Check,
  Info,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Printer
} from 'lucide-react';
import { LoanJustificationModal } from '../components/LoanJustificationModal.tsx';
import { Laptop } from '../types.ts';

export function ResultsView() {
  const { navigate, searchParams } = useRouter();
  const { user, isLaptopSaved, saveLaptop, removeSavedLaptop, saveQuizResult, openAuthModal } = useAuth();

  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [answers, setAnswers] = useState<QuizAnswers | null>(null);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedQuizState, setSavedQuizState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [selectedLaptopForLoan, setSelectedLaptopForLoan] = useState<Laptop | null>(null);

  useEffect(() => {
    const fallbackAnswers: QuizAnswers = {
      course: 'Computer Science / IT / Software',
      mainUse: 'Coding and programming',
      budget: 75000,
      gamingPreference: 'Casual / Indie / Esports',
      portabilityPreference: 'Balanced (1.4kg - 1.8kg)',
      batteryPreference: 'Normal campus day (5-7 hours)',
      priorityFactor: 'Best value for money',
      preferredBrands: ['Apple', 'Lenovo', 'ASUS'],
      requiredSoftware: ['VS Code / Docker']
    };

    try {
      const encodedParam = searchParams.get('q');
      const fromUrl = encodedParam ? decodeQuizAnswers(encodedParam) : null;

      if (fromUrl) {
        setAnswers(fromUrl);
        setRecommendations(getRecommendations(REAL_LAPTOPS_CATALOG, fromUrl));
        return;
      }

      if (encodedParam && !fromUrl) {
        setNotice('That shared results link looked incomplete or invalid, so we loaded your latest saved quiz instead.');
      }

      const stored = localStorage.getItem('laptopmatch_latest_submission') || localStorage.getItem('laptopmatch_quiz_progress_v1');
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        const validated = QuizAnswersSchema.safeParse(parsed);
        if (validated.success) {
          setAnswers(validated.data);
          setRecommendations(getRecommendations(REAL_LAPTOPS_CATALOG, validated.data));
          return;
        }
      }

      setAnswers(fallbackAnswers);
      setRecommendations(getRecommendations(REAL_LAPTOPS_CATALOG, fallbackAnswers));
    } catch {
      setAnswers(fallbackAnswers);
      setRecommendations(getRecommendations(REAL_LAPTOPS_CATALOG, fallbackAnswers));
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  const toggleCompare = (slug: string) => {
    setSelectedForCompare(prev => {
      if (prev.includes(slug)) {
        return prev.filter(s => s !== slug);
      }
      if (prev.length >= 3) {
        setNotice('You can compare a maximum of 3 laptops at a time.');
        return prev;
      }
      return [...prev, slug];
    });
  };

  const handleToggleSaveLaptop = async (slug: string) => {
    if (!user) {
      openAuthModal('login');
      return;
    }
    if (isLaptopSaved(slug)) {
      await removeSavedLaptop(slug);
    } else {
      await saveLaptop(slug);
    }
  };

  const handleSaveQuizResults = async () => {
    if (!user) {
      openAuthModal('login');
      return;
    }
    if (!answers || recommendations.length === 0) return;

    setSavedQuizState('saving');
    const summaries: SavedRecommendationSummary[] = recommendations.slice(0, 3).map(r => ({
      laptop_slug: r.laptop.slug,
      laptop_name: `${r.laptop.brand} ${r.laptop.model}`,
      laptop_brand: r.laptop.brand,
      match_percentage: r.matchPercentage,
      category: r.category,
      price_display: r.priceDisplay
    }));

    const title = `${answers.course} Recommendation (${new Date().toLocaleDateString()})`;
    const res = await saveQuizResult(title, answers, summaries);
    if (res.success) {
      setSavedQuizState('saved');
    } else {
      setSavedQuizState('idle');
    }
  };

  const handleGoToCompare = () => {
    if (selectedForCompare.length === 0) {
      // compare top 2 by default
      const defaultSlugs = recommendations.slice(0, 2).map(r => r.laptop.slug);
      navigate(`/compare?slugs=${defaultSlugs.join(',')}`);
    } else {
      navigate(`/compare?slugs=${selectedForCompare.join(',')}`);
    }
  };

  const handleShare = async () => {
    const shareUrl = answers
      ? `${window.location.origin}/results?q=${encodeQuizAnswers(answers)}`
      : `${window.location.origin}/quiz`;
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      } catch {
        setNotice('Could not copy link automatically. Please copy the URL from your browser address bar.');
      }
    } else {
      setNotice('Clipboard is unavailable in this browser. Copy the URL from your address bar to share.');
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-8 h-8 border-4 border-stone-300 border-t-stone-900 rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-stone-600">Calculating weighted compatibility scores...</p>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-16 bg-stone-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Summary Bar */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-100">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Deterministic Scoring Complete</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                Your Top 3 Laptop Matches
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Matched for <span className="font-semibold text-stone-800">{answers?.course}</span> · Primary workload: <span className="font-semibold text-stone-800">{answers?.mainUse}</span> · Target: <span className="font-semibold text-stone-800">₹{answers?.budget.toLocaleString('en-IN')}</span>
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/quiz')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-stone-700 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit answers</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  try { localStorage.removeItem('laptopmatch_quiz_progress_v1'); } catch {}
                  navigate('/quiz');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-stone-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart quiz</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedLink ? 'Link Copied!' : 'Share Results'}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveQuizResults}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  savedQuizState === 'saved'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                    : 'border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700'
                }`}
              >
                {savedQuizState === 'saved' ? <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
                <span>{savedQuizState === 'saving' ? 'Saving...' : savedQuizState === 'saved' ? 'Saved to Account' : 'Save to Account'}</span>
              </button>
            </div>
          </div>

          {/* Independent Notice */}
          <div className="mt-4 flex flex-wrap items-center justify-between text-[11px] text-stone-400 gap-2">
            <span>Catalog Status: Development data · Verified hardware specifications</span>
            <span>Real-time price feed disconnected · Live prices marked "Price unavailable"</span>
          </div>
        </div>

        {notice && (
          <div role="status" className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{notice}</span>
            </div>
            <button type="button" onClick={() => setNotice(null)} className="text-amber-700 hover:text-amber-950 font-semibold cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Engineering Guide Callout if course is engineering */}
        {answers?.course.includes('Engineering') && (
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-blue-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <BookOpen className="w-5 h-5 text-blue-700 shrink-0 mt-0.5 sm:mt-0" />
              <div>
                <strong className="text-sm font-bold text-blue-950 block">Studying Engineering?</strong>
                <p className="text-blue-800 text-xs mt-0.5">
                  Read our curated <strong>Best Laptops for Engineering Students</strong> guide covering SolidWorks, ANSYS, CAD viewports, and thermal headroom.
                </p>
              </div>
            </div>
            <Link
              href="/best-laptops-for-engineering-students"
              className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white font-semibold rounded-xl text-xs shrink-0 transition-colors shadow-sm self-start sm:self-center"
            >
              Read Engineering Guide &rarr;
            </Link>
          </div>
        )}

        {/* Selected Compare Floating Action Bar */}
        {selectedForCompare.length > 0 && (
          <div className="sticky top-20 z-30 mb-8 p-4 bg-stone-900 text-white rounded-xl shadow-lg border border-stone-800 flex items-center justify-between gap-4 animate-in fade-in">
            <div className="flex items-center gap-3">
              <Scale className="w-5 h-5 text-stone-300" />
              <div className="text-xs">
                <span className="font-bold">{selectedForCompare.length} of 3 laptops</span> selected for side-by-side comparison
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedForCompare([])}
                className="px-3 py-1.5 rounded-lg text-xs text-stone-300 hover:text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleGoToCompare}
                className="px-4 py-1.5 bg-white text-stone-900 rounded-lg text-xs font-bold hover:bg-stone-100 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>Compare Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* RECOMMENDATION CARDS (TOP 3) */}
        {/* ---------------------------------------------------- */}
        <div className="space-y-8">
          {recommendations.map((rec, idx) => {
            const lap = rec.laptop;
            const isCompared = selectedForCompare.includes(lap.slug);

            // Badge styling according to category
            const badgeBg =
              rec.category === 'Best Match'
                ? 'bg-emerald-900 text-emerald-100 border-emerald-800'
                : rec.category === 'Best Value'
                ? 'bg-blue-900 text-blue-100 border-blue-800'
                : 'bg-purple-900 text-purple-100 border-purple-800';

            return (
              <div
                key={lap.id}
                className="bg-white rounded-2xl border border-stone-200/90 shadow-sm overflow-hidden transition-all hover:shadow-md"
              >
                {/* Card Header Strip */}
                <div className="bg-stone-900 text-stone-100 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${badgeBg}`}>
                      {rec.category}
                    </span>
                    <span className="text-xs text-stone-400 font-medium">
                      Match Rank #{idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <span className="text-lg font-extrabold text-white tracking-tight">
                        {rec.matchPercentage}%
                      </span>
                      <span className="text-[11px] text-stone-400 ml-1">Match Score</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  
                  {/* Laptop Title and Price Display */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                        {lap.brand} · {lap.series}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-0.5">
                        {lap.model}
                      </h2>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <div className="inline-block px-3 py-1 bg-stone-100 border border-stone-200 rounded-lg text-xs font-semibold text-stone-700">
                        {rec.priceDisplay}
                      </div>
                      <span className="text-[10px] text-stone-400 block mt-1">
                        Development data · Price unavailable
                      </span>
                    </div>
                  </div>

                  {/* Key Specs Only Pills (as instructed: do not overwhelm with long raw tables) */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs">
                      <div className="text-stone-400 text-[10px] flex items-center gap-1 mb-0.5">
                        <Cpu className="w-3 h-3" /> CPU
                      </div>
                      <div className="font-semibold text-stone-800 truncate" title={lap.cpu}>
                        {lap.cpu.split('(')[0]}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs">
                      <div className="text-stone-400 text-[10px] flex items-center gap-1 mb-0.5">
                        <Layers className="w-3 h-3" /> RAM
                      </div>
                      <div className="font-semibold text-stone-800">
                        {lap.ram}GB {lap.ram_type}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs">
                      <div className="text-stone-400 text-[10px] flex items-center gap-1 mb-0.5">
                        <HardDrive className="w-3 h-3" /> Storage
                      </div>
                      <div className="font-semibold text-stone-800">
                        {lap.storage}GB SSD
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs">
                      <div className="text-stone-400 text-[10px] flex items-center gap-1 mb-0.5">
                        <Monitor className="w-3 h-3" /> Display
                      </div>
                      <div className="font-semibold text-stone-800">
                        {lap.display_size}" {lap.panel_type}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs">
                      <div className="text-stone-400 text-[10px] flex items-center gap-1 mb-0.5">
                        <Weight className="w-3 h-3" /> Weight
                      </div>
                      <div className="font-semibold text-stone-800">
                        {lap.weight} kg
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs">
                      <div className="text-stone-400 text-[10px] flex items-center gap-1 mb-0.5">
                        <Battery className="w-3 h-3" /> Battery
                      </div>
                      <div className="font-semibold text-stone-800 truncate" title={lap.battery}>
                        {lap.battery.split('(')[0]}
                      </div>
                    </div>
                  </div>

                  {/* Why it matches */}
                  <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-100">
                    <span className="text-xs font-bold text-stone-900 block mb-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-stone-700" />
                      Why it matches your profile:
                    </span>
                    <ul className="text-xs text-stone-600 space-y-1">
                      {rec.reasons.map((r, i) => (
                        <li key={i}>• {r}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Pros, Cons, and Warnings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    
                    {/* Pros */}
                    <div className="p-4 rounded-xl border border-stone-200/80 bg-stone-50/30">
                      <span className="font-bold text-emerald-900 flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        Key Strengths (Pros)
                      </span>
                      <ul className="space-y-1.5 text-stone-600">
                        {lap.pros.slice(0, 3).map((p, i) => (
                          <li key={i}>• {p}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Cons & Trade-offs */}
                    <div className="p-4 rounded-xl border border-stone-200/80 bg-stone-50/30">
                      <span className="font-bold text-stone-800 flex items-center gap-1.5 mb-2">
                        <Info className="w-4 h-4 text-stone-500 shrink-0" />
                        Important Trade-offs (Cons)
                      </span>
                      <ul className="space-y-1.5 text-stone-600">
                        {lap.cons.slice(0, 3).map((c, i) => (
                          <li key={i}>• {c}</li>
                        ))}
                      </ul>
                    </div>

                  </div>

                  {/* Warning banner if relevant */}
                  {rec.warnings.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-900">
                      <div className="font-semibold flex items-center gap-1.5 mb-1 text-amber-950">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Curriculum & Hardware Notice:</span>
                      </div>
                      <ul className="space-y-1 text-amber-800 pl-5 list-disc">
                        {rec.warnings.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Card Action Buttons */}
                  <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                    
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(lap.slug)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                          isCompared
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                        <span>{isCompared ? 'Added to Compare' : 'Add to Compare'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleSaveLaptop(lap.slug)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                          isLaptopSaved(lap.slug)
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                        }`}
                        title={isLaptopSaved(lap.slug) ? 'Saved in account' : 'Save laptop to account'}
                      >
                        {isLaptopSaved(lap.slug) ? <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
                        <span>{isLaptopSaved(lap.slug) ? 'Saved' : 'Save'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedLaptopForLoan(lap)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 transition-colors cursor-pointer"
                        title="Generate official Parent & Education Loan spec sheet (PDF)"
                      >
                        <Printer className="w-3.5 h-3.5 text-stone-500" />
                        <span>Loan / Parent Sheet</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                      <Link
                        href={`/laptops/${lap.slug}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 hover:border-stone-400 bg-white text-stone-800 text-xs font-semibold transition-colors"
                      >
                        <span>View full specs</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      {/* Affiliate Partner Offers: Amazon Primary + Brand Store Secondary */}
                      {(() => {
                        const amazonOffer = getAmazonOffer(lap);
                        const brandOffer = getBrandDirectOffer(lap);
                        return (
                          <>
                            {amazonOffer && (
                              <a
                                href={amazonOffer.affiliate_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                                title="Buy or check live pricing on Amazon India"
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
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 hover:border-stone-400 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                                title={`Check student offer on ${brandOffer.partner_name || brandOffer.retailer_name}`}
                              >
                                <span>{brandOffer.partner_name || brandOffer.retailer_name}</span>
                                <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                              </a>
                            )}
                          </>
                        );
                      })()}

                      <a
                        href={`/api/redirect?url=${encodeURIComponent(lap.source_url)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-50 text-xs font-semibold transition-colors shadow-sm"
                        title="Check official manufacturer product spec sheet"
                      >
                        <span>Official Spec Sheet</span>
                        <ExternalLink className="w-3.5 h-3.5 text-stone-300" />
                      </a>
                    </div>

                  </div>

                </div>
              </div>
            );
          })}
        </div>

        {/* Compare Selected Banner at Bottom */}
        <div className="mt-12 p-6 bg-white rounded-2xl border border-stone-200 text-center space-y-3">
          <h3 className="text-base font-bold text-stone-900">Want to see these side-by-side?</h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            Compare screen resolutions, battery watt-hours, chassis weights, and upgradeability in our clear matrix.
          </p>
          <div>
            <button
              type="button"
              onClick={handleGoToCompare}
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-stone-50 text-xs font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Compare Top Recommended Laptops</span>
            </button>
          </div>
        </div>

        {/* Ask AI Advisor Banner */}
        <div className="mt-6 p-6 bg-amber-50/70 rounded-2xl border border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-900 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-950">Unsure between these matches?</h3>
              <p className="text-xs text-amber-800/90 mt-0.5">
                Chat with our Gemini AI Advisor to analyze course software compatibility, TGP wattage, and 4-year durability.
              </p>
            </div>
          </div>
          <Link
            href="/advisor"
            className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shrink-0 transition-colors cursor-pointer"
          >
            <span>Consult AI Advisor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Software Compatibility Simulator Banner */}
        <div className="mt-6 p-6 bg-emerald-50/80 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-900 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-950">Will It Run My College Software?</h3>
              <p className="text-xs text-emerald-800/90 mt-0.5">
                Test these laptops against SolidWorks, AutoCAD, ANSYS, Docker, Android Studio, and Blender before buying.
              </p>
            </div>
          </div>
          <Link
            href="/will-it-run"
            className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shrink-0 transition-colors cursor-pointer"
          >
            <span>Open Compatibility Simulator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

      </div>

      {/* Parent & Loan Spec Sheet Modal */}
      {selectedLaptopForLoan && (
        <LoanJustificationModal
          laptop={selectedLaptopForLoan}
          isOpen={!!selectedLaptopForLoan}
          onClose={() => setSelectedLaptopForLoan(null)}
          defaultCourse={answers?.course || 'B.Tech Academic Curriculum'}
        />
      )}
    </div>
  );
}
