import React from 'react';
import { Link } from '../router.tsx';
import { TrustStrip } from '../components/TrustStrip.tsx';
import { HeroVisual } from '../components/HeroVisual.tsx';
import { QuestionnairePreview } from '../components/QuestionnairePreview.tsx';
import { AcademicSyllabusExplorer } from '../components/AcademicSyllabusExplorer.tsx';
import { LaptopMatchSeal, CertificationBadge } from '../components/CertificationBadge.tsx';
import { usePageMetadata } from '../utils/seo.ts';
import {
  ArrowRight,
  Sparkles,
  BookOpen,
  Layers,
  Scale,
  ShieldCheck,
  Cpu,
  GraduationCap,
  Clock,
  Compass,
  CheckCircle2,
  Terminal,
  IndianRupee,
  FileText,
  Printer,
  Tag,
  Award,
  Flame,
  Check
} from 'lucide-react';

export function HomeView() {
  usePageMetadata({
    title: 'LaptopMatch — The Academic Computing Standard for University Students (2026)',
    description: 'The authoritative, independent university hardware matcher. Calibrated against engineering CAD, CS Docker toolchains, architecture renderers, and student budgets.',
    canonicalPath: '/',
    ogType: 'website',
    keywords: [
      'student laptop finder',
      'laptop recommender for college',
      'engineering student laptops',
      'academic hardware standard',
      'best coding laptops india'
    ]
  });

  return (
    <div className="space-y-0">
      
      {/* ---------------------------------------------------- */}
      {/* HERO SECTION */}
      {/* ---------------------------------------------------- */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Hero Column */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              
              {/* Eyebrow with Official Protocol Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 text-stone-100 text-xs font-medium tracking-wide shadow-2xs">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>The Academic Standard for Student Computing</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                <span className="text-stone-300 font-mono text-[11px]">2026 Active</span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-stone-950 leading-[1.1] font-sans">
                Curriculum-calibrated laptop hardware — <span className="text-stone-500 font-normal">zero sponsored bias.</span>
              </h1>

              {/* Body */}
              <p className="text-base sm:text-lg text-stone-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                We benchmark laptop configurations directly against university degree syllabi, real student software stacks (Docker, SolidWorks, Revit), thermal limits, and real 4-year durability.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  href="/quiz"
                  id="hero-cta-primary"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-stone-950 hover:bg-stone-800 text-stone-50 font-bold text-base px-7 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-98"
                >
                  <span>Match My Degree Hardware</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </Link>

                <Link
                  href="/methodology"
                  id="hero-cta-secondary"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 font-semibold text-base px-6 py-3.5 rounded-xl transition-all shadow-2xs"
                >
                  <Award className="w-4 h-4 text-amber-600" />
                  <span>The Academic Standard</span>
                </Link>
              </div>

              {/* Trust Text & Guarantee */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-stone-500 pt-1">
                <div className="flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-stone-400" />
                  <span>2-Minute Matcher</span>
                </div>
                <span>·</span>
                <div className="flex items-center gap-1.5 font-medium text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>100% Deterministic · Zero Paid Ranks</span>
                </div>
              </div>

            </div>

            {/* Right Hero Visual */}
            <div className="lg:col-span-6 flex justify-center">
              <HeroVisual />
            </div>

          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* TRUST STRIP (ACADEMIC PILLARS) */}
      {/* ---------------------------------------------------- */}
      <TrustStrip />

      {/* ---------------------------------------------------- */}
      {/* INTERACTIVE ACADEMIC SYLLABUS EXPLORER */}
      {/* ---------------------------------------------------- */}
      <section className="py-16 bg-stone-50/70 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AcademicSyllabusExplorer />
        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* ACADEMIC HARDWARE UTILITIES */}
      {/* ---------------------------------------------------- */}
      <section className="py-16 bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Student Success Suite</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
                Academic Hardware Diagnostic Tools
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-xl">
                Specialized simulation engines built specifically to answer student concerns before committing hard-earned money.
              </p>
            </div>

            <Link
              href="/will-it-run"
              className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 hover:text-amber-800 transition-colors"
            >
              <span>Explore All Simulation Engines &rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Tool 1: Software Compatibility Simulator */}
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200/80 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4 group-hover:bg-amber-500 group-hover:text-stone-950 transition-colors">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-stone-900 mb-1.5">
                  "Will It Run My Software?" Simulator
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Select SolidWorks, Docker, AutoCAD, ANSYS, Android Studio, or Blender. Get instant A+ to F grades and hardware bottleneck analysis before spending money.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-200/60">
                <Link
                  href="/will-it-run"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900 group-hover:text-amber-700 transition-colors"
                >
                  <span>Launch Compatibility Simulator</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Tool 2: Student Discount & Cashback Calculator */}
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200/80 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  <Tag className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-stone-900 mb-1.5">
                  Real Student Price Calculator
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Stack official OEM student verification (UNiDAYS, Apple Education up to ₹10,000 off), bank card cashbacks (HDFC/ICICI), and trade-in exchange bonuses.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-200/60">
                <Link
                  href="/will-it-run"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900 group-hover:text-emerald-700 transition-colors"
                >
                  <span>Calculate Net Student Price</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Tool 3: Parent & Loan Justification Sheet */}
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200/80 hover:border-stone-400 hover:shadow-md transition-all flex flex-col justify-between group sm:col-span-2 lg:col-span-1">
              <div>
                <div className="w-10 h-10 rounded-xl bg-stone-200 text-stone-800 flex items-center justify-center mb-4 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-stone-900 mb-1.5">
                  Parent & Bank Loan Justification (PDF)
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  1-click printable technical specification sheet that explains in non-jargon terms why this hardware is required for your 4-year degree and prevents mid-degree failure.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-200/60">
                <Link
                  href="/will-it-run"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900 group-hover:text-stone-700 transition-colors"
                >
                  <span>Generate Loan Sheet</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* HOW IT WORKS */}
      {/* ---------------------------------------------------- */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 bg-stone-200/70 px-3 py-1 rounded-full font-mono">
              The 3-Step Recommendation Loop
            </span>
            <h2 className="text-3xl font-black text-stone-900 mt-3 tracking-tight">
              How LaptopMatch works
            </h2>
            <p className="text-stone-600 mt-2 text-sm sm:text-base">
              A transparent matching algorithm designed to prevent costly buyer remorse and mid-degree replacements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            
            {/* Step 1 */}
            <div className="bg-white p-7 rounded-2xl border border-stone-200/90 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center font-mono font-bold text-sm mb-5 shadow-2xs">
                  01
                </div>
                <h3 className="text-lg font-bold text-stone-950 mb-2">Input Course & Toolchains</h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Select your university course, required software packages (AutoCAD, Docker, Xcode, ANSYS), mobility preferences, and hard budget boundary.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-400 font-mono">
                1-minute progressive questionnaire
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-7 rounded-2xl border border-stone-200/90 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center font-mono font-bold text-sm mb-5 shadow-2xs">
                  02
                </div>
                <h3 className="text-lg font-bold text-stone-950 mb-2">Deterministic Scoring Engine</h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Our algorithm cross-checks thermal dissipation, RAM headroom, CPU single-thread speeds, and battery endurance to surface Best Match and Best Value.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-400 font-mono">
                Explainable scoring & honest trade-offs
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-7 rounded-2xl border border-stone-200/90 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center font-mono font-bold text-sm mb-5 shadow-2xs">
                  03
                </div>
                <h3 className="text-lg font-bold text-stone-950 mb-2">Academic Certification Audit</h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Inspect genuine manufacturer technical spec sheets (PSREF, Apple Docs), side-by-side matrices, and safe verified retailer links.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-400 font-mono">
                Zero sponsored rankings or paid reviews
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* PRODUCT BENEFITS / WHY STUDENTS TRUST US */}
      {/* ---------------------------------------------------- */}
      <section className="py-20 bg-white border-t border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full font-mono">
              The Academic Standard Charter
            </span>
            <h2 className="text-3xl font-black text-stone-900 mt-3 tracking-tight">
              Why students trust LaptopMatch
            </h2>
            <p className="text-stone-600 mt-2 text-sm sm:text-base">
              Standard retail affiliate portals prioritize whatever laptop offers the highest sales commission. We prioritize what keeps you coding, simulating, and graduating.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            <div className="p-6 rounded-2xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center mb-4">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Course-aware benchmarks</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                A mechanical engineering student needs dedicated RTX hardware acceleration; an English literature major needs a whisper-quiet chassis and 14-hour battery. We respect curriculum differences.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center mb-4">
                <IndianRupee className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Hard-budget ceilings</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                We never tell you to simply "spend more". We identify the maximum specification ceiling achievable within your declared financial boundary.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Fatal roadblock detection</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Avoid fatal software roadblocks: our engine flags macOS incompatibility for SolidWorks/Revit, and flags Windows for native iOS Xcode toolchains.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center mb-4">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Unfiltered trade-offs</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                No laptop is flawless. Every recommendation openly highlights soldered RAM, heavy power adapters, poor outdoor brightness, or short gaming battery life.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Clean matrix comparison</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Place up to three contenders in a focused, clutter-free side-by-side matrix that highlights hardware differences without drowning in technical jargon.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Verified OEM source data</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Specifications are checked directly against official OEM technical reference manuals (PSREF, Apple Tech Specs, Dell spec sheets) with direct audit links.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* QUESTIONNAIRE PREVIEW */}
      {/* ---------------------------------------------------- */}
      <QuestionnairePreview />

      {/* ---------------------------------------------------- */}
      {/* BROWSE BY DEGREE OR BUDGET */}
      {/* ---------------------------------------------------- */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 bg-stone-200/70 px-3 py-1 rounded-full font-mono">
                Curated Degree Guides
              </span>
              <h2 className="text-3xl font-black text-stone-900 mt-3 tracking-tight">
                Browse by degree syllabus or budget
              </h2>
              <p className="text-stone-600 mt-1 text-sm">
                In-depth guides crafted around specific degree toolchains and price points.
              </p>
            </div>
            <Link
              href="/quiz"
              className="mt-4 md:mt-0 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 hover:text-stone-600 transition-colors"
            >
              <span>Or take personalized quiz</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Guide 1 */}
            <Link
              href="/best-laptops-for-engineering-students"
              className="group p-6 bg-white rounded-2xl border border-stone-200/90 shadow-sm hover:shadow-md hover:border-stone-400 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  Engineering
                </span>
                <h3 className="text-lg font-bold text-stone-900 mt-3 group-hover:text-stone-700 transition-colors">
                  Best Laptops for Engineering Students
                </h3>
                <p className="text-xs text-stone-500 mt-2 leading-relaxed">
                  Heavy 3D modeling in SolidWorks, ANSYS simulation, MATLAB computation, and dedicated GPU vs integrated graphics breakdown.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-800">
                <span>Read engineering guide</span>
                <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Guide 2 */}
            <Link
              href="/best-laptops-for-coding"
              className="group p-6 bg-white rounded-2xl border border-stone-200/90 shadow-sm hover:shadow-md hover:border-stone-400 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Computer Science
                </span>
                <h3 className="text-lg font-bold text-stone-900 mt-3 group-hover:text-stone-700 transition-colors">
                  Best Laptops for Coding & Programming
                </h3>
                <p className="text-xs text-stone-500 mt-2 leading-relaxed">
                  Optimized for Docker containers, local VMs, compilation speed, keyboard travel, and native Unix/Linux terminal environments.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-800">
                <span>Read coding guide</span>
                <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Guide 3 */}
            <Link
              href="/best-laptops-under-50000"
              className="group p-6 bg-white rounded-2xl border border-stone-200/90 shadow-sm hover:shadow-md hover:border-stone-400 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  Entry Budget
                </span>
                <h3 className="text-lg font-bold text-stone-900 mt-3 group-hover:text-stone-700 transition-colors">
                  Best Laptops Under ₹50,000
                </h3>
                <p className="text-xs text-stone-500 mt-2 leading-relaxed">
                  How to avoid sluggish dual-core laptops: finding minimum 16GB RAM, fast NVMe storage, and solid battery life under ₹50k.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-800">
                <span>Read ₹50,000 guide</span>
                <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Guide 4 */}
            <Link
              href="/best-laptops-under-70000"
              className="group p-6 bg-white rounded-2xl border border-stone-200/90 shadow-sm hover:shadow-md hover:border-stone-400 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                  Sweet Spot
                </span>
                <h3 className="text-lg font-bold text-stone-900 mt-3 group-hover:text-stone-700 transition-colors">
                  Best Laptops Under ₹70,000
                </h3>
                <p className="text-xs text-stone-500 mt-2 leading-relaxed">
                  The ideal college sweet spot: balance of durable build quality, dedicated RTX graphics or OLED screens, and 16GB RAM.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-800">
                <span>Read ₹70,000 guide</span>
                <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Guide 5 */}
            <Link
              href="/best-laptops-under-100000"
              className="group p-6 bg-white rounded-2xl border border-stone-200/90 shadow-sm hover:shadow-md hover:border-stone-400 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                  Premium Tier
                </span>
                <h3 className="text-lg font-bold text-stone-900 mt-3 group-hover:text-stone-700 transition-colors">
                  Best Laptops Under ₹1,00,000
                </h3>
                <p className="text-xs text-stone-500 mt-2 leading-relaxed">
                  High-end ultrabooks, MacBook Air M2/M3 options, 120Hz Lumina OLEDs, and serious 4-year undergraduate longevity.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-800">
                <span>Read ₹1,00,000 guide</span>
                <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Guide 6 - Interactive Quiz Banner */}
            <div className="p-6 bg-stone-950 text-stone-50 rounded-2xl flex flex-col justify-between shadow-md border border-stone-800">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 font-mono">
                  Custom Match
                </span>
                <h3 className="text-lg font-bold text-white mt-3">
                  Have unique curriculum requirements?
                </h3>
                <p className="text-xs text-stone-300 mt-2 leading-relaxed">
                  Input your exact course, specific applications, and weight requirements into our multi-step engine for tailor-fit scoring.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href="/quiz"
                  className="w-full inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-sm"
                >
                  <span>Launch Degree Quiz</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* FINAL CTA WITH BRAND PROMISE */}
      {/* ---------------------------------------------------- */}
      <section className="py-20 bg-stone-950 text-white relative overflow-hidden border-t border-stone-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-stone-300 text-xs font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>The Academic Guarantee · Zero Pay-to-Rank</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-stone-100">
            Stop guessing across 40 browser tabs. Match your degree.
          </h2>
          <p className="text-stone-300 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            Get an objective, explainable shortlist of laptops backed by verified manufacturer specifications, course benchmarks, and realistic trade-offs.
          </p>
          <div className="pt-4">
            <Link
              href="/quiz"
              id="final-cta-find-laptop"
              className="inline-flex items-center gap-2.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-base px-8 py-4 rounded-xl shadow-lg transition-all active:scale-98"
            >
              <span>Match My Degree Hardware</span>
              <ArrowRight className="w-4 h-4 text-stone-950" />
            </Link>
          </div>
          <p className="text-xs text-stone-400 pt-2 font-mono">
            Free to use · No signup required · Independent academic scoring
          </p>
        </div>
      </section>

    </div>
  );
}

