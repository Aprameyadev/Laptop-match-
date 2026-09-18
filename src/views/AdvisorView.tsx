import React, { useEffect } from 'react';
import { 
  Sparkles, 
  GraduationCap, 
  Cpu, 
  Coins, 
  Zap, 
  ShieldCheck, 
  BookOpen, 
  Laptop, 
  HelpCircle,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { Link } from '../router.tsx';
import { ChatInterface } from '../components/ChatInterface.tsx';
import { usePageMetadata } from '../utils/seo.ts';

export function AdvisorView() {
  usePageMetadata({
    title: 'AI Student Laptop Advisor (Gemini Powered) | LaptopMatch',
    description: 'Ask our AI Hardware Advisor about branch syllabus requirements, MATLAB benchmarks, SolidWorks compatibility, and student budget compromises.',
    canonicalPath: '/advisor',
    ogType: 'website',
    keywords: [
      'ai laptop advisor',
      'gemini student laptop helper',
      'ask laptop specs for college'
    ]
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="py-8 sm:py-12 bg-stone-50/50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-stone-500 mb-4">
          <Link href="/" className="hover:text-stone-900 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-stone-900 font-medium">AI Hardware Advisor</span>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-900 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Multi-Turn Gemini Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Student AI Hardware & Curriculum Advisor
          </h1>
          <p className="text-sm sm:text-base text-stone-600 max-w-3xl mt-2 leading-relaxed">
            Get personalized, multi-turn laptop guidance tailored directly to your college degree, software packages, and budget constraints. Switch between specialized advisor personas and Gemini models for curriculum checks, thermal analysis, or rapid spec lookups.
          </p>
        </div>

        {/* Main Grid: Chat on Left, Academic Reference on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Chat Interface */}
          <div className="lg:col-span-8">
            <ChatInterface initialRole="academic" />
          </div>

          {/* Academic & Hardware Sidebar Reference */}
          <div className="lg:col-span-4 space-y-6">

            {/* Persona Capabilities Card */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">
                Advisor Personas
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-stone-50 border border-stone-100">
                  <div className="w-7 h-7 rounded-lg bg-stone-900 text-white flex items-center justify-center shrink-0">
                    <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900">Curriculum Advisor</h4>
                    <p className="text-stone-500 text-[11px] mt-0.5">
                      Translates university course syllabi (CAD, Docker, ANSYS) into exact RAM & GPU specs.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-stone-50 border border-stone-100">
                  <div className="w-7 h-7 rounded-lg bg-stone-900 text-white flex items-center justify-center shrink-0">
                    <Cpu className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900">Hardware & Thermals</h4>
                    <p className="text-stone-500 text-[11px] mt-0.5">
                      Evaluates GPU TGP wattage, thermal heatpipes, sRGB color accuracy, and dual-channel RAM.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-stone-50 border border-stone-100">
                  <div className="w-7 h-7 rounded-lg bg-stone-900 text-white flex items-center justify-center shrink-0">
                    <Coins className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900">Budget Strategist</h4>
                    <p className="text-stone-500 text-[11px] mt-0.5">
                      Maximizes specs per Rupee (₹) under ₹50k, ₹70k, or ₹100k with student discount tips.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-stone-50 border border-stone-100">
                  <div className="w-7 h-7 rounded-lg bg-stone-900 text-white flex items-center justify-center shrink-0">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900">Rapid Spec Checker</h4>
                    <p className="text-stone-500 text-[11px] mt-0.5">
                      Instant bulleted answers to direct comparison or software compatibility questions.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Academic Software Cheatsheet */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">
                Degree Requirements Cheat Sheet
              </h3>
              <div className="space-y-3 text-xs">
                <div className="border-b border-stone-100 pb-2.5">
                  <div className="flex items-center justify-between font-bold text-stone-900">
                    <span>Mechanical / Civil (CAD)</span>
                    <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-900 rounded-md font-semibold">Discrete GPU</span>
                  </div>
                  <p className="text-stone-500 text-[11px] mt-1">
                    SolidWorks, CATIA, AutoCAD, ANSYS. Needs 4GB+ dedicated VRAM, 16GB RAM, high single-core IPC.
                  </p>
                </div>

                <div className="border-b border-stone-100 pb-2.5">
                  <div className="flex items-center justify-between font-bold text-stone-900">
                    <span>CS / Software Dev</span>
                    <span className="text-[10px] px-2 py-0.5 bg-sky-100 text-sky-900 rounded-md font-semibold">16GB RAM Min</span>
                  </div>
                  <p className="text-stone-500 text-[11px] mt-1">
                    VS Code, Docker, Android Studio, VMs. Needs 16GB RAM for containers, fast multi-core CPU.
                  </p>
                </div>

                <div className="border-b border-stone-100 pb-2.5">
                  <div className="flex items-center justify-between font-bold text-stone-900">
                    <span>Architecture / Design</span>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-900 rounded-md font-semibold">100% sRGB</span>
                  </div>
                  <p className="text-stone-500 text-[11px] mt-1">
                    Rhino, Revit, Lumion, Premiere Pro. Needs 100% sRGB panel accuracy and dedicated RTX GPU.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between font-bold text-stone-900">
                    <span>MBA / Medical / Law</span>
                    <span className="text-[10px] px-2 py-0.5 bg-purple-100 text-purple-900 rounded-md font-semibold">Battery & Portability</span>
                  </div>
                  <p className="text-stone-500 text-[11px] mt-1">
                    Heavy multitasking, SPSS, presentations, all-day lectures. Prioritize 8+ hrs battery, &lt;1.4kg weight.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
                Curated Student Guides
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/best-laptops-for-engineering-students" className="text-stone-700 hover:text-amber-700 font-medium flex items-center justify-between">
                    <span>Laptops for Engineering Students</span>
                    <span className="text-stone-400">&rarr;</span>
                  </Link>
                </li>
                <li>
                  <Link href="/best-laptops-under-70000" className="text-stone-700 hover:text-amber-700 font-medium flex items-center justify-between">
                    <span>Best Laptops Under ₹70,000</span>
                    <span className="text-stone-400">&rarr;</span>
                  </Link>
                </li>
                <li>
                  <Link href="/quiz" className="text-stone-700 hover:text-amber-700 font-medium flex items-center justify-between">
                    <span>Interactive 5-Question Match Quiz</span>
                    <span className="text-stone-400">&rarr;</span>
                  </Link>
                </li>
              </ul>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
