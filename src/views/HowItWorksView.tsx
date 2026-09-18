import React from 'react';
import { Link } from '../router.tsx';
import { Compass, Scale, Cpu, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

export function HowItWorksView() {
  const scoringFactors = [
    { name: 'Budget Ceiling Fit', weight: '15%', desc: 'Ensures the laptop stays under your hard budget limit while maximizing hardware yield per rupee.' },
    { name: 'Course & Curriculum Fit', weight: '12%', desc: 'Matches specific degree demands (e.g. CUDA cores for Engineering vs UNIX terminal for CS).' },
    { name: 'Primary Workload Fit', weight: '12%', desc: 'Balances thermal cooling capacity, display aspect ratio, and CPU multi-threading for your daily tasks.' },
    { name: 'Required Software Compatibility', weight: '12%', desc: 'Prevents operating system traps (e.g. AutoCAD/SolidWorks on Mac, Xcode on Windows).' },
    { name: 'CPU Single/Multi-Core Performance', weight: '8%', desc: 'Evaluates processor architecture, sustained TDP, and efficiency cores.' },
    { name: 'GPU Suitability & VRAM', weight: '8%', desc: 'Assesses whether integrated graphics suffice or dedicated GDDR6 VRAM is mandatory.' },
    { name: 'Memory (RAM) & Upgradeability', weight: '6%', desc: 'Checks baseline capacity (minimum 16GB prioritized) and SO-DIMM expansion slots.' },
    { name: 'Battery Longevity', weight: '6%', desc: 'Real-world unplugged runtime for lecture halls lacking AC power outlets.' },
    { name: 'Portability & Chassis Weight', weight: '6%', desc: 'Weights under 1.4kg rewarded for students walking across sprawling campuses.' },
    { name: 'Display Color Gamut & Refresh', weight: '5%', desc: 'sRGB / DCI-P3 color accuracy, nits brightness, and 16:10 vertical productivity ratios.' },
    { name: 'Storage & Expandability', weight: '4%', desc: 'PCIe NVMe read/write speeds and secondary M.2 slots for 4-year degree longevity.' },
    { name: 'Hardware Value-for-Money', weight: '5%', desc: 'Component ratio compared to historical segment pricing.' },
    { name: 'Brand Preference', weight: '5%', desc: 'Personal preference match for brands with established campus service centers.' }
  ];

  return (
    <div className="py-12 sm:py-18 bg-stone-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 bg-stone-200/70 px-3 py-1 rounded-full">
            Transparent Methodology
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-3 tracking-tight">
            How LaptopMatch Evaluates Hardware
          </h1>
          <p className="text-stone-600 mt-2 text-sm sm:text-base">
            No black-box AI chatbots. No sponsored manufacturer bias. A deterministic 16-dimension scoring engine built for university students.
          </p>
        </div>

        {/* Core Principles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <div className="p-5 bg-white rounded-2xl border border-stone-200 shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-stone-900 text-stone-50 flex items-center justify-center mb-3">
              <Scale className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-stone-900 text-sm mb-1">Deterministic Scoring</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Every point is mathematically explainable. The exact same answers will always produce identical recommendations.
            </p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-stone-200 shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-stone-900 text-stone-50 flex items-center justify-center mb-3">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-stone-900 text-sm mb-1">Zero Pay-to-Win</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              No laptop OEM can buy placement on our recommendation list. Recommendations are determined solely by curriculum fit.
            </p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-stone-200 shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-stone-900 text-stone-50 flex items-center justify-center mb-3">
              <Cpu className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-stone-900 text-sm mb-1">Trade-off Honesty</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              We highlight soldered RAM, short gaming battery life, and display brightness limits before you spend your money.
            </p>
          </div>
        </div>

        {/* Scoring Weights Breakdown */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm mb-12">
          <div className="border-b border-stone-100 pb-4 mb-6">
            <h2 className="text-xl font-bold text-stone-900">Scoring Weight Dimensions</h2>
            <p className="text-xs text-stone-500 mt-1">
              How our standalone engine weights each hardware and degree priority.
            </p>
          </div>

          <div className="space-y-4">
            {scoringFactors.map((f, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-stone-50 border border-stone-100">
                <div className="space-y-0.5">
                  <span className="font-bold text-sm text-stone-900">{f.name}</span>
                  <p className="text-xs text-stone-500 leading-relaxed">{f.desc}</p>
                </div>
                <div className="sm:text-right shrink-0">
                  <span className="inline-block px-2.5 py-1 rounded-md bg-stone-200/80 font-bold text-xs text-stone-800">
                    {f.weight}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="p-8 bg-stone-900 text-white rounded-2xl text-center space-y-4 shadow-md">
          <h2 className="text-2xl font-bold">Ready to find your match?</h2>
          <p className="text-xs sm:text-sm text-stone-300 max-w-md mx-auto">
            Take our 2-minute questionnaire and discover the ideal laptop for your university course.
          </p>
          <div className="pt-2">
            <Link
              href="/quiz"
              className="inline-flex items-center gap-2 bg-white hover:bg-stone-100 text-stone-950 font-semibold px-6 py-3 rounded-xl text-xs transition-all shadow-sm"
            >
              <span>Launch Laptop Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
