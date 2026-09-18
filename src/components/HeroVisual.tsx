import React from 'react';
import { LaptopMatchSeal, CertificationBadge } from './CertificationBadge.tsx';
import {
  Laptop as LaptopIcon,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  SlidersHorizontal,
  Award,
  ShieldCheck,
  Cpu,
  Flame,
  BatteryCharging,
  Zap
} from 'lucide-react';

export function HeroVisual() {
  return (
    <div className="relative rounded-3xl bg-white border border-stone-200/90 shadow-2xl shadow-stone-900/5 p-6 sm:p-7 max-w-lg mx-auto w-full transition-all">
      
      {/* Visual Header with Seal & Verification Status */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-100">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-200 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            96% Academic Match · Top Choice
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-wider uppercase text-stone-500 bg-stone-100 px-2 py-1 rounded-md">
          <ShieldCheck className="w-3 h-3 text-amber-600" />
          <span>Lab Dossier #LM-892</span>
        </div>
      </div>

      {/* Simulated Student Degree Profile */}
      <div className="mt-4 p-3.5 bg-stone-50 rounded-2xl border border-stone-200/70">
        <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono">
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600" />
            <span>Calibrated Degree Input</span>
          </div>
          <span className="text-[10px] text-amber-800 font-bold bg-amber-100/60 px-1.5 py-0.2 rounded">
            Term 2026
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <span className="text-stone-400 block text-[10px] font-medium">Branch</span>
            <span className="font-bold text-stone-900">Computer Science</span>
          </div>
          <div>
            <span className="text-stone-400 block text-[10px] font-medium">Core Stack</span>
            <span className="font-bold text-stone-900">Docker + Web IDE</span>
          </div>
          <div>
            <span className="text-stone-400 block text-[10px] font-medium">Target Budget</span>
            <span className="font-bold text-stone-900">₹90,000 max</span>
          </div>
        </div>
      </div>

      {/* Recommended Laptop Header */}
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider font-mono">
              Academic Standard Certified
            </span>
          </div>
          <h3 className="text-lg font-black text-stone-950 leading-tight">Apple MacBook Air 13-inch (M2)</h3>
          <p className="text-xs text-stone-500 mt-0.5">Apple M2 Silicon · 16GB Unified RAM · 512GB NVMe · 1.24kg</p>
        </div>
        <div className="text-right shrink-0">
          <span className="text-xs font-bold text-stone-800 bg-stone-100 px-2.5 py-1 rounded-lg border border-stone-200 block shadow-2xs">
            Price unavailable
          </span>
          <span className="text-[10px] text-stone-400 block mt-1 font-mono">Verified Spec Audit</span>
        </div>
      </div>

      {/* Lab Certification Badges Strip */}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        <CertificationBadge type="unix-docker" size="sm" />
        <CertificationBadge type="all-day-battery" size="sm" />
        <CertificationBadge type="retina-display" size="sm" />
      </div>

      {/* Academic Benchmarks Breakdown */}
      <div className="mt-4 p-3.5 bg-stone-50/90 rounded-2xl border border-stone-200/70 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-stone-900">
          <span className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-600" />
            <span>Curriculum Hardware Fit:</span>
          </span>
          <span className="text-emerald-700 font-mono">Grade A+ (Optimal)</span>
        </div>
        <p className="text-xs text-stone-600 leading-relaxed">
          Native UNIX POSIX terminal environment eliminates virtualization friction for Docker and Node microservices. Zero-fan fanless acoustic profile operates at a library-safe &lt;26 dBA, while real battery exceeds 13 hours away from classroom outlets.
        </p>
      </div>

      {/* Radical Trade-Offs & Durability Disclosure */}
      <div className="mt-4 pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100">
          <span className="font-bold text-emerald-900 flex items-center gap-1 mb-1 text-[11px]">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            Academic Strengths
          </span>
          <ul className="text-stone-700 space-y-0.5 text-[11px]">
            <li>• Zero fan noise in quiet reading rooms</li>
            <li>• 1.24kg lightweight daily bag carry</li>
          </ul>
        </div>

        <div className="p-2.5 rounded-xl bg-amber-50/50 border border-amber-200">
          <span className="font-bold text-amber-950 flex items-center gap-1 mb-1 text-[11px]">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            Known Degree Trade-offs
          </span>
          <ul className="text-stone-700 space-y-0.5 text-[11px]">
            <li>• Memory soldered (16GB minimum mandated)</li>
            <li>• Incompatible with native SolidWorks/CAD</li>
          </ul>
        </div>
      </div>

      {/* Verification footer tag */}
      <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400 font-mono">
        <span>PSREF & Apple Tech Doc Audited</span>
        <span className="text-stone-900 font-bold">100% Deterministic Score</span>
      </div>

    </div>
  );
}

