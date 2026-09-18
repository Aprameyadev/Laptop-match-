import React from 'react';
import { ShieldCheck, Cpu, Scale, Award, Flame, CheckCircle2 } from 'lucide-react';

export function TrustStrip() {
  const items = [
    {
      icon: Award,
      badge: 'Curriculum-Tested',
      title: 'University Syllabus Benchmarks',
      desc: 'Tested against actual college toolchains—from SolidWorks CAD assemblies to Docker containers.'
    },
    {
      icon: ShieldCheck,
      badge: 'Zero Commercial Bias',
      title: 'Zero Paid Placements',
      desc: '100% deterministic mathematical scoring. No manufacturer can buy a ranking or badge.'
    },
    {
      icon: Cpu,
      badge: 'Degree Longevity',
      title: '4-Year Academic Durability',
      desc: 'We verify sustained thermals, battery cycles, and RAM expansion for senior-year coursework.'
    },
    {
      icon: Scale,
      badge: 'Unfiltered Truth',
      title: 'Explicit Trade-Off Disclosures',
      desc: 'We flag soldered memory, heavy power bricks, noisy cooling fans, and non-native OS limitations.'
    }
  ];

  return (
    <div className="border-y border-stone-200/90 bg-stone-100/60 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 font-mono block">
                    {item.badge}
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-stone-950 leading-snug mt-0.5">{item.title}</h4>
                  <p className="text-xs text-stone-600 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

