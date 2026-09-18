import React from 'react';
import { ShieldCheck, Award, CheckCircle2, Cpu, Flame, BatteryCharging, AlertCircle } from 'lucide-react';

export type CertificationType =
  | 'academic-cad'
  | 'unix-docker'
  | 'thermal-verified'
  | 'all-day-battery'
  | 'upgradeable-ram'
  | 'retina-display'
  | 'budget-value';

interface CertificationBadgeProps {
  type: CertificationType;
  size?: 'sm' | 'md' | 'lg';
  showDetail?: boolean;
  className?: string;
}

const CERT_CONFIGS: Record<
  CertificationType,
  {
    code: string;
    title: string;
    label: string;
    summary: string;
    icon: typeof ShieldCheck;
    theme: string;
    pillBg: string;
    borderColor: string;
  }
> = {
  'academic-cad': {
    code: 'LM-CERT-01',
    title: 'CAD & FEA Viewport Certified',
    label: 'Engineering Lab Standard',
    summary: 'Tested for continuous SolidWorks, ANSYS, and AutoCAD hardware OpenGL acceleration with dedicated GPU VRAM.',
    icon: ShieldCheck,
    theme: 'text-amber-800',
    pillBg: 'bg-amber-50 text-amber-900',
    borderColor: 'border-amber-200'
  },
  'unix-docker': {
    code: 'LM-CERT-02',
    title: 'Container & POSIX Standard',
    label: 'CS & Docker Ready',
    summary: 'Meets 16GB+ memory threshold and high multi-core performance for local microservices and native terminal compilation.',
    icon: Award,
    theme: 'text-emerald-800',
    pillBg: 'bg-emerald-50 text-emerald-900',
    borderColor: 'border-emerald-200'
  },
  'thermal-verified': {
    code: 'LM-CERT-03',
    title: 'Sustained Thermal Headroom',
    label: 'Zero Throttling Under Load',
    summary: 'Dual-fan or advanced vapor chamber thermal design maintains base clock frequencies during 45-minute simulation runs.',
    icon: Flame,
    theme: 'text-rose-800',
    pillBg: 'bg-rose-50 text-rose-900',
    borderColor: 'border-rose-200'
  },
  'all-day-battery': {
    code: 'LM-CERT-04',
    title: 'Lecture Endurance Standard',
    label: '10+ Hours Real Battery',
    summary: 'Achieves genuine 10+ hours real-world endurance away from wall outlets, surviving full campus lecture schedules.',
    icon: BatteryCharging,
    theme: 'text-blue-800',
    pillBg: 'bg-blue-50 text-blue-900',
    borderColor: 'border-blue-200'
  },
  'upgradeable-ram': {
    code: 'LM-CERT-05',
    title: '4-Year Degree Longevity',
    label: 'Upgradeable SO-DIMM RAM',
    summary: 'Features open memory slots so students can expand capacity in junior/senior years as curriculum demands increase.',
    icon: Cpu,
    theme: 'text-stone-800',
    pillBg: 'bg-stone-100 text-stone-900',
    borderColor: 'border-stone-300'
  },
  'retina-display': {
    code: 'LM-CERT-06',
    title: 'Eye-Safe Color Accuracy',
    label: '100% sRGB / 300+ Nits',
    summary: 'Flicker-free panel with anti-glare coating and accurate color reproduction for design, coding, and reading.',
    icon: CheckCircle2,
    theme: 'text-indigo-800',
    pillBg: 'bg-indigo-50 text-indigo-900',
    borderColor: 'border-indigo-200'
  },
  'budget-value': {
    code: 'LM-CERT-07',
    title: 'Maximum Academic Efficiency',
    label: 'Verified Value Leader',
    summary: 'Maximum CPU performance and durability score per rupee with zero predatory obsolete components.',
    icon: ShieldCheck,
    theme: 'text-teal-800',
    pillBg: 'bg-teal-50 text-teal-900',
    borderColor: 'border-teal-200'
  }
};

export function CertificationBadge({
  type,
  size = 'sm',
  showDetail = false,
  className = ''
}: CertificationBadgeProps) {
  const cert = CERT_CONFIGS[type] || CERT_CONFIGS['academic-cad'];
  const Icon = cert.icon;

  if (showDetail) {
    return (
      <div
        className={`p-3.5 rounded-xl border ${cert.borderColor} ${cert.pillBg} space-y-1.5 transition-all ${className}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-xs">
            <Icon className="w-4 h-4 shrink-0" />
            <span>{cert.title}</span>
          </div>
          <span className="text-[10px] font-mono font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/70 border border-stone-200/50">
            {cert.code}
          </span>
        </div>
        <p className="text-[11px] leading-relaxed opacity-90">{cert.summary}</p>
      </div>
    );
  }

  if (size === 'md') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold ${cert.borderColor} ${cert.pillBg} ${className}`}
        title={`${cert.title} (${cert.code}): ${cert.summary}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{cert.label}</span>
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${cert.borderColor} ${cert.pillBg} ${className}`}
      title={`${cert.title}: ${cert.summary}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{cert.label}</span>
    </span>
  );
}

export function LaptopMatchSeal({ className = '' }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-900 text-stone-100 border border-stone-800 shadow-sm ${className}`}
    >
      <div className="w-5 h-5 rounded-full bg-amber-500/20 border border-amber-500 flex items-center justify-center text-amber-400 font-bold text-[10px]">
        ✓
      </div>
      <div className="flex flex-col text-left">
        <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400 leading-tight">
          LaptopMatch Lab
        </span>
        <span className="text-[11px] font-semibold text-stone-200 leading-tight">
          Academic Standard Verified
        </span>
      </div>
    </div>
  );
}
