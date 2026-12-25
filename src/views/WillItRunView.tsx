import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Sparkles, 
  Cpu, 
  GraduationCap, 
  Printer, 
  ShieldCheck, 
  Layers, 
  HelpCircle,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { Link } from '../router.tsx';
import { REAL_LAPTOPS_CATALOG } from '../data/laptops.ts';
import { Laptop } from '../types.ts';
import { SOFTWARE_CATALOG, evaluateLaptopForSoftware, SoftwareProfile } from '../engine/compatibility.ts';
import { StudentDiscountCalculator } from '../components/StudentDiscountCalculator.tsx';
import { LoanJustificationModal } from '../components/LoanJustificationModal.tsx';
import { usePageMetadata } from '../utils/seo.ts';

// Pre-packaged degree bundles
const DEGREE_PRESETS = [
  {
    name: 'Mechanical / Civil (CAD & FEA)',
    description: 'SolidWorks, AutoCAD, ANSYS Mechanical & FEA solvers',
    softwareIds: ['solidworks', 'autocad', 'ansys', 'matlab']
  },
  {
    name: 'Computer Science & DevOps',
    description: 'Docker, Android Studio, VS Code, Python & terminal compilers',
    softwareIds: ['docker', 'android-studio', 'vscode-web']
  },
  {
    name: 'Architecture & 3D Modeling',
    description: 'Autodesk Revit, Blender 3D, AutoCAD & Lumion',
    softwareIds: ['revit', 'blender', 'autocad']
  },
  {
    name: 'Media, VFX & Game Design',
    description: 'Adobe Premiere Pro, After Effects, Blender & 3D rendering',
    softwareIds: ['premiere-pro', 'blender']
  },
  {
    name: 'Data Science & Machine Learning',
    description: 'Python, MATLAB, Docker & Jupyter notebooks',
    softwareIds: ['matlab', 'docker', 'vscode-web']
  }
];

export function WillItRunView() {
  // Selected laptop
  const [selectedLaptopSlug, setSelectedLaptopSlug] = useState<string>(REAL_LAPTOPS_CATALOG[0]?.slug || 'apple-macbook-air-m2-13');
  
  // Selected software IDs
  const [selectedSoftwareIds, setSelectedSoftwareIds] = useState<string[]>([
    'solidworks', 'docker', 'autocad', 'vscode-web'
  ]);

  // Modal for parent & loan sheet
  const [showLoanModal, setShowLoanModal] = useState(false);

  usePageMetadata({
    title: 'Will It Run My College Software? (SolidWorks, Docker, MATLAB) | LaptopMatch',
    description: 'Check if a laptop can run your degree curriculum software without freezing or thermal throttling. Tested for SolidWorks, ANSYS, Docker, AutoCAD, and Xcode.',
    canonicalPath: '/will-it-run',
    ogType: 'website',
    keywords: [
      'will it run my software',
      'laptop compatibility checker college',
      'can laptop run solidworks',
      'laptop for docker coding'
    ]
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const currentLaptop = REAL_LAPTOPS_CATALOG.find(l => l.slug === selectedLaptopSlug) || REAL_LAPTOPS_CATALOG[0];

  const activeSoftwareList = SOFTWARE_CATALOG.filter(sw => selectedSoftwareIds.includes(sw.id));
  const report = evaluateLaptopForSoftware(currentLaptop, activeSoftwareList);

  const toggleSoftware = (id: string) => {
    if (selectedSoftwareIds.includes(id)) {
      if (selectedSoftwareIds.length > 1) {
        setSelectedSoftwareIds(selectedSoftwareIds.filter(s => s !== id));
      }
    } else {
      setSelectedSoftwareIds([...selectedSoftwareIds, id]);
    }
  };

  const applyPreset = (softwareIds: string[]) => {
    setSelectedSoftwareIds(softwareIds);
  };

  return (
    <div className="py-8 sm:py-12 bg-stone-50/50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-stone-500 mb-4">
          <Link href="/" className="hover:text-stone-900 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-stone-900 font-medium">Software Compatibility Simulator</span>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-900 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Academic Hardware Readiness Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Will It Run My College Software?
          </h1>
          <p className="text-sm sm:text-base text-stone-600 max-w-3xl mt-2 leading-relaxed">
            Test any college degree syllabus software (SolidWorks, Docker, AutoCAD, ANSYS, Android Studio, Blender) against verified laptop specifications. Discover bottlenecks, OS mismatches, and thermal limits before purchasing.
          </p>
        </div>

        {/* Top Control Bar: Degree Presets */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs mb-8">
          <div className="flex items-center justify-between gap-4 mb-3">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Quick Degree Presets
            </span>
            <span className="text-xs text-stone-500">
              Click to load standard course requirements
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {DEGREE_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => applyPreset(preset.softwareIds)}
                className="text-left p-3 rounded-xl border border-stone-200 hover:border-amber-400 hover:bg-amber-50/40 transition-all cursor-pointer group"
              >
                <div className="text-xs font-bold text-stone-900 group-hover:text-amber-900">
                  {preset.name}
                </div>
                <div className="text-[11px] text-stone-500 truncate mt-0.5">
                  {preset.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Interactive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Software & Laptop Selection Controls */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Laptop Picker */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <label htmlFor="will-it-run-laptop" className="text-xs font-bold text-stone-400 uppercase tracking-wider block mb-2">
                1. Select Laptop to Test
              </label>
              <select
                id="will-it-run-laptop"
                value={selectedLaptopSlug}
                onChange={e => setSelectedLaptopSlug(e.target.value)}
                className="w-full px-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs sm:text-sm font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                {REAL_LAPTOPS_CATALOG.map(laptop => (
                  <option key={laptop.slug} value={laptop.slug}>
                    {laptop.brand} {laptop.model} ({typeof laptop.reference_price_inr === 'number' ? `₹${laptop.reference_price_inr.toLocaleString('en-IN')}` : 'Price unavailable'})
                  </option>
                ))}
              </select>

              {/* Quick Laptop Specs Pill */}
              <div className="mt-3 p-3 rounded-xl bg-stone-50 border border-stone-100 text-xs space-y-1">
                <div className="flex justify-between text-stone-600">
                  <span>Processor:</span>
                  <span className="font-semibold text-stone-900 truncate max-w-[200px]">{currentLaptop.cpu}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>RAM & Memory:</span>
                  <span className="font-semibold text-stone-900">{currentLaptop.ram}GB {currentLaptop.ram_type}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Graphics / GPU:</span>
                  <span className="font-semibold text-stone-900 truncate max-w-[200px]">{currentLaptop.gpu}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Operating System:</span>
                  <span className="font-semibold text-stone-900">{currentLaptop.operating_system}</span>
                </div>
              </div>
            </div>

            {/* Software Multi-Checklist */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                  2. Required College Software ({selectedSoftwareIds.length} Selected)
                </label>
              </div>

              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {SOFTWARE_CATALOG.map(sw => {
                  const isChecked = selectedSoftwareIds.includes(sw.id);
                  return (
                    <label
                      key={sw.id}
                      className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                        isChecked 
                          ? 'border-amber-400 bg-amber-50/40 text-stone-900 font-bold' 
                          : 'border-stone-200 hover:border-stone-300 text-stone-600'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSoftware(sw.id)}
                          className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-stone-300 cursor-pointer"
                        />
                        <div>
                          <div className="text-xs">{sw.name}</div>
                          <span className="text-[10px] font-normal text-stone-400">{sw.category}</span>
                        </div>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 font-mono">
                        {sw.minRamGb}GB RAM
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Export Parent Justification Sheet Trigger */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs text-center">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
                Need Parent or Education Loan Approval?
              </h3>
              <p className="text-xs text-stone-500 mb-3">
                Generate a formal specification sheet explaining why this hardware configuration is required for your university course.
              </p>
              <button
                onClick={() => setShowLoanModal(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold shadow transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Export Parent / Loan Spec Sheet (PDF)</span>
              </button>
            </div>

          </div>

          {/* Right Column: Compatibility Report & Student Discount Calculator */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Overall Scorecard Banner */}
            <div className={`p-6 rounded-2xl border shadow-xs ${
              report.overallGrade === 'A+' || report.overallGrade === 'A'
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                : report.overallGrade === 'B'
                ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                : 'bg-rose-50/80 border-rose-200 text-rose-950'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/80 border border-current text-[11px] font-extrabold uppercase">
                    <span>Academic Compatibility Verdict</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black mt-2">
                    {currentLaptop.brand} {currentLaptop.model}
                  </h2>
                  <p className="text-xs mt-1 opacity-90 max-w-lg leading-relaxed">
                    {report.keyTakeaway}
                  </p>
                </div>

                {/* Big Grade Badge */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-stone-200 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] text-stone-400 font-bold uppercase">Grade</span>
                    <span className={`text-2xl font-black ${
                      report.overallGrade.startsWith('A') ? 'text-emerald-600' :
                      report.overallGrade === 'B' ? 'text-amber-600' : 'text-rose-600'
                    }`}>
                      {report.overallGrade}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status tally bar */}
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-current/10 text-center text-xs font-bold">
                <div className="p-2 rounded-xl bg-white/60">
                  <span className="block text-emerald-700">{report.compatibleCount} Packages</span>
                  <span className="text-[10px] font-medium opacity-75">Runs Smoothly</span>
                </div>
                <div className="p-2 rounded-xl bg-white/60">
                  <span className="block text-amber-700">{report.marginalCount} Packages</span>
                  <span className="text-[10px] font-medium opacity-75">Mild Constraints</span>
                </div>
                <div className="p-2 rounded-xl bg-white/60">
                  <span className="block text-rose-700">{report.incompatibleCount} Packages</span>
                  <span className="text-[10px] font-medium opacity-75">Incompatible</span>
                </div>
              </div>
            </div>

            {/* Per-Software Breakdown Cards */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Software-by-Software Detailed Diagnostic
              </h3>

              {report.evaluations.map(ev => {
                const isGood = ev.status === 'optimal' || ev.status === 'good';
                const isMarginal = ev.status === 'marginal';
                const isIncompatible = ev.status === 'incompatible';

                return (
                  <div
                    key={ev.software.id}
                    className={`p-4 rounded-2xl bg-white border transition-all ${
                      isIncompatible 
                        ? 'border-rose-200' 
                        : isMarginal 
                        ? 'border-amber-200' 
                        : 'border-stone-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          isIncompatible 
                            ? 'bg-rose-100 text-rose-700' 
                            : isMarginal 
                            ? 'bg-amber-100 text-amber-700' 
                            : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          {isIncompatible ? (
                            <XCircle className="w-4 h-4" />
                          ) : isMarginal ? (
                            <AlertTriangle className="w-4 h-4" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                        </div>

                        <div>
                          <div className="text-sm font-bold text-stone-900 flex items-center gap-2">
                            <span>{ev.software.name}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-bold ${
                              ev.grade.startsWith('A') ? 'bg-emerald-100 text-emerald-800' :
                              ev.grade === 'B' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              Grade {ev.grade}
                            </span>
                          </div>
                          <div className="text-xs font-medium text-stone-600 mt-0.5">
                            {ev.verdictHeadline}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-black text-stone-900">{ev.score}%</span>
                        <span className="text-[10px] text-stone-400 block">Performance</span>
                      </div>
                    </div>

                    {/* Bottlenecks / Notes */}
                    <div className="mt-3 text-xs space-y-1.5 pl-10">
                      {ev.bottlenecks.map((b, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-rose-700">
                          <span className="font-bold">•</span>
                          <span>{b}</span>
                        </div>
                      ))}

                      {ev.strengths.map((s, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-emerald-800">
                          <span className="font-bold">•</span>
                          <span>{s}</span>
                        </div>
                      ))}

                      <p className="text-stone-500 text-[11px] pt-1 border-t border-stone-100">
                        <strong>Academic Note:</strong> {ev.software.whySpecsMatter}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Embedded Student Discount Calculator for this Laptop */}
            <div>
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
                Real Student Pricing & Discount Verification
              </h3>
              <StudentDiscountCalculator laptop={currentLaptop} />
            </div>

          </div>

        </div>

      </div>

      {/* Modal Justification Sheet */}
      <LoanJustificationModal
        laptop={currentLaptop}
        isOpen={showLoanModal}
        onClose={() => setShowLoanModal(false)}
        defaultCourse="B.Tech Academic Curriculum"
      />
    </div>
  );
}
