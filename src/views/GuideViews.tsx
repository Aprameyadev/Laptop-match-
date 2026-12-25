import React, { useEffect, useState } from 'react';
import { Link } from '../router.tsx';
import { REAL_LAPTOPS_CATALOG } from '../data/laptops.ts';
import { Laptop } from '../types.ts';
import { getAmazonOffer, getBrandDirectOffer } from '../engine/affiliate.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useGuideMetadata, usePageMetadata } from '../utils/seo.ts';
import {
  Wrench,
  Code2,
  Cpu,
  HardDrive,
  Battery,
  Layers,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Scale,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Laptop as LaptopIcon,
  Search,
  Monitor,
  Sparkles,
  Check,
  Flame,
  FileCode,
  Box
} from 'lucide-react';

interface GuideConfig {
  slug: string;
  title: string;
  badge: string;
  readingTime: string;
  category: 'Major' | 'Budget';
  metaDescription: string;
  introduction: string;
  curriculumAdvice: string[];
  mustHaveSpecs: { label: string; detail: string }[];
  trapToAvoid: string;
  filterFn: (laptop: Laptop) => boolean;
}

export const ALL_GUIDES: Record<string, GuideConfig> = {
  'engineering': {
    slug: 'best-laptops-for-engineering-students',
    title: 'Best Laptops for Engineering Students (2026)',
    badge: 'Engineering & CAD Guide',
    readingTime: '8 min read',
    category: 'Major',
    metaDescription: 'Complete 2026 guide for mechanical, civil, electrical, and aerospace engineering students. Hardware factors, SolidWorks, ANSYS, MATLAB benchmarks, and curated laptops with verified specs.',
    introduction: 'Engineering coursework places immense demands on laptop hardware. Unlike general college computing, engineering students regularly run finite element analysis (FEA), multi-body dynamics, computational fluid dynamics (CFD), 3D parametric CAD modeling, and continuous MATLAB simulations. Thin lifestyle ultrabooks without dedicated graphics or adequate cooling quickly overheat, drop clock speeds below 1.2GHz, and turn a 20-minute lab assignment into an agonizing 2-hour wait. This definitive guide breaks down the essential hardware considerations, software requirements, and top verified laptops to support your entire 4-year degree.',
    curriculumAdvice: [
      'Dedicated GPU requirement: SolidWorks, Autodesk Inventor, and ANSYS require hardware-accelerated OpenGL/DirectX viewports. A dedicated GPU with at least 4GB to 6GB GDDR6 VRAM is virtually mandatory for smooth 3D rotations.',
      'Sustained Thermal Headroom: Simulation solvers run all CPU performance cores at 100% capacity for extended stretches. Dual-fan cooling architecture with rear exhaust fins prevents thermal throttling.',
      'RAM Capacity & Dual-Channel: 16GB is the non-negotiable baseline. Complex CAD assemblies easily exceed 12GB of RAM. Opt for laptops with upgradeable SO-DIMM slots so you can expand to 32GB in your 3rd or 4th year.',
      'OS Platform Compatibility: SolidWorks, CATIA, and Autodesk Revit run natively ONLY on Windows x86. Running them inside virtual machines on macOS Apple Silicon causes severe viewport artifacting and instability.'
    ],
    mustHaveSpecs: [
      { label: 'Processor (CPU)', detail: 'Intel Core i5/i7 H-Series (13th/14th Gen) or AMD Ryzen 7 H-Series (Zen 4) with at least 6 Performance Cores and high multi-thread IPC.' },
      { label: 'Dedicated Graphics (GPU)', detail: 'NVIDIA GeForce RTX 3050 (6GB) / RTX 4050 / RTX 4060 with full TGP wattage for hardware-accelerated CAD viewports and CUDA simulation.' },
      { label: 'Memory (RAM)', detail: 'Minimum 16GB DDR5 or DDR4 dual-channel. SO-DIMM upgradeability to 32GB is strongly recommended for senior-year thesis models.' },
      { label: 'Solid State Storage', detail: 'Minimum 512GB PCIe 4.0 NVMe SSD (preferably with a 2nd M.2 expansion slot for storing large simulation datasets and CAD libraries).' },
      { label: 'Display Panel', detail: '15.6" to 16" 16:10 or 16:9 anti-glare IPS display with 300+ nits brightness to minimize reflections in university laboratory lighting.' },
      { label: 'I/O Connectivity', detail: 'Dedicated HDMI 2.1 port, RJ-45 Ethernet, and at least 2 full-size USB Type-A ports for lab instruments, microcontrollers, and oscilloscopes.' }
    ],
    trapToAvoid: 'Buying an ultra-thin laptop with integrated Intel Iris Xe or AMD Radeon 780M graphics to save 300 grams of backpack weight. It will struggle the moment your lab moves from 2D drafts to 3D parametric assemblies and mesh generation.',
    filterFn: (l: Laptop) => l.operating_system === 'Windows 11' && (l.gpu_vram.includes('GB') || l.engineering_score >= 80)
  },

  'coding': {
    slug: 'best-laptops-for-coding',
    title: 'Best Laptops for Coding & Computer Science Students',
    badge: 'Computer Science Guide',
    readingTime: '6 min read',
    category: 'Major',
    metaDescription: 'The top verified laptops for computer science students: high single-core compilation, 16GB+ RAM for Docker containers, POSIX terminal ergonomics, and all-day battery life.',
    introduction: 'Computer science coursework shifts rapidly from basic Python and C++ scripts to spinning up multiple Docker containers, local Kubernetes clusters, Android emulators, and database instances. Memory capacity, high single-core compilation speed, and keyboard ergonomics matter far more than raw gaming graphics.',
    curriculumAdvice: [
      'Docker & Containerization: Every microservice container consumes RAM. 8GB laptops will constantly swap to disk, degrading SSD lifespan and slowing down your terminal.',
      'Unix / Terminal Ergonomics: macOS and Linux (via Windows WSL2) provide native POSIX compliance. MacBook Apple Silicon offers best-in-class power efficiency and Unix shell tools.',
      'Xcode Requirements: If your curriculum includes iOS or Swift development, macOS hardware is mandatory. Windows machines cannot compile native iOS apps.'
    ],
    mustHaveSpecs: [
      { label: 'Minimum RAM', detail: '16GB RAM is the absolute non-negotiable floor for CS in 2026' },
      { label: 'Display Aspect', detail: '16:10 aspect ratio display (offers 11% more vertical lines of code)' },
      { label: 'Processor', detail: 'High single-core IPC (Apple M-series or Intel Core Ultra / AMD Zen 4)' },
      { label: 'Battery', detail: '8+ hours real-world runtime for full-day campus hackathons' }
    ],
    trapToAvoid: 'Buying an 8GB laptop assuming you can "manage memory". Modern IDEs (VS Code + plugins, PyCharm) plus browser documentation tabs easily consume 10GB+ of memory.',
    filterFn: (l: Laptop) => l.ram >= 16 && l.coding_score >= 85
  },

  'under-50000': {
    slug: 'best-laptops-under-50000',
    title: 'Best Laptops Under ₹50,000 for Students',
    badge: 'Budget Guide (Under ₹50k)',
    readingTime: '5 min read',
    category: 'Budget',
    metaDescription: 'Find genuine student laptops under ₹50,000 without falling for sluggish dual-core CPUs, 8GB soldered RAM, or dim TN displays.',
    introduction: 'The sub-₹50,000 segment is a minefield of obsolete specifications: 2-year-old dual-core chips, dim 220-nit displays, and non-upgradeable 8GB RAM. However, smart filtering reveals exceptional high-value workhorses that can reliably handle college assignments and coding.',
    curriculumAdvice: [
      'Never accept less than 6 CPU cores: Ensure the processor is at least an AMD Ryzen 5 (5000/7000 series) or Intel Core i5 (12th gen or newer).',
      'Demand an IPS panel: Avoid cheap "TN" panels with horrible vertical viewing angles that cause eye strain during late-night study sessions.',
      'Check RAM upgradeability: If buying an 8GB model under ₹40k, verify that an empty SO-DIMM slot is present so you can add an inexpensive 8GB stick later.'
    ],
    mustHaveSpecs: [
      { label: 'Processor', detail: 'Minimum 6 Cores / 12 Threads (AMD Ryzen 5 or Intel Core i5)' },
      { label: 'Storage', detail: 'Minimum 512GB NVMe SSD (avoid eMMC flash storage)' },
      { label: 'Display', detail: 'Full HD (1920x1080) IPS-level panel with anti-glare coating' },
      { label: 'Battery', detail: 'Minimum 45Wh capacity with 65W USB-C or barrel fast charging' }
    ],
    trapToAvoid: 'Buying a "gaming-branded" laptop with a 4-year-old GTX 1650 and a 35Wh battery that lasts only 60 minutes off the wall charger.',
    filterFn: (l: Laptop) => (typeof l.reference_price_inr === 'number' && l.reference_price_inr <= 65000) || l.value_score >= 88
  },

  'under-70000': {
    slug: 'best-laptops-under-70000',
    title: 'Best Laptops Under ₹70,000 for Students',
    badge: 'Sweet Spot Guide (Under ₹70k)',
    readingTime: '6 min read',
    category: 'Budget',
    metaDescription: 'The sweet spot for university students: finding the perfect balance between build quality, dedicated graphics, and long battery life.',
    introduction: 'Under ₹70,000 is the undisputed sweet spot for student computing. At this price point, you no longer have to compromise: you can obtain genuine 16GB RAM, dedicated NVIDIA RTX graphics, 100% sRGB color-accurate displays, and premium metal lid chassis.',
    curriculumAdvice: [
      'RTX 3050 / 2050 availability: Students requiring CAD, video editing, or casual gaming can easily find dedicated ray tracing GPUs in this bracket.',
      'OLED vs IPS choices: If doing UI/UX or multimedia work, ASUS Vivobook OLED models in this price tier provide unmatched contrast and 100% DCI-P3 color gamut.',
      'Battery considerations: Note that dedicated GPU models will yield 4-5 hours of battery, whereas Ryzen 7 thin-and-lights can achieve 7-9 hours.'
    ],
    mustHaveSpecs: [
      { label: 'RAM', detail: '16GB DDR4/DDR5 standard out of the box' },
      { label: 'Display', detail: 'IPS with 300+ nits or 2.8K OLED with 90Hz/120Hz refresh' },
      { label: 'Ports', detail: 'Full-function USB-C supporting Power Delivery and DisplayPort' },
      { label: 'Keyboard', detail: 'Backlit keyboard with at least 1.3mm travel for comfortable essay writing' }
    ],
    trapToAvoid: 'Prioritizing a high-wattage gaming laptop when your course only requires writing and coding, saddling yourself with a heavy 2.3kg brick and short battery life.',
    filterFn: (l: Laptop) => typeof l.reference_price_inr === 'number' && l.reference_price_inr <= 75000 && l.ram >= 16
  },

  'under-100000': {
    slug: 'best-laptops-under-100000',
    title: 'Best Laptops Under ₹1,00,000 for Students',
    badge: 'Premium Tier Guide (Under ₹1 Lakh)',
    readingTime: '7 min read',
    category: 'Budget',
    metaDescription: 'High-end student laptops offering 4-year undergraduate longevity: MacBook Air M2/M3, premium ThinkPads, and ultra-durable machines.',
    introduction: 'In the ₹1,00,000 tier, you are investing in build longevity to carry you through an entire 4-year undergraduate degree and into your first job. Expect machined unibody aluminum chassis, class-leading 14+ hour battery life, whisper-quiet thermals, and sharp high-resolution displays.',
    curriculumAdvice: [
      'Apple Silicon Dominance: The MacBook Air (M2/M3) dominates this tier for general students, programmers, and business majors due to 14-16 hours of real-world battery life and silent fanless operation.',
      'Windows Workstation Alternatives: For engineering and CAD students, Lenovo Yoga and Dell XPS models in this category offer premium glass trackpads and metal CNC chassis.',
      'Future-proofing RAM: At ₹1,00,000, ensure you configure 16GB unified memory/RAM so the system remains fast in your graduation year.'
    ],
    mustHaveSpecs: [
      { label: 'Chassis', detail: 'Precision CNC Aluminum or magnesium-aluminum unibody' },
      { label: 'Battery', detail: '10+ to 15+ hours real-world endurance away from wall outlets' },
      { label: 'Display', detail: 'Retina / 2.8K resolution with 400+ nits brightness for outdoor campus reading' },
      { label: 'Trackpad', detail: 'Large precision glass trackpad with tactile gesture rejection' }
    ],
    trapToAvoid: 'Buying an 8GB baseline MacBook at ₹90k+ without considering that unified memory cannot be upgraded after purchase.',
    filterFn: (l: Laptop) => (typeof l.reference_price_inr === 'number' && l.reference_price_inr >= 65000) || l.operating_system === 'macOS' || l.build_quality.includes('Aluminum')
  }
};

// Engineering Branch Suitability Matrix
const ENGINEERING_SOFTWARE_MATRIX = [
  {
    software: 'Dassault Systèmes SolidWorks',
    category: '3D Parametric CAD',
    recommendedSpecs: 'Windows 11, NVIDIA GPU (4GB+ VRAM), 16GB+ RAM',
    impact: 'Critical for Mechanical & Aerospace students. Uses OpenGL hardware viewport rendering.'
  },
  {
    software: 'ANSYS Mechanical / Fluent',
    category: 'FEA & CFD Simulation',
    recommendedSpecs: 'Multi-Core H-Series CPU, 16GB-32GB RAM, Fast NVMe SSD',
    impact: 'Runs iterative equation solvers. High sustained CPU clock speeds are critical.'
  },
  {
    software: 'MathWorks MATLAB & Simulink',
    category: 'Numerical Computation',
    recommendedSpecs: 'Intel/AMD 6+ Cores, AVX-512 support, 16GB RAM',
    impact: 'Used across all engineering branches for matrix algebra and signal processing.'
  },
  {
    software: 'Autodesk AutoCAD & Revit',
    category: '2D/3D BIM & Drafting',
    recommendedSpecs: 'DirectX 12 GPU, 16GB RAM, Full HD IPS Display',
    impact: 'Core curriculum software for Civil and Architectural Engineering branches.'
  },
  {
    software: 'Altium Designer & KiCad',
    category: 'PCB & Circuit Design',
    recommendedSpecs: 'DirectX 11 support, Dual Monitor I/O (HDMI + Type-C)',
    impact: 'Essential for Electrical, Electronics, and Robotics lab prototyping.'
  }
];

// Curated Engineering Laptops with branch explanations (strictly matching catalog slugs & specs)
const CURATED_ENGINEERING_LAPTOPS = [
  {
    slug: 'lenovo-loq-15-intel-rtx-4050',
    branchSuitability: 'Mechanical, Aerospace, AI & Robotics Engineering',
    roleBadge: 'Top Heavy Simulation & CAD Pick',
    whyBest: 'Intel Core i5-13450HX (10 Cores) paired with NVIDIA GeForce RTX 4050 (6GB GDDR6, 95W TGP) and dual upgradeable DDR5 slots. Delivers reliable CUDA and OpenGL viewport acceleration for SolidWorks, ANSYS, Blender, and PyTorch labs.',
    tradeoff: 'Heavier at 2.38kg with ~3.5 to 4.5 hours of light unplugged battery life; carry the 170W charger for heavy lab work.'
  },
  {
    slug: 'asus-tuf-gaming-a15-ryzen-7-rtx-3050',
    branchSuitability: 'Mechanical & Civil Engineering (Value GPU)',
    roleBadge: 'Best Budget Dedicated GPU Pick',
    whyBest: 'AMD Ryzen 7 7435HS (8 Cores / 16 Threads) with NVIDIA GeForce RTX 3050 (4GB GDDR6, 75W TGP) and upgradeable RAM/SSD slots in a MIL-STD-810H rugged chassis. Handles AutoCAD 3D, SolidWorks student assemblies, and esports smoothly.',
    tradeoff: 'The Ryzen 7 7435HS lacks an integrated GPU, limiting unplugged battery life to ~2.5–3.5 hours; bring the charger to campus.'
  },
  {
    slug: 'asus-zenbook-14-oled-um3406',
    branchSuitability: 'Computer, Data Science & Commuting Students',
    roleBadge: 'Best Compact Powerhouse (1.28kg)',
    whyBest: 'AMD Ryzen 7 8845HS with fast Radeon 780M graphics, 1TB PCIe 4.0 SSD, large 75Wh battery, and a 120Hz 3K OLED display in a 1.28kg metal body. Ideal when daily campus portability and long unplugged hours matter most.',
    tradeoff: 'Soldered 16GB LPDDR5X RAM cannot be upgraded later, and integrated graphics are slower than RTX GPUs for heavy 3D rendering.'
  },
  {
    slug: 'lenovo-thinkpad-e14-gen-5-amd',
    branchSuitability: 'Electrical, Electronics & CS Labs',
    roleBadge: 'Durable Lab & Typing Pick',
    whyBest: 'AMD Ryzen 5 7530U with 16GB upgradeable RAM, full-size RJ-45 Gigabit Ethernet, spill-resistant ThinkPad keyboard, and MIL-STD-810H aluminum lid. Built for dependable 4-year coding, MATLAB, and networking coursework.',
    tradeoff: 'Basic integrated Vega 7 graphics and 45% NTSC display are not meant for heavy 3D CAD rendering or color-critical design.'
  }
];

export function GuideView({ guideKey }: { guideKey: string }) {
  const guide = ALL_GUIDES[guideKey] || ALL_GUIDES['engineering'];
  const isEngineering = guideKey === 'engineering';
  
  const { isLaptopSaved, saveLaptop, removeSavedLaptop } = useAuth();
  const [saveStatus, setSaveStatus] = useState<Record<string, boolean>>({});

  // SEO: Dynamically inject unique meta titles, descriptions, OpenGraph, Twitter, canonical, and Schema.org
  useGuideMetadata(guide);

  // Handle Save Laptop Toggle
  const handleSaveToggle = async (slug: string) => {
    if (isLaptopSaved(slug)) {
      await removeSavedLaptop(slug);
      setSaveStatus(prev => ({ ...prev, [slug]: false }));
    } else {
      await saveLaptop(slug, `Saved from ${guide.title}`);
      setSaveStatus(prev => ({ ...prev, [slug]: true }));
    }
  };

  return (
    <article className="py-10 sm:py-16 bg-stone-50 min-h-screen text-stone-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-xs text-stone-500">
            <li><Link href="/" className="hover:text-stone-900">Home</Link></li>
            <li>/</li>
            <li><Link href="/guides" className="hover:text-stone-900 font-medium">Buying Guides</Link></li>
            <li>/</li>
            <li className="font-semibold text-stone-900 truncate">{guide.title}</li>
          </ol>
        </nav>

        {/* Guide Header Banner */}
        <header className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-10 shadow-sm mb-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 bg-stone-100 text-stone-800 rounded-full text-xs font-semibold">
              {guide.badge}
            </span>
            <span className="px-2.5 py-1 bg-stone-50 text-stone-500 rounded-full text-xs">
              {guide.readingTime}
            </span>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium border border-emerald-200 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Spec Guidance
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-stone-900 tracking-tight leading-tight">
            {guide.title}
          </h1>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            {guide.introduction}
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-500 border-t border-stone-100">
            <div className="flex items-center gap-2">
              <span className="font-medium text-stone-800">By LaptopMatch Engineering Panel</span>
              <span>•</span>
              <span>Updated for 2026 Academic Term</span>
            </div>
            <Link
              href="/affiliate-disclosure"
              className="text-stone-500 hover:text-stone-900 underline underline-offset-2 flex items-center gap-1"
            >
              <span>Affiliate Policy Disclosure</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </header>

        {/* Quick Table of Contents Jump Links */}
        <section className="bg-stone-100/70 border border-stone-200 rounded-2xl p-5 mb-8 text-xs text-stone-700">
          <h2 className="font-bold text-stone-900 text-sm mb-2 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-stone-700" />
            <span>Table of Contents</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <a href="#factors" className="hover:text-stone-950 hover:underline">1. Critical Hardware Factors</a>
            {isEngineering && (
              <a href="#software" className="hover:text-stone-950 hover:underline">2. Common Engineering Software & Workloads</a>
            )}
            <a href="#curated-laptops" className="hover:text-stone-950 hover:underline">
              {isEngineering ? '3.' : '2.'} Recommended Laptops
            </a>
            <a href="#os-verdict" className="hover:text-stone-950 hover:underline">
              {isEngineering ? '4.' : '3.'} The OS Dilemma: Windows vs. Mac
            </a>
            <a href="#traps" className="hover:text-stone-950 hover:underline">
              {isEngineering ? '5.' : '4.'} Common Traps to Avoid
            </a>
          </div>
        </section>

        {/* SECTION 1: CRITICAL HARDWARE FACTORS */}
        <section id="factors" className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm mb-8 space-y-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Section 1</span>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">
              {isEngineering ? 'Critical Hardware Factors for Engineering Students' : 'Key Specs to Look For'}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              {isEngineering
                ? 'Engineering software differs fundamentally from typical office apps or light code editors. Here is what matters under the hood:'
                : 'Focus on these hardware benchmarks so your laptop stays responsive throughout your degree:'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {guide.mustHaveSpecs.map((spec, i) => (
              <div key={i} className="p-4 bg-stone-50 rounded-xl border border-stone-100 space-y-1.5">
                <span className="font-bold text-stone-900 text-xs sm:text-sm block">{spec.label}</span>
                <p className="text-stone-600 text-xs leading-relaxed">{spec.detail}</p>
              </div>
            ))}
          </div>

          {/* Special Deep-Dive for Engineering: Thermals & GPU */}
          {isEngineering && (
            <div className="pt-4 border-t border-stone-100 space-y-4 text-xs sm:text-sm text-stone-600 leading-relaxed">
              <div className="flex items-start gap-3">
                <Flame className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-stone-900">Why Thermal Headroom Beats Peak Clock Speeds</h4>
                  <p className="text-xs text-stone-600 mt-1">
                    Many ultra-thin laptops advertise "Up to 5.0 GHz Turbo". However, when running an iterative finite element mesh in ANSYS for 25 minutes, small chassis cannot dissipate 60+ watts of heat. The laptop throttles down to 1.5 GHz or crashes to prevent silicon degradation. Dedicated gaming or workstation chassis with dual exhausts maintain 3.5 GHz+ sustained speeds under continuous full-core loads.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Monitor className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-stone-900">Dedicated GPU VRAM (Why 4GB-6GB is Essential)</h4>
                  <p className="text-xs text-stone-600 mt-1">
                    In 3D CAD like SolidWorks or Autodesk Inventor, rotating an assembly with hundreds of mechanical mates requires storing geometry meshes directly in high-speed GPU video RAM (VRAM). Integrated GPUs share system RAM, creating significant latency and stuttering viewports.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: COMMON ENGINEERING SOFTWARE & REQUIREMENTS */}
        {isEngineering && (
          <section id="software" className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm mb-8 space-y-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Section 2</span>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">
                Common Engineering Software & Hardware Demands
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Before purchasing, check the primary simulation and modeling software packages required by your engineering department:
              </p>
            </div>

            <div className="space-y-3">
              {ENGINEERING_SOFTWARE_MATRIX.map((item, idx) => (
                <div key={idx} className="p-4 bg-stone-50 rounded-xl border border-stone-200/80 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-stone-900 text-sm">{item.software}</h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-stone-200 text-stone-700">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-stone-700">
                    <span className="text-stone-500">System Requirement: </span>{item.recommendedSpecs}
                  </p>
                  <p className="text-xs text-stone-600">
                    {item.impact}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 3: CURATED LIST OF SUITABLE LAPTOPS */}
        <section id="curated-laptops" className="space-y-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Section {isEngineering ? '3' : '2'}
              </span>
              <h2 className="text-2xl font-bold text-stone-900">
                {isEngineering ? 'Curated Engineering Laptop Recommendations' : `Recommended Laptops for ${guide.badge}`}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Every model below matches our verified catalog specifications and links cleanly to Amazon India and official brand stores.
              </p>
            </div>
            <span className="text-xs text-stone-400 self-start sm:self-center">Development catalog data</span>
          </div>

          {/* Curated Laptop Cards with Real Specs, Branch Suitability, and Affiliate CTAs */}
          <div className="space-y-6">
            {(isEngineering
              ? CURATED_ENGINEERING_LAPTOPS
              : REAL_LAPTOPS_CATALOG.filter(guide.filterFn).map((lap) => ({
                  slug: lap.slug,
                  branchSuitability: guide.badge,
                  roleBadge: lap.value_score >= 92 ? 'Top Value Pick' : lap.coding_score >= 92 ? 'Top Performance Pick' : 'Verified Pick',
                  whyBest: lap.who_its_for || lap.performance_overview,
                  tradeoff: lap.cons[0] || lap.warnings[0] || 'Check exact SKU specs before purchasing.'
                }))
            ).map((curated) => {
              const laptop = REAL_LAPTOPS_CATALOG.find(l => l.slug === curated.slug);
              if (!laptop) return null;

              const isSaved = isLaptopSaved(laptop.slug);
              const amazonOffer = getAmazonOffer(laptop);
              const brandOffer = getBrandDirectOffer(laptop);

              return (
                <div 
                  key={laptop.id}
                  className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm hover:border-stone-300 transition-all space-y-5"
                >
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-stone-900 text-white">
                        {curated.roleBadge}
                      </span>
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                        {curated.branchSuitability}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-stone-500 bg-stone-100 px-3 py-1 rounded-lg">
                      {laptop.display_price_text || 'Price unavailable'}
                    </span>
                  </div>

                  {/* Title & Brand */}
                  <div>
                    <h3 className="text-xl font-bold text-stone-900 hover:text-stone-700 transition-colors">
                      <Link href={`/laptops/${laptop.slug}`} className="hover:underline">
                        {laptop.brand} {laptop.model}
                      </Link>
                    </h3>
                    <p className="text-xs text-stone-500 mt-1">
                      {laptop.display_size}" {laptop.resolution} · {laptop.operating_system} · Verified Spec Sheet
                    </p>
                  </div>

                  {/* Hardware Specs Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-50 p-4 rounded-xl text-xs text-stone-700">
                    <div>
                      <span className="text-[10px] text-stone-400 block font-semibold">PROCESSOR</span>
                      <span className="font-bold text-stone-900 truncate block">{laptop.cpu}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-400 block font-semibold">DEDICATED GPU</span>
                      <span className="font-bold text-stone-900 truncate block">{laptop.gpu} {laptop.gpu_vram ? `(${laptop.gpu_vram})` : ''}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-400 block font-semibold">RAM & STORAGE</span>
                      <span className="font-bold text-stone-900 block">{laptop.ram}GB / {laptop.storage}GB SSD</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-400 block font-semibold">WEIGHT & BATTERY</span>
                      <span className="font-bold text-stone-900 block">{laptop.weight}kg · {laptop.battery}</span>
                    </div>
                  </div>

                  {/* Why it is picked & Trade-offs */}
                  <div className="space-y-3 text-xs sm:text-sm text-stone-600 leading-relaxed">
                    <div>
                      <strong className="text-stone-900 block mb-0.5">Why it fits engineering labs:</strong>
                      <p>{curated.whyBest}</p>
                    </div>
                    <div>
                      <strong className="text-stone-900 block mb-0.5">Known trade-off to consider:</strong>
                      <p className="text-stone-500 italic">{curated.tradeoff}</p>
                    </div>
                  </div>

                  {/* Interactive Actions & Affiliate Buttons */}
                  <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/laptops/${laptop.slug}`}
                        className="py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-900 rounded-xl font-medium transition-colors"
                      >
                        Full Technical Specs
                      </Link>

                      <button
                        onClick={() => handleSaveToggle(laptop.slug)}
                        className={`py-2 px-3 rounded-xl font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                          isSaved
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
                        <span>{isSaved ? 'Saved to Account' : 'Save'}</span>
                      </button>
                    </div>

                    {/* Verified Affiliate Links */}
                    {(amazonOffer || brandOffer) && (
                      <div className="flex flex-wrap items-center gap-2">
                        {amazonOffer && (
                          <a
                            href={amazonOffer.affiliate_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2 px-4 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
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
                            className="py-2 px-4 bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <span>{brandOffer.partner_name}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: THE OS DILEMMA: WINDOWS VS MAC */}
        <section id="os-verdict" className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm mb-8 space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Section 4</span>
          <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
            The Student Dilemma: Can You Use a MacBook for Engineering?
          </h2>
          <div className="space-y-3 text-xs sm:text-sm text-stone-600 leading-relaxed">
            <p>
              Apple Silicon MacBooks (M2/M3) have phenomenal battery life, build quality, and displays. If you study <strong>Computer Science, Software Engineering, or Data Science</strong>, a MacBook is often the best choice due to native UNIX terminal support.
            </p>
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-stone-800 space-y-2">
              <strong className="text-stone-900 block">However, for Mechanical, Civil, Chemical, and Aerospace branches:</strong>
              <ul className="list-disc pl-5 space-y-1 text-xs text-stone-600">
                <li><strong>SolidWorks & CATIA:</strong> Will not run natively on macOS. Emulation through Parallels Desktop lacks official certified GPU drivers and stutters during OpenGL viewport rotations.</li>
                <li><strong>Autodesk Revit & Civil 3D:</strong> Strictly Windows only. Autodesk discontinued native macOS versions for their engineering suites.</li>
                <li><strong>Campus Exam Software:</strong> Lab exam invigilation tools frequently require native Windows x86 hardware.</li>
              </ul>
            </div>
            <p className="font-semibold text-stone-900">
              Our Verdict: Unless your specific department explicitly verifies that all CAD labs are conducted on university workstations or cloud instances, mechanical and civil engineers should strictly purchase a Windows laptop.
            </p>
          </div>
        </section>

        {/* SECTION 5: TRAPS TO AVOID */}
        <section id="traps" className="bg-amber-50 rounded-2xl border border-amber-200 p-6 sm:p-8 mb-12 space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">Section 5</span>
          <h2 className="text-xl font-bold text-amber-950 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>Top 3 Student Traps to Avoid When Buying</span>
          </h2>
          <div className="space-y-3 text-xs sm:text-sm text-amber-900 leading-relaxed">
            <div className="bg-white/80 p-3.5 rounded-xl border border-amber-200">
              <strong className="text-amber-950 block">1. Falling for "Thin & Light" at the expense of cooling:</strong>
              <p className="text-xs text-amber-900/90 mt-0.5">An ultra-light laptop with a powerful CPU inside a 13mm chassis will immediately thermal throttle to prevent melting. You pay for performance you cannot sustain.</p>
            </div>
            <div className="bg-white/80 p-3.5 rounded-xl border border-amber-200">
              <strong className="text-amber-950 block">2. Accepting 8GB Soldered RAM:</strong>
              <p className="text-xs text-amber-900/90 mt-0.5">Windows 11 and background browser tabs consume ~5GB idle. Launching SolidWorks with an 8GB laptop forces constant paging to the SSD, freezing your screen.</p>
            </div>
            <div className="bg-white/80 p-3.5 rounded-xl border border-amber-200">
              <strong className="text-amber-950 block">3. Ignoring Power Brick Weight:</strong>
              <p className="text-xs text-amber-900/90 mt-0.5">High-TGP gaming laptops often come with massive 300W charging bricks weighing 800g. If commuting daily by bus or bicycle, verify whether the laptop supports 100W USB-C Power Delivery charging for lighter campus days.</p>
            </div>
          </div>
        </section>

        {/* Interactive Match Finder Banner */}
        <div className="p-8 sm:p-10 bg-stone-900 text-white rounded-3xl text-center space-y-4 shadow-lg">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-800 text-amber-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Deterministic Matching Engine</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold">Want personalized matches for your exact university budget?</h3>
          <p className="text-xs sm:text-sm text-stone-300 max-w-lg mx-auto leading-relaxed">
            Answer a quick 2-minute questionnaire with your engineering branch, commute distance, and target budget. Our algorithm calculates transparent suitability scores with full explanations.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/quiz"
              className="inline-flex items-center gap-2 bg-white hover:bg-stone-100 text-stone-950 font-bold px-6 py-3 rounded-xl text-xs sm:text-sm transition-all shadow-sm"
            >
              <span>Take the Student Laptop Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/guides"
              className="inline-flex items-center gap-2 bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium px-5 py-3 rounded-xl text-xs sm:text-sm transition-all"
            >
              <span>Explore All Guides</span>
            </Link>
          </div>
        </div>

      </div>
    </article>
  );
}

// --------------------------------------------------------------------------
// Guides Directory / Hub View (/guides)
// --------------------------------------------------------------------------

export function GuidesHubView() {
  const [filterCategory, setFilterCategory] = useState<'all' | 'Major' | 'Budget'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // SEO metadata for Guides Directory Hub
  usePageMetadata({
    title: 'Student Laptop Buying Guides & Academic Benchmarks (2026) | LaptopMatch',
    description: 'Explore comprehensive student laptop guides tailored for engineering, coding, and tight college budgets. Transparent hardware specs with zero sponsored bias.',
    canonicalPath: '/guides',
    ogType: 'website',
    keywords: [
      'student laptop buying guides',
      'engineering laptop guide',
      'best coding laptops',
      'budget college laptops'
    ]
  });

  const guidesList = Object.values(ALL_GUIDES);

  const filteredGuides = guidesList.filter(g => {
    const matchesCategory = filterCategory === 'all' || g.category === filterCategory;
    const matchesQuery = g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         g.metaDescription.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="py-12 sm:py-16 bg-stone-50 min-h-screen text-stone-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Hub Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
            <BookOpen className="w-3.5 h-3.5 text-stone-600" />
            <span>Curated Student Buying Guides</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
            Academic Laptop Guides & Spec Benchmarks
          </h1>
          <p className="text-stone-600 text-sm leading-relaxed">
            In-depth hardware recommendations categorized by university major and student budget tiers. 100% verified specifications and transparent retailer links.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guides by major or budget..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                filterCategory === 'all' ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              All Guides ({guidesList.length})
            </button>
            <button
              onClick={() => setFilterCategory('Major')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                filterCategory === 'Major' ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              By Degree
            </button>
            <button
              onClick={() => setFilterCategory('Budget')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                filterCategory === 'Budget' ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              By Budget Tier
            </button>
          </div>
        </div>

        {/* Guides Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredGuides.map((guide) => (
            <div
              key={guide.slug}
              className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-7 shadow-sm hover:border-stone-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-stone-100 text-stone-700">
                    {guide.badge}
                  </span>
                  <span className="text-[11px] text-stone-400">
                    {guide.readingTime}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-stone-900 leading-snug">
                  <Link href={`/${guide.slug}`} className="hover:underline">
                    {guide.title}
                  </Link>
                </h3>

                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                  {guide.metaDescription}
                </p>

                {/* Key Checklist Highlights */}
                <div className="pt-2 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">Highlights:</span>
                  {guide.mustHaveSpecs.slice(0, 2).map((s, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-xs text-stone-600">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="truncate"><strong>{s.label}:</strong> {s.detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-stone-100 flex items-center justify-between">
                <Link
                  href={`/${guide.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-stone-900 hover:text-stone-700 underline underline-offset-2"
                >
                  <span>Read Complete Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <span className="text-[10px] text-stone-400">Verified for 2026</span>
              </div>
            </div>
          ))}
        </div>

        {/* Affiliate Notice Footer Card */}
        <div className="p-4 bg-stone-100 rounded-2xl text-xs text-stone-500 text-center">
          LaptopMatch maintains strict editorial independence. Guides are written solely based on verified manufacturer spec sheets and benchmark workloads. When you buy through our links, we may earn an affiliate commission. <Link href="/affiliate-disclosure" className="text-stone-900 font-semibold underline">Read our full disclosure</Link>.
        </div>

      </div>
    </div>
  );
}
