import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from '../router.tsx';
import { QuizAnswers } from '../types.ts';
import { QuizAnswersSchema, encodeQuizAnswers } from '../engine/validation.ts';
import { usePageMetadata } from '../utils/seo.ts';
import {
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Check,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Code2,
  IndianRupee,
  Gamepad2,
  Backpack,
  BatteryCharging,
  Sliders,
  Building2,
  Cpu,
  Loader2,
  Info
} from 'lucide-react';

const STORAGE_KEY = 'laptopmatch_quiz_progress_v1';
const STEP_STORAGE_KEY = 'laptopmatch_quiz_step_v1';

const ALLOWED_MAIN_USES = new Set([
  'Coding and programming',
  'Engineering or CAD',
  'Design and creative work',
  'College work and classes',
  'Gaming',
  'Video editing'
]);

const INITIAL_ANSWERS: QuizAnswers = {
  course: 'Computer Science / IT / Software',
  mainUse: 'Coding and programming',
  budget: 70000,
  gamingPreference: 'Casual / Indie / Esports',
  portabilityPreference: 'Balanced (1.4kg - 1.8kg)',
  batteryPreference: 'Normal campus day (5-7 hours)',
  priorityFactor: 'Best value for money',
  preferredBrands: ['Apple', 'Lenovo', 'ASUS'],
  requiredSoftware: ['VS Code / Docker']
};

export function QuizView() {
  const { navigate, searchParams } = useRouter();
  const submitTimerRef = useRef<number | null>(null);

  // Load and validate saved answers from localStorage
  const [answers, setAnswers] = useState<QuizAnswers>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        const validated = QuizAnswersSchema.safeParse(parsed);
        if (validated.success) {
          return validated.data;
        }
      }
    } catch {}
    return INITIAL_ANSWERS;
  });

  const [currentStep, setCurrentStep] = useState<number>(() => {
    try {
      const savedStep = Number(localStorage.getItem(STEP_STORAGE_KEY));
      if (Number.isInteger(savedStep) && savedStep >= 1 && savedStep <= 9) {
        return savedStep;
      }
    } catch {}
    return 1;
  });
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  usePageMetadata({
    title: 'Student Laptop Match Quiz — Degree, Workload & Budget Quiz | LaptopMatch',
    description: 'Answer 9 quick questions about your degree, required software, budget, and daily commute to get 3 personalized, course-aware student laptop recommendations.',
    canonicalPath: '/quiz',
    ogType: 'website',
    keywords: [
      'student laptop quiz',
      'laptop finder test',
      'which laptop should I buy for college'
    ]
  });

  // Check URL query parameters against strict allowlist
  useEffect(() => {
    let previewUse: string | null = null;
    try {
      previewUse = searchParams.get('use') || localStorage.getItem('laptopmatch_preview_use');
    } catch {
      previewUse = searchParams.get('use');
    }
    if (previewUse && ALLOWED_MAIN_USES.has(previewUse)) {
      setAnswers(prev => ({ ...prev, mainUse: previewUse as string }));
    }
  }, [searchParams]);

  // Persist answers & step to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {}
  }, [answers]);

  useEffect(() => {
    try {
      localStorage.setItem(STEP_STORAGE_KEY, String(currentStep));
    } catch {}
  }, [currentStep]);

  // Clean up submit timer on unmount
  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const totalSteps = 9;
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  const coursesList = [
    { title: 'Computer Science / IT / Software', desc: 'Coding, compilers, web, Docker containers, databases' },
    { title: 'Mechanical / Civil / Aerospace Engineering', desc: 'SolidWorks, AutoCAD, ANSYS, 3D modeling, FEA simulation' },
    { title: 'Electrical / Electronics Engineering', desc: 'MATLAB, circuit simulation, embedded programming' },
    { title: 'Graphic Design / Animation / UI/UX', desc: 'Figma, Adobe CC, Blender, high color gamut needs' },
    { title: 'Business / Commerce / Management', desc: 'Advanced Excel, financial modeling, presentations, portable' },
    { title: 'Medicine / Healthcare / Biology', desc: 'Anatomy tools, research databases, lightweight library carry' },
    { title: 'General College / Humanities / Arts', desc: 'Term papers, reading, streaming, all-day battery' }
  ];

  const mainUseList = [
    { title: 'Coding and programming', desc: 'Writing software, compilers, Docker, terminal environments' },
    { title: 'Engineering or CAD', desc: 'Parametric 3D CAD modeling, simulations, rendering' },
    { title: 'Design and creative work', desc: 'Photo/vector editing, UI/UX, video timeline creation' },
    { title: 'College work and classes', desc: 'Note-taking, presentations, research browsing, web apps' },
    { title: 'Gaming', desc: 'PC gaming from esports to high-fidelity AAA graphics' },
    { title: 'Video editing', desc: '4K video timeline rendering, motion graphics, audio sync' }
  ];

  const gamingList = [
    { title: 'No gaming', desc: 'Zero gaming needed; prioritize battery life and light thermals' },
    { title: 'Casual / Indie / Esports', desc: 'Valorant, League, Minecraft, CS2, indie Steam games' },
    { title: 'Heavy AAA titles', desc: 'Cyberpunk, Black Myth: Wukong, ray tracing, high FPS' }
  ];

  const portabilityList = [
    { title: 'Ultra-portable (Daily carry < 1.4kg)', desc: 'Featherweight for walking across campus all day' },
    { title: 'Balanced (1.4kg - 1.8kg)', desc: 'Standard 14" to 15.6" backpack friendly commuter weight' },
    { title: 'Desk-bound / Power primary', desc: 'Heavier workstation/gaming weight is totally fine' }
  ];

  const batteryList = [
    { title: 'All-day unplugged (8+ hours)', desc: 'Must survive lecture halls with scarce power outlets' },
    { title: 'Normal campus day (5-7 hours)', desc: 'Sufficient for 2-3 lectures; happy to plug in at lunch' },
    { title: 'Near power outlet most times', desc: 'Usually plugged into dorm/lab AC power; battery is secondary' }
  ];

  const priorityList = [
    { title: 'Maximum performance', desc: 'Raw CPU and GPU speed for intensive computing' },
    { title: 'Battery & Portability', desc: 'Lightweight build and long runtime away from chargers' },
    { title: 'Great display & keyboard', desc: 'Sharp screen, comfortable typing, ergonomics' },
    { title: 'Best value for money', desc: 'Maximum hardware per rupee spent' },
    { title: 'Longevity & upgradeability', desc: 'Expandable RAM and storage to last 4+ years' }
  ];

  const brandsList = ['Apple', 'Lenovo', 'ASUS', 'Dell', 'HP', 'Acer'];

  const softwareList = [
    'VS Code / Docker',
    'AutoCAD / SolidWorks',
    'Xcode (macOS required)',
    'Adobe Premiere / After Effects',
    'MATLAB',
    'MS Office / Web browser',
    'Blender / 3D',
    'Figma / UI'
  ];

  const handleNext = () => {
    setValidationError(null);

    // Validate current step
    if (currentStep === 1 && !answers.course) {
      setValidationError('Please select your degree or field of study.');
      return;
    }
    if (currentStep === 2 && !answers.mainUse) {
      setValidationError('Please select your primary use case.');
      return;
    }
    if (currentStep === 3) {
      if (!answers.budget || answers.budget < 25000) {
        setValidationError('Please specify a realistic student budget (minimum ₹25,000).');
        return;
      }
    }

    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    } else {
      // Final step submit
      submitQuiz();
    }
  };

  const handleBack = () => {
    setValidationError(null);
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  };

  const handleRestart = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setAnswers(INITIAL_ANSWERS);
    setCurrentStep(1);
    setConfirmReset(false);
    setValidationError(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STEP_STORAGE_KEY);
    } catch {}
  };

  const submitQuiz = () => {
    // Validate entire schema
    const result = QuizAnswersSchema.safeParse(answers);
    if (!result.success) {
      setValidationError('Please review your answers. Some required selections are incomplete.');
      return;
    }

    const validatedAnswers = result.data;
    setIsCalculating(true);
    const encoded = encodeQuizAnswers(validatedAnswers);
    submitTimerRef.current = window.setTimeout(() => {
      try {
        localStorage.setItem('laptopmatch_latest_submission', JSON.stringify(validatedAnswers));
        localStorage.setItem(STEP_STORAGE_KEY, '1');
      } catch {}
      navigate(`/results?q=${encoded}`);
    }, 900);
  };

  const toggleBrand = (b: string) => {
    setAnswers(prev => {
      const exists = prev.preferredBrands.includes(b);
      const updated = exists ? prev.preferredBrands.filter(x => x !== b) : [...prev.preferredBrands, b];
      return { ...prev, preferredBrands: updated };
    });
  };

  const toggleSoftware = (s: string) => {
    setAnswers(prev => {
      const exists = prev.requiredSoftware.includes(s);
      const updated = exists ? prev.requiredSoftware.filter(x => x !== s) : [...prev.requiredSoftware, s];
      return { ...prev, requiredSoftware: updated };
    });
  };

  if (isCalculating) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-stone-900 text-stone-50 flex items-center justify-center shadow-lg mb-6 animate-pulse">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900 tracking-tight">Evaluating verified laptop models...</h2>
        <p className="text-sm text-stone-500 max-w-md mt-2 leading-relaxed">
          Scoring budget fit, software requirements for {answers.course}, thermal architecture, and upgradeability trade-offs.
        </p>
        <div className="mt-8 flex items-center gap-3 text-xs text-stone-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Deterministic weighted scoring engine active</span>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-16 bg-stone-50 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        
        {/* Top Header Card */}
        <div className="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-8 shadow-sm">
          
          {/* Progress Header */}
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Question {currentStep} of {totalSteps}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {confirmReset && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-xs font-medium text-stone-400 hover:text-stone-700 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={handleRestart}
                className={`text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                  confirmReset ? 'text-rose-600 font-semibold hover:text-rose-700' : 'text-stone-400 hover:text-stone-700'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{confirmReset ? 'Confirm reset?' : 'Restart'}</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-stone-100 rounded-full h-2 mb-8 overflow-hidden">
            <div
              className="bg-stone-900 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {/* Validation Error Alert */}
          {validationError && (
            <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP 1: Course */}
          {/* ---------------------------------------------------- */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Step 1</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">What are you studying?</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  We use your degree to tailor software compatibility and computing requirements.
                </p>
              </div>

              <div role="radiogroup" aria-label="Course or field of study" className="space-y-2.5 pt-2">
                {coursesList.map(c => {
                  const isSelected = answers.course === c.title;
                  return (
                    <button
                      key={c.title}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setAnswers(prev => ({ ...prev, course: c.title }))}
                      className={`w-full p-3.5 sm:p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                          : 'border-stone-200 bg-stone-50/60 hover:bg-stone-50 hover:border-stone-300 text-stone-800'
                      }`}
                    >
                      <div>
                        <div className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-stone-900'}`}>
                          {c.title}
                        </div>
                        <div className={`text-xs mt-0.5 ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                          {c.desc}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                        isSelected ? 'border-white bg-white text-stone-900' : 'border-stone-300'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP 2: Main Use */}
          {/* ---------------------------------------------------- */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Step 2</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">What will you mainly use the laptop for?</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Helps us balance GPU performance against battery longevity.
                </p>
              </div>

              <div role="radiogroup" aria-label="Primary laptop use" className="space-y-2.5 pt-2">
                {mainUseList.map(m => {
                  const isSelected = answers.mainUse === m.title;
                  return (
                    <button
                      key={m.title}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setAnswers(prev => ({ ...prev, mainUse: m.title }))}
                      className={`w-full p-3.5 sm:p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                          : 'border-stone-200 bg-stone-50/60 hover:bg-stone-50 hover:border-stone-300 text-stone-800'
                      }`}
                    >
                      <div>
                        <div className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-stone-900'}`}>
                          {m.title}
                        </div>
                        <div className={`text-xs mt-0.5 ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                          {m.desc}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                        isSelected ? 'border-white bg-white text-stone-900' : 'border-stone-300'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP 3: Budget */}
          {/* ---------------------------------------------------- */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Step 3</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">What is your maximum budget?</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  We treat this as your hard upper limit. We won't suggest machines that blow past it.
                </p>
              </div>

              <div className="pt-4 p-6 bg-stone-50 rounded-xl border border-stone-200 text-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 block mb-1">
                  Selected Target Budget
                </span>
                <div className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight font-sans">
                  ₹{answers.budget.toLocaleString('en-IN')}
                </div>

                <div className="mt-6 px-2">
                  <label htmlFor="quiz-budget-slider" className="sr-only">
                    Maximum student budget in Indian Rupees
                  </label>
                  <input
                    id="quiz-budget-slider"
                    type="range"
                    min="35000"
                    max="160000"
                    step="5000"
                    aria-label="Maximum student budget in Indian Rupees"
                    value={answers.budget}
                    onChange={(e) => setAnswers(prev => ({ ...prev, budget: parseInt(e.target.value, 10) }))}
                    className="w-full accent-stone-900 cursor-pointer h-2 bg-stone-200 rounded-lg"
                  />
                  <div className="flex justify-between text-[11px] text-stone-400 mt-2 font-medium">
                    <span>₹35,000 (Entry)</span>
                    <span>₹70,000 (Sweet Spot)</span>
                    <span>₹1,60,000+ (Premium)</span>
                  </div>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {[45000, 60000, 80000, 110000].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAnswers(prev => ({ ...prev, budget: val }))}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      answers.budget === val
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    ₹{val.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP 4: Gaming */}
          {/* ---------------------------------------------------- */}
          {currentStep === 4 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Step 4</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">Do you game on your laptop?</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Gaming laptops require dedicated GPUs, which add weight and reduce battery life.
                </p>
              </div>

              <div role="radiogroup" aria-label="Gaming preference" className="space-y-2.5 pt-2">
                {gamingList.map(g => {
                  const isSelected = answers.gamingPreference === g.title;
                  return (
                    <button
                      key={g.title}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setAnswers(prev => ({ ...prev, gamingPreference: g.title }))}
                      className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                          : 'border-stone-200 bg-stone-50/60 hover:bg-stone-50 hover:border-stone-300 text-stone-800'
                      }`}
                    >
                      <div>
                        <div className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-stone-900'}`}>
                          {g.title}
                        </div>
                        <div className={`text-xs mt-0.5 ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                          {g.desc}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                        isSelected ? 'border-white bg-white text-stone-900' : 'border-stone-300'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP 5: Portability */}
          {/* ---------------------------------------------------- */}
          {currentStep === 5 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Step 5</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">How important is portability?</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Consider how far you walk between classes and library sessions daily.
                </p>
              </div>

              <div role="radiogroup" aria-label="Portability preference" className="space-y-2.5 pt-2">
                {portabilityList.map(p => {
                  const isSelected = answers.portabilityPreference === p.title;
                  return (
                    <button
                      key={p.title}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setAnswers(prev => ({ ...prev, portabilityPreference: p.title }))}
                      className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                          : 'border-stone-200 bg-stone-50/60 hover:bg-stone-50 hover:border-stone-300 text-stone-800'
                      }`}
                    >
                      <div>
                        <div className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-stone-900'}`}>
                          {p.title}
                        </div>
                        <div className={`text-xs mt-0.5 ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                          {p.desc}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                        isSelected ? 'border-white bg-white text-stone-900' : 'border-stone-300'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP 6: Battery */}
          {/* ---------------------------------------------------- */}
          {currentStep === 6 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Step 6</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">How important is battery life?</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Are power outlets readily accessible in your lecture auditoriums?
                </p>
              </div>

              <div role="radiogroup" aria-label="Battery preference" className="space-y-2.5 pt-2">
                {batteryList.map(b => {
                  const isSelected = answers.batteryPreference === b.title;
                  return (
                    <button
                      key={b.title}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setAnswers(prev => ({ ...prev, batteryPreference: b.title }))}
                      className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                          : 'border-stone-200 bg-stone-50/60 hover:bg-stone-50 hover:border-stone-300 text-stone-800'
                      }`}
                    >
                      <div>
                        <div className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-stone-900'}`}>
                          {b.title}
                        </div>
                        <div className={`text-xs mt-0.5 ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                          {b.desc}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                        isSelected ? 'border-white bg-white text-stone-900' : 'border-stone-300'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP 7: What Matters Most */}
          {/* ---------------------------------------------------- */}
          {currentStep === 7 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Step 7</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">What matters most to you?</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  This gives an extra weighted boost to your primary decision factor.
                </p>
              </div>

              <div role="radiogroup" aria-label="Primary decision priority" className="space-y-2.5 pt-2">
                {priorityList.map(pr => {
                  const isSelected = answers.priorityFactor === pr.title;
                  return (
                    <button
                      key={pr.title}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setAnswers(prev => ({ ...prev, priorityFactor: pr.title }))}
                      className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                          : 'border-stone-200 bg-stone-50/60 hover:bg-stone-50 hover:border-stone-300 text-stone-800'
                      }`}
                    >
                      <div>
                        <div className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-stone-900'}`}>
                          {pr.title}
                        </div>
                        <div className={`text-xs mt-0.5 ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                          {pr.desc}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                        isSelected ? 'border-white bg-white text-stone-900' : 'border-stone-300'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP 8: Preferred Brands */}
          {/* ---------------------------------------------------- */}
          {currentStep === 8 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Step 8</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">Any preferred brands?</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Select any brands you trust (or leave all unselected if you have no preference).
                </p>
              </div>

              <div role="group" aria-label="Preferred laptop brands" className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {brandsList.map(b => {
                  const isChecked = answers.preferredBrands.includes(b);
                  return (
                    <button
                      key={b}
                      type="button"
                      aria-pressed={isChecked}
                      onClick={() => toggleBrand(b)}
                      className={`p-4 rounded-xl border text-center font-medium text-sm transition-all cursor-pointer ${
                        isChecked
                          ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                          : 'border-stone-200 bg-stone-50/60 hover:bg-white text-stone-800'
                      }`}
                    >
                      <span>{b}</span>
                      <div className="mt-2 flex justify-center">
                        <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          isChecked ? 'border-white bg-white text-stone-900' : 'border-stone-300'
                        }`}>
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP 9: Required Software */}
          {/* ---------------------------------------------------- */}
          {currentStep === 9 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Step 9 (Final)</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">Any required software?</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Select software required by your college professors to prevent operating system lockouts.
                </p>
              </div>

              <div role="group" aria-label="Required software packages" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {softwareList.map(s => {
                  const isChecked = answers.requiredSoftware.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={isChecked}
                      onClick={() => toggleSoftware(s)}
                      className={`p-3.5 rounded-xl border text-left flex items-center justify-between text-xs font-semibold transition-all cursor-pointer ${
                        isChecked
                          ? 'border-stone-900 bg-stone-900 text-white'
                          : 'border-stone-200 bg-stone-50/60 hover:bg-white text-stone-800'
                      }`}
                    >
                      <span>{s}</span>
                      <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-2 ${
                        isChecked ? 'border-white bg-white text-stone-900' : 'border-stone-300'
                      }`}>
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80 text-xs text-stone-500 flex items-start gap-2">
                <Info className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <span>
                  Tip: Xcode requires macOS. Native SolidWorks and Autodesk Revit require a Windows x86 system.
                </span>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 pt-6 border-t border-stone-100 flex items-center justify-between gap-4">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 text-sm font-medium px-4 py-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div></div>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-stone-50 text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-sm active:scale-98 cursor-pointer ml-auto"
            >
              <span>{currentStep === totalSteps ? 'See Recommendations' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4 text-stone-300" />
            </button>
          </div>

        </div>

        {/* Local Storage Indicator */}
        <div className="mt-4 text-center text-xs text-stone-400 flex items-center justify-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-stone-400" />
          <span>Progress saved locally in your browser</span>
        </div>

      </div>
    </div>
  );
}
