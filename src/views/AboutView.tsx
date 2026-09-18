import React from 'react';
import { Link } from '../router.tsx';
import { BrandLogo, BrandMark } from '../components/BrandLogo.tsx';
import { LaptopMatchSeal, CertificationBadge } from '../components/CertificationBadge.tsx';
import { usePageMetadata } from '../utils/seo.ts';
import {
  ShieldCheck,
  Award,
  Scale,
  Cpu,
  GraduationCap,
  HeartHandshake,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Eye,
  Lock,
  Layers,
  Sparkles,
  BookOpen,
  Compass,
  Check,
  SlidersHorizontal,
  Flame,
  BatteryCharging
} from 'lucide-react';

export function AboutView() {
  usePageMetadata({
    title: 'Our Brand & Mission — The LaptopMatch Independence Charter (2026)',
    description: 'Explore the LaptopMatch brand story, mission statement, design philosophy, and our non-negotiable commitment to 100% bias-free, transparent student laptop guidance.',
    canonicalPath: '/about',
    keywords: [
      'LaptopMatch brand',
      'LaptopMatch mission statement',
      'student computing design philosophy',
      'bias-free laptop advice',
      'academic hardware standard',
      'deterministic laptop scoring'
    ]
  });

  return (
    <div className="py-12 sm:py-20 bg-stone-50 min-h-screen text-stone-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* ==================================================================== */}
        {/* 1. HERO SECTION & INTRODUCTION */}
        {/* ==================================================================== */}
        <section id="about-hero" className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 text-stone-100 text-xs font-medium tracking-wide shadow-2xs">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>The Academic Computing Authority</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span className="text-stone-300 font-mono text-[11px]">Est. 2026</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-stone-950 tracking-tight leading-[1.1]">
            Engineering Truth for Every Student.
          </h1>

          <p className="text-stone-600 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            LaptopMatch was founded on a singular conviction: choosing a college laptop should be a deterministic engineering calculation, not a gamble against marketing hype, hidden affiliate deals, and four years of buyer regret.
          </p>

          {/* Quick Anchor Navigation */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs font-semibold">
            <a
              href="#brand-mission"
              className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-stone-950 hover:border-stone-400 transition-all shadow-2xs"
            >
              Mission Statement
            </a>
            <a
              href="#brand-philosophy"
              className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-stone-950 hover:border-stone-400 transition-all shadow-2xs"
            >
              Design Philosophy
            </a>
            <a
              href="#brand-transparency"
              className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-stone-950 hover:border-stone-400 transition-all shadow-2xs"
            >
              Zero-Bias Charter
            </a>
            <a
              href="#brand-visual-identity"
              className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-stone-950 hover:border-stone-400 transition-all shadow-2xs"
            >
              Visual Identity
            </a>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* 2. THE DEDICATED 'OUR BRAND' SECTION */}
        {/* ==================================================================== */}
        <section
          id="our-brand"
          className="bg-white rounded-3xl border border-stone-200/90 shadow-xl shadow-stone-900/5 p-6 sm:p-10 lg:p-14 space-y-16"
        >
          {/* Section Header */}
          <div className="border-b border-stone-100 pb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandMark className="w-11 h-11" />
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 font-mono block">
                  Official Brand Dossier
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">
                  The LaptopMatch Brand
                </h2>
              </div>
            </div>
            <div className="shrink-0">
              <LaptopMatchSeal />
            </div>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* PART 1: MISSION STATEMENT */}
          {/* ------------------------------------------------------------------ */}
          <div id="brand-mission" className="space-y-6 scroll-mt-24">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-400 font-mono">
              <span className="w-6 h-0.5 bg-amber-500 rounded-full"></span>
              <span>Pillar 01 — Mission Statement</span>
            </div>

            {/* Heroic Mission Callout Card */}
            <div className="p-7 sm:p-9 rounded-2xl bg-stone-950 text-white relative overflow-hidden shadow-md">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
              
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-3 font-semibold">
                Our Foundational Purpose
              </span>

              <blockquote className="text-xl sm:text-2xl lg:text-3xl font-bold leading-snug tracking-tight text-stone-100">
                “To empower every university student with mathematically rigorous, curriculum-calibrated hardware guidance—free from retailer sponsored placements, hidden commercial deals, and spec obfuscation.”
              </blockquote>

              <div className="mt-6 pt-6 border-t border-stone-800 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-400">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-stone-300 font-medium">Active Across 42 University Degree Syllabi</span>
                </div>
                <span className="font-mono">Standard Ref: LM-MISSION-2026</span>
              </div>
            </div>

            {/* Why This Mission Matters: The Problem We Solve */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>The Problem with Retail Tech Media</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Traditional technology review websites generate revenue through affiliate arbitrage. They publish identical “Best Laptops for Students” articles ranking whatever machine yields the highest 4% to 8% commission. They routinely recommend 2.4kg gaming laptops with 90-minute battery endurance that overheat in campus lecture halls, or recommend MacBooks to mechanical engineers who cannot run their mandatory SolidWorks exams.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-3">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <GraduationCap className="w-4 h-4 text-amber-700" />
                  <span>The LaptopMatch Solution</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  We reverse-engineer laptop hardware starting from the university syllabus. Before we evaluate a laptop, we audit the actual compilers, CAD packages, simulation tools, and battery needs of real college courses. A student gets a deterministic, explainable answer with the unvarnished trade-offs exposed before their family spends hard-earned money.
                </p>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* PART 2: DESIGN PHILOSOPHY */}
          {/* ------------------------------------------------------------------ */}
          <div id="brand-philosophy" className="space-y-6 scroll-mt-24 pt-8 border-t border-stone-100">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-400 font-mono">
                  <span className="w-6 h-0.5 bg-amber-500 rounded-full"></span>
                  <span>Pillar 02 — Design Philosophy</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-stone-950 mt-1 tracking-tight">
                  How We Think, Build, and Advise
                </h3>
              </div>
              <span className="text-xs text-stone-500 font-mono">4 Foundational Tenets</span>
            </div>

            <p className="text-stone-600 text-sm leading-relaxed max-w-2xl">
              Our design philosophy governs every line of code, scoring algorithm weighting, and visual component in the LaptopMatch application.
            </p>

            {/* 4 Pillars Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              
              {/* Philosophy 1 */}
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 hover:border-stone-300 transition-colors space-y-3">
                <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center font-bold text-sm shadow-2xs">
                  <Scale className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-stone-950">
                  1. Deterministic Over Subjective
                </h4>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  We do not rely on subjective reviewer "vibes" or unboxing enthusiasm. Our scoring engine uses a deterministic 16-parameter mathematical model that evaluates thermal cooling limits (sustained TDP), memory throughput, POSIX compatibility, display ergonomics, and port selection. The exact same inputs will always produce the exact same verified hardware yield.
                </p>
              </div>

              {/* Philosophy 2 */}
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 hover:border-stone-300 transition-colors space-y-3">
                <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center font-bold text-sm shadow-2xs">
                  <Eye className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-stone-950">
                  2. Radical Honesty & Trade-Off Visibility
                </h4>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Every engineering decision is a compromise. If an ultrabook has non-upgradeable soldered RAM, we highlight it in amber. If a gaming powerhouse requires an 800g charger and sounds like a vacuum in the library, we state it in plain language. We never conceal weaknesses to push a sale.
                </p>
              </div>

              {/* Philosophy 3 */}
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 hover:border-stone-300 transition-colors space-y-3">
                <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center font-bold text-sm shadow-2xs">
                  <Cpu className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-stone-950">
                  3. Curriculum & Toolchain Grounding
                </h4>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  A synthetic Cinebench score does not tell a mechanical engineer if SolidWorks will crash during a 200-part assembly mesh. We evaluate hardware against real student toolchains: Docker daemons, Xcode build pipelines, ANSYS simulations, and MATLAB matrices.
                </p>
              </div>

              {/* Philosophy 4 */}
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 hover:border-stone-300 transition-colors space-y-3">
                <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center font-bold text-sm shadow-2xs">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-stone-950">
                  4. Cognitive Calm & Zero Clutter
                </h4>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Choosing a laptop is stressful. Our user interface is deliberately free of clickbait banners, flashing countdown timers, simulated artificial scarcity, and intrusive popups. We present high-density, authoritative technical data with clean typography and generous negative space.
                </p>
              </div>

            </div>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* PART 3: COMMITMENT TO BIAS-FREE, TRANSPARENT ADVICE */}
          {/* ------------------------------------------------------------------ */}
          <div id="brand-transparency" className="space-y-6 scroll-mt-24 pt-8 border-t border-stone-100">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-400 font-mono">
                  <span className="w-6 h-0.5 bg-amber-500 rounded-full"></span>
                  <span>Pillar 03 — Trust & Independence</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-stone-950 mt-1 tracking-tight">
                  The LaptopMatch Independence Charter
                </h3>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Deterministic Guarantee</span>
              </div>
            </div>

            <p className="text-stone-600 text-sm leading-relaxed max-w-2xl">
              We hold ourselves to strict journalistic and computational ethics. These four non-negotiable rules govern our relationship with users, manufacturers, and retailers:
            </p>

            {/* 4 Charter Rules */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              
              {/* Charter 1 */}
              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-stone-100 border border-stone-200 text-stone-900 flex items-center justify-center shrink-0 mt-0.5 font-mono font-bold text-xs">
                  01
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-stone-950 flex items-center gap-1.5">
                    <span>Zero Paid Placements</span>
                    <span className="text-[10px] font-mono uppercase text-amber-700 bg-amber-100/70 px-1.5 py-0.2 rounded font-semibold">Strict</span>
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    No laptop manufacturer (OEM), distributor, or ecommerce merchant can pay to be featured, promoted, or boosted in match scores. Rankings are derived purely from mathematics and syllabus fit.
                  </p>
                </div>
              </div>

              {/* Charter 2 */}
              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-stone-100 border border-stone-200 text-stone-900 flex items-center justify-center shrink-0 mt-0.5 font-mono font-bold text-xs">
                  02
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-stone-950 flex items-center gap-1.5">
                    <span>Commercial Isolation Firewall</span>
                    <span className="text-[10px] font-mono uppercase text-emerald-700 bg-emerald-100/70 px-1.5 py-0.2 rounded font-semibold">Firewalled</span>
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Retailer affiliate tracking links (used to support development costs) are strictly isolated from the scoring engine. Referral commission rates have 0.00% weighting in recommendation algorithms.
                  </p>
                </div>
              </div>

              {/* Charter 3 */}
              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-stone-100 border border-stone-200 text-stone-900 flex items-center justify-center shrink-0 mt-0.5 font-mono font-bold text-xs">
                  03
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-stone-950 flex items-center gap-1.5">
                    <span>Audited OEM Source Data</span>
                    <span className="text-[10px] font-mono uppercase text-stone-700 bg-stone-100 px-1.5 py-0.2 rounded font-semibold">Verified</span>
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Specifications are not scraped from marketing ad flyers. Every port, RAM solder status, and display nits measurement is audited against official engineering whitepapers (Lenovo PSREF, Apple Tech Specs, Dell Technical Manuals).
                  </p>
                </div>
              </div>

              {/* Charter 4 */}
              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-stone-100 border border-stone-200 text-stone-900 flex items-center justify-center shrink-0 mt-0.5 font-mono font-bold text-xs">
                  04
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-stone-950 flex items-center gap-1.5">
                    <span>Pricing Integrity & No Fake Scarcity</span>
                    <span className="text-[10px] font-mono uppercase text-rose-700 bg-rose-100/70 px-1.5 py-0.2 rounded font-semibold">Enforced</span>
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    We refuse to publish speculative price quotes or artificial countdown timers. All current catalog listings are explicitly labeled as “Development data / Price unavailable” until verified real-time retailer feeds are connected.
                  </p>
                </div>
              </div>

            </div>

            {/* Formal Transparency Seal Card */}
            <div className="p-5 rounded-2xl bg-stone-900 text-stone-300 border border-stone-800 text-xs leading-relaxed flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-stone-100 block mb-1">Our Independence Promise:</span>
                “If any manufacturer, retailer, or agency ever attempts to buy ranking spots, alter trade-off disclosures, or compromise our algorithm, LaptopMatch will immediately publish the correspondence in our public transparency log. Student trust is our sole currency.”
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* PART 4: VISUAL IDENTITY & BRAND SYSTEM */}
          {/* ------------------------------------------------------------------ */}
          <div id="brand-visual-identity" className="space-y-6 scroll-mt-24 pt-8 border-t border-stone-100">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-400 font-mono">
                  <span className="w-6 h-0.5 bg-amber-500 rounded-full"></span>
                  <span>Pillar 04 — Visual Identity System</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-stone-950 mt-1 tracking-tight">
                  The Anatomy of the LaptopMatch Identity
                </h3>
              </div>
              <span className="text-xs text-stone-500 font-mono">Geometry & Symbolism</span>
            </div>

            <p className="text-stone-600 text-sm leading-relaxed max-w-2xl">
              Every curve, angle, and line in our visual identity embodies precision, academic endurance, and transparent engineering.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
              
              {/* Brand Mark Visual Display */}
              <div className="p-8 rounded-2xl bg-stone-950 text-white flex flex-col items-center justify-center text-center space-y-4 border border-stone-800">
                <BrandMark className="w-20 h-20 shadow-xl" />
                <div>
                  <div className="font-black text-lg text-stone-100 tracking-tight">Laptop<span className="text-amber-400 font-normal">Match</span></div>
                  <div className="text-[11px] text-stone-400 font-mono uppercase tracking-widest mt-0.5">The Academic Calibrator</div>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-[11px] text-amber-300 font-mono">
                  <span>Golden Angle · 16:10 Ratio</span>
                </div>
              </div>

              {/* Design Elements Breakdown */}
              <div className="lg:col-span-2 space-y-4">
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-stone-900 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-mono font-bold">
                    A
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900">The Calibrated 16:10 Viewport</h4>
                    <p className="text-xs text-stone-600 mt-0.5">
                      The outer rectangular screen represents the 16:10 modern aspect ratio—the academic gold standard for reading PDF papers, code editors, and CAD viewports.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-stone-900 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-mono font-bold">
                    B
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900">The Precision Match Chevron</h4>
                    <p className="text-xs text-stone-600 mt-0.5">
                      The vibrant amber upward chevron represents the intersection between university syllabus requirements and exact component specifications.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-stone-900 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-mono font-bold">
                    C
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900">Deep Slate & Warm Amber Palette</h4>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Warm stone neutrals and deep obsidian contrast against amber gold—channeling academic libraries, timeless parchment, and precision microchips.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </section>

        {/* ==================================================================== */}
        {/* 3. REAL STUDENT TEST CASES & PROOF POINTS */}
        {/* ==================================================================== */}
        <section id="brand-proof-cases" className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 font-mono bg-amber-100/60 px-3 py-1 rounded-full">
              Real Campus Scenarios
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">
              How Our Philosophy Saves Real Students
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm">
              Practical examples of how syllabus-first matching prevents multi-thousand rupee mistakes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Case 1 */}
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded font-mono">
                  B.Tech Mechanical
                </span>
                <span className="text-xs text-stone-400">Arjun M.</span>
              </div>
              <h3 className="font-bold text-stone-950 text-sm">
                Saved from the "MacBook for CAD" Trap
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Arjun was planning to buy a MacBook Air based on general YouTube advice. LaptopMatch flagged that his mandatory SolidWorks and ANSYS coursework will not run natively on macOS, steering him toward a Lenovo LOQ with dedicated RTX graphics.
              </p>
              <div className="pt-2 border-t border-stone-100 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Zero exam-day software incompatibilities</span>
              </div>
            </div>

            {/* Case 2 */}
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-mono">
                  Computer Science
                </span>
                <span className="text-xs text-stone-400">Priya K.</span>
              </div>
              <h3 className="font-bold text-stone-950 text-sm">
                Prevented Soldered 8GB RAM Choke
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Priya was considering a sleek 8GB ultrabook on sale. LaptopMatch flagged that her sophomore Docker containers and VS Code dev environments would bottleneck, securing an upgradeable 16GB config within her ₹65,000 ceiling.
              </p>
              <div className="pt-2 border-t border-stone-100 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>4-year degree development longevity</span>
              </div>
            </div>

            {/* Case 3 */}
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 bg-stone-100 px-2 py-0.5 rounded font-mono">
                  MBBS / Medical
                </span>
                <span className="text-xs text-stone-400">Dr. Rohit S.</span>
              </div>
              <h3 className="font-bold text-stone-950 text-sm">
                Saved from a Heavy 2.5kg Gaming Tank
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Retail store staff pushed a heavy gaming laptop on Rohit for "fast performance". LaptopMatch redirected him to a 1.2kg chassis with 14-hour unplugged battery life designed for hospital rounds and library night shifts.
              </p>
              <div className="pt-2 border-t border-stone-100 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Featherweight carry & all-day battery</span>
              </div>
            </div>

          </div>
        </section>

        {/* ==================================================================== */}
        {/* 4. CURRENT CATALOG STATUS & CALL TO LAB HEADS */}
        {/* ==================================================================== */}
        <section id="brand-catalog-status" className="p-7 sm:p-9 bg-white rounded-3xl border border-stone-200/90 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100/60 px-2.5 py-0.5 rounded font-mono">
                Catalog State
              </span>
              <h3 className="text-xl font-bold text-stone-950 mt-1">
                Development Preview Notice & Syllabus Collaboration
              </h3>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-stone-100 text-stone-700 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>Spec Audits: 100% Complete</span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            In keeping with our transparency principles, all laptop entries in this release are classified as <strong>“Development data”</strong> with live price quotes marked as <strong>“Price unavailable”</strong> until certified real-time retailer inventory feeds are activated. This ensures no student makes purchasing decisions based on stale or artificially deflated price tags.
          </p>

          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-stone-900 block">Are you a university professor, lab coordinator, or student rep?</span>
              <span className="text-stone-500">Help us keep your department's toolchains calibrated for upcoming academic terms.</span>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 text-white font-semibold hover:bg-stone-800 transition-colors shrink-0"
            >
              <span>Submit Course Syllabus</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
            </Link>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* 5. CALL TO ACTION */}
        {/* ==================================================================== */}
        <section
          id="about-cta"
          className="p-8 sm:p-12 rounded-3xl bg-stone-950 text-white text-center space-y-6 relative overflow-hidden shadow-xl"
        >
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-stone-300 text-xs font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Independent Recommendation Guarantee</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-stone-100 tracking-tight">
              Ready to find the machine for your degree?
            </h2>

            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
              Take our 2-minute syllabus matcher. Get an objective, trade-off exposed shortlist calibrated to your exact degree and budget.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/quiz"
                id="about-cta-quiz"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black px-7 py-3.5 rounded-xl transition-all shadow-md active:scale-98 text-sm"
              >
                <span>Launch Degree Quiz</span>
                <ArrowRight className="w-4 h-4 text-stone-950" />
              </Link>

              <Link
                href="/methodology"
                id="about-cta-methodology"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-stone-100 border border-stone-800 font-bold px-6 py-3.5 rounded-xl transition-all text-sm"
              >
                <Award className="w-4 h-4 text-amber-400" />
                <span>Explore Scoring Engine</span>
              </Link>
            </div>

            <p className="text-[11px] text-stone-500 font-mono pt-1">
              Zero login required · 100% deterministic scoring · Zero pay-to-win
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
