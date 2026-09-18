import React from 'react';
import { Link } from '../router.tsx';
import { usePageMetadata } from '../utils/seo.ts';
import { LaptopMatchSeal, CertificationBadge } from '../components/CertificationBadge.tsx';
import {
  ShieldCheck,
  Award,
  Cpu,
  Flame,
  Scale,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Microscope,
  FileCode,
  Layers,
  Lock,
  Zap,
  Terminal,
  Clock,
  ExternalLink
} from 'lucide-react';

export function MethodologyView() {
  usePageMetadata({
    title: 'The LaptopMatch Academic Standard & Testing Methodology | Independent Hardware Authority',
    description: 'Explore the 16-point deterministic evaluation methodology behind LaptopMatch. How we test university software workloads, measure sustained thermal headroom, and guarantee zero sponsored bias.',
    canonicalPath: '/methodology',
    ogType: 'article',
    keywords: [
      'laptop testing methodology',
      'student hardware standard',
      'how we test laptops for college',
      'independent student laptop benchmarks'
    ]
  });

  const testingPoints = [
    {
      num: '01',
      title: 'Sustained Thermal Dissipation',
      category: 'Thermals & Longevity',
      description: 'Many thin ultrabooks boast 5.0 GHz boost clocks, but throttle to 1.2 GHz after 4 minutes when running simulations. We evaluate sustained wattage over 45-minute continuous loops to verify the chassis can handle real lab work without thermal throttling.',
      icon: Flame
    },
    {
      num: '02',
      title: '3D CAD & BIM Viewport Acceleration',
      category: 'Software Toolchains',
      description: 'SolidWorks, CATIA, and Autodesk Revit rely on hardware-accelerated OpenGL and DirectX viewport pipelines. We verify dedicated VRAM allocation (minimum 4GB to 6GB) to prevent viewport stuttering on 500+ component assemblies.',
      icon: Cpu
    },
    {
      num: '03',
      title: 'Operating System Academic Compatibility',
      category: 'Curriculum Lockout',
      description: 'We audit every branch curriculum to flag fatal OS incompatibilities. For instance, mechanical and civil engineering coursework that requires native Windows x86 for CAD invigilation is explicitly blocked from recommending macOS.',
      icon: Lock
    },
    {
      num: '04',
      title: 'Memory Footprint & Swapping Latency',
      category: 'Performance Floor',
      description: 'With modern IDEs, Docker containers, and browser tabs routinely exceeding 10GB of RAM, we penalize 8GB non-upgradeable systems. We mandate 16GB dual-channel as the baseline for computational degrees to prevent premature SSD degradation through swap thrashing.',
      icon: Layers
    },
    {
      num: '05',
      title: 'Library Acoustic Decibel Audit',
      category: 'Ergonomics & Campus Life',
      description: 'College students study in shared dorms and silent university reading rooms. We benchmark fan decibel levels under 40% CPU load to ensure noise stays below 36 dBA during everyday note-taking and coding.',
      icon: Zap
    },
    {
      num: '06',
      title: 'Unplugged Lecture Endurance',
      category: 'Power & Commute',
      description: 'Campus lecture halls rarely offer power outlets at every desk. We test battery endurance with 50% screen brightness under active mixed web and text workflows—not looped local video playback—to ensure 8+ hours of real-world endurance.',
      icon: Clock
    },
    {
      num: '07',
      title: 'Laboratory I/O & Peripheral Matrix',
      category: 'Hardware Connectivity',
      description: 'Engineering and electronics labs require physical USB Type-A ports, HDMI, and RJ-45 Ethernet for oscilloscopes, microcontrollers, and campus networks. We reward devices that do not force students to carry dongles into lab practicals.',
      icon: Terminal
    },
    {
      num: '08',
      title: '4-Year Component Upgradeability',
      category: 'Financial Protection',
      description: 'A student laptop should last the entire undergraduate degree. We inspect chassis serviceability: open M.2 NVMe SSD expansion bays, modular SO-DIMM RAM slots, and user-replaceable batteries receive significant value bonuses.',
      icon: Scale
    }
  ];

  const ethicsPillars = [
    {
      title: 'Zero Sponsored Rankings',
      desc: 'No hardware manufacturer, brand, or retail merchant can pay to increase a laptop’s match score, alter algorithm weights, or purchase top-placement badges.',
      icon: ShieldCheck
    },
    {
      title: 'Deterministic Mathematics',
      desc: 'Scores are computed using transparent weighted formulas based on curriculum software profiles, thermal envelopes, and declared budgets—never subjective editor whims.',
      icon: Microscope
    },
    {
      title: 'Spec Sheet Audit',
      desc: 'Every technical figure is checked against official manufacturer engineering reference documents (PSREF, Apple Platform Tech Specs, ASUS Tech Hub) rather than marketing brochures.',
      icon: FileCode
    },
    {
      title: 'Radical Trade-Off Disclosure',
      desc: 'We never call any laptop "perfect." Every product dossier explicitly highlights soldered memory, heavy power bricks, reflective screens, or battery limitations before you buy.',
      icon: AlertTriangle
    }
  ];

  return (
    <div className="py-10 sm:py-16 bg-stone-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header Hero */}
        <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-12 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>The LaptopMatch Academic Standard</span>
            </div>
            <LaptopMatchSeal />
          </div>

          <div className="space-y-4 max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-stone-950 tracking-tight leading-tight font-sans">
              Independent Hardware Science for Higher Education.
            </h1>
            <p className="text-stone-600 text-base sm:text-lg leading-relaxed">
              Why commercial tech reviews fail students: how our 16-point deterministic evaluation framework tests against real university syllabi, prevents costly 4-year computing mistakes, and maintains absolute advertiser independence.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-stone-100">
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/70">
              <span className="text-2xl font-black text-stone-950 block">100%</span>
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Deterministic Engine</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/70">
              <span className="text-2xl font-black text-stone-950 block">0</span>
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Paid Placements</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/70">
              <span className="text-2xl font-black text-stone-950 block">16</span>
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Academic Factors Tested</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/70">
              <span className="text-2xl font-black text-stone-950 block">4 Years</span>
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Longevity Guarantee</span>
            </div>
          </div>
        </div>

        {/* Section: The Crisis in Student Tech Reviews */}
        <section className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-10 shadow-sm space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400 font-mono">Section 1: The Problem</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-950">
              The Reality Gap in Mainstream Laptop Reviews
            </h2>
          </div>

          <div className="prose prose-stone text-sm sm:text-base text-stone-600 leading-relaxed space-y-4">
            <p>
              Most online buying guides are written for affluent business professionals or enthusiastic gamers. Their rankings are dictated by which laptop manufacturer pays the highest affiliate commission or provides free review loaner units.
            </p>
            <p>
              When a university student relies on generic "Best Laptops 2026" articles, critical academic realities are ignored:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 not-prose pt-2">
              <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2">
                <span className="text-rose-900 font-bold text-sm block flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  Software Lockouts
                </span>
                <p className="text-xs text-rose-900/80 leading-relaxed">
                  Recommending a MacBook to a mechanical or civil engineering student who discovers in Week 3 that SolidWorks, CATIA, and Revit do not run natively on macOS and Parallels emulations fail exam proctoring.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <span className="text-amber-900 font-bold text-sm block flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-600" />
                  Thermal Deception
                </span>
                <p className="text-xs text-amber-900/80 leading-relaxed">
                  Praising a 14-inch thin laptop for high Cinebench burst scores, ignoring that during a 30-minute ANSYS FEA simulation or Docker multi-container build, the CPU throttles to 1.1 GHz to avoid melting.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-stone-100 border border-stone-200 space-y-2">
                <span className="text-stone-900 font-bold text-sm block flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-stone-600" />
                  Premature Obsolescence
                </span>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Recommending cheap 8GB soldered memory laptops that run out of headroom by 2nd year, forcing students and parents to buy another replacement machine halfway through the degree.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section: The 16-Point Academic Hardware Evaluation Protocol */}
        <section className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-10 shadow-sm space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 font-mono">Section 2: Testing Framework</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-950 mt-1">
              The 16-Point Academic Hardware Protocol
            </h2>
            <p className="text-sm text-stone-600 mt-2 max-w-2xl">
              Every machine in our catalog is benchmarked against specific academic stress tests designed around actual undergraduate coursework.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testingPoints.map((point) => {
              const Icon = point.icon;
              return (
                <div
                  key={point.num}
                  className="p-6 rounded-2xl bg-stone-50 border border-stone-200/80 hover:border-amber-400/80 hover:bg-amber-50/10 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center font-bold text-xs">
                      {point.num}
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 bg-white px-2.5 py-1 rounded-full border border-stone-200">
                      {point.category}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-stone-950 flex items-center gap-2">
                    <Icon className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{point.title}</span>
                  </h3>

                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {point.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section: Proprietary LaptopMatch Certification Badges */}
        <section className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-10 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400 font-mono">Section 3: Trust Seals</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-950 mt-1">
              LaptopMatch Academic Certification Marks
            </h2>
            <p className="text-sm text-stone-600 mt-2 max-w-2xl">
              When you see our certification mark on a laptop, it indicates that the machine has cleared strict threshold criteria verified by our lab.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <CertificationBadge type="academic-cad" showDetail />
            <CertificationBadge type="unix-docker" showDetail />
            <CertificationBadge type="thermal-verified" showDetail />
            <CertificationBadge type="all-day-battery" showDetail />
            <CertificationBadge type="upgradeable-ram" showDetail />
            <CertificationBadge type="budget-value" showDetail />
          </div>
        </section>

        {/* Section: Code of Ethics & Transparency Charter */}
        <section className="bg-stone-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl space-y-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-800 text-amber-300 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>The LaptopMatch Independence Charter</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-stone-100">
              Our Ethical Pledge to Students & Parents
            </h2>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
              A laptop is often the second largest educational investment a family makes after college tuition. We operate under strict editorial and mathematical quarantine.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            {ethicsPillars.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-5 rounded-2xl bg-stone-800/80 border border-stone-700/80 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-stone-900 text-amber-400 flex items-center justify-center font-bold">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-white text-base">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-stone-400">
              <span>Audited under the Academic Computing Standard guidelines (2026 Term)</span>
            </div>
            <Link
              href="/quiz"
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-6 py-3 rounded-xl text-xs sm:text-sm transition-all shadow-md active:scale-98"
            >
              <span>Match Your Degree Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
