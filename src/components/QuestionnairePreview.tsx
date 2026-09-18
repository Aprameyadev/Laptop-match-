import React, { useState } from 'react';
import { useRouter } from '../router.tsx';
import { Code2, Wrench, Palette, GraduationCap, Gamepad2, Video, ArrowRight } from 'lucide-react';

export function QuestionnairePreview() {
  const { navigate } = useRouter();
  const [selectedUse, setSelectedUse] = useState<string>('Coding and programming');

  const options = [
    { label: 'Coding and programming', icon: Code2, hint: 'Docker, VS Code, Linux compilers' },
    { label: 'Engineering or CAD', icon: Wrench, hint: 'SolidWorks, AutoCAD, MATLAB, FEA' },
    { label: 'Design and creative work', icon: Palette, hint: 'Figma, Illustrator, UI/UX, Color accuracy' },
    { label: 'College work and classes', icon: GraduationCap, hint: 'Word, Excel, Research, 10hr+ battery' },
    { label: 'Gaming', icon: Gamepad2, hint: 'Esports, AAA titles, high refresh displays' },
    { label: 'Video editing', icon: Video, hint: 'Premiere Pro, DaVinci Resolve, 4K render' },
  ];

  const handleSelect = (use: string) => {
    setSelectedUse(use);
    // Store in localStorage so quiz picks it up seamlessly
    try {
      localStorage.setItem('laptopmatch_preview_use', use);
    } catch {
      // safe fallback
    }
    navigate(`/quiz?use=${encodeURIComponent(use)}`);
  };

  return (
    <section className="py-16 bg-white border-y border-stone-200/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
            Quick Interactive Preview
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-3 tracking-tight">
            What will you mainly use your laptop for?
          </h2>
          <p className="text-sm text-stone-500 mt-2">
            Select your primary workload to see tailored student hardware requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
          {options.map((opt) => {
            const Icon = opt.icon;
            const isSelected = selectedUse === opt.label;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleSelect(opt.label)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer group flex flex-col justify-between ${
                  isSelected
                    ? 'border-stone-900 bg-stone-900 text-white shadow-md'
                    : 'border-stone-200 bg-stone-50/50 hover:bg-white hover:border-stone-400 text-stone-800'
                }`}
              >
                <div>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${
                    isSelected ? 'bg-stone-800 text-stone-100' : 'bg-stone-200/60 text-stone-700 group-hover:bg-stone-200'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className={`text-sm font-semibold ${isSelected ? 'text-white' : 'text-stone-900'}`}>
                    {opt.label}
                  </h4>
                  <p className={`text-xs mt-1 leading-relaxed ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                    {opt.hint}
                  </p>
                </div>
                <div className={`mt-3 flex items-center gap-1 text-xs font-medium ${isSelected ? 'text-stone-200' : 'text-stone-400 group-hover:text-stone-700'}`}>
                  <span>Continue with this</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => handleSelect(selectedUse)}
            className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-stone-50 px-6 py-3 rounded-lg text-sm font-semibold transition-all shadow-sm active:scale-98 cursor-pointer"
          >
            <span>Start Full Quiz with {selectedUse}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
}
