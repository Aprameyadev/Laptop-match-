import React, { useState, useEffect } from 'react';
import { 
  X, 
  Printer, 
  FileText, 
  ShieldCheck, 
  Coins, 
  Cpu, 
  CheckCircle2
} from 'lucide-react';
import { Laptop } from '../types.ts';

interface LoanJustificationModalProps {
  laptop: Laptop;
  isOpen: boolean;
  onClose: () => void;
  defaultCourse?: string;
}

export function LoanJustificationModal({
  laptop,
  isOpen,
  onClose,
  defaultCourse = 'B.Tech Engineering & Computing'
}: LoanJustificationModalProps) {
  const [studentName, setStudentName] = useState('College Student');
  const [collegeName, setCollegeName] = useState('University Engineering Department');
  const [degreeProgram, setDegreeProgram] = useState(defaultCourse);
  const [degreeYears] = useState(4);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const price =
    typeof laptop.reference_price_inr === 'number' && laptop.reference_price_inr > 0
      ? laptop.reference_price_inr
      : null;
  const totalSemesters = degreeYears * 2;
  const totalMonths = degreeYears * 12;
  const costPerSemester = price !== null ? Math.round(price / totalSemesters) : null;
  const costPerMonth = price !== null ? Math.round(price / totalMonths) : null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white print:static"
      onClick={onClose}
    >
      
      {/* Modal Container */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="loan-modal-title"
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden print:border-none print:shadow-none print:max-w-none"
        onClick={e => e.stopPropagation()}
      >
        
        {/* Top Controls Bar (Hidden during print) */}
        <div className="flex items-center justify-between px-6 py-4 bg-stone-900 text-white print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            <span id="loan-modal-title" className="text-xs font-bold uppercase tracking-wider">
              Parent & Education Loan Hardware Justification Sheet
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close justification sheet"
              className="p-1 rounded-lg text-stone-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Customizable Metadata Controls (Hidden during print) */}
        <div className="p-4 bg-stone-50 border-b border-stone-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs print:hidden">
          <div>
            <label htmlFor="loan-student-name" className="font-semibold text-stone-700 block mb-1">Student Name</label>
            <input 
              id="loan-student-name"
              type="text" 
              value={studentName} 
              onChange={e => setStudentName(e.target.value)} 
              className="w-full px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-stone-900 font-medium text-xs" 
            />
          </div>
          <div>
            <label htmlFor="loan-college-name" className="font-semibold text-stone-700 block mb-1">College / University</label>
            <input 
              id="loan-college-name"
              type="text" 
              value={collegeName} 
              onChange={e => setCollegeName(e.target.value)} 
              className="w-full px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-stone-900 font-medium text-xs" 
            />
          </div>
          <div>
            <label htmlFor="loan-degree-program" className="font-semibold text-stone-700 block mb-1">Degree / Branch</label>
            <input 
              id="loan-degree-program"
              type="text" 
              value={degreeProgram} 
              onChange={e => setDegreeProgram(e.target.value)} 
              className="w-full px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-stone-900 font-medium text-xs" 
            />
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 sm:p-10 space-y-6 text-stone-800 text-xs sm:text-sm">
          
          {/* Formal Letterhead Header */}
          <div className="border-b-2 border-stone-900 pb-5">
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-700">
                  LaptopMatch Academic Standards Committee
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight mt-0.5">
                  Academic Hardware Justification & Technical Specification
                </h1>
                <p className="text-xs text-stone-500 mt-1">
                  Documentation for Parent Budget Sanction & Educational Equipment Loan Approval
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] text-stone-400 block">Date of Issue</span>
                <span className="font-mono text-xs font-bold text-stone-800">
                  {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">
                  Status: Approved Specification
                </span>
              </div>
            </div>

            {/* Student & Degree Box */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-semibold">Student Name</span>
                <span className="font-bold text-stone-900">{studentName}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-semibold">Degree / Program</span>
                <span className="font-bold text-stone-900">{degreeProgram}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-semibold">Institution</span>
                <span className="font-bold text-stone-900">{collegeName}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-semibold">Course Span</span>
                <span className="font-bold text-stone-900">{degreeYears} Years ({totalSemesters} Semesters)</span>
              </div>
            </div>
          </div>

          {/* Section 1: Selected Device Hardware Breakdown */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-stone-700" />
              <span>1. Specified Computing Equipment</span>
            </h2>

            <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <div className="text-base font-extrabold text-stone-900">
                    {laptop.brand} {laptop.model}
                  </div>
                  <div className="text-xs text-stone-500">
                    OS: {laptop.operating_system} | Form Factor: {laptop.display_size}" ({laptop.weight}kg)
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-stone-400 block">Academic Budget Estimate</span>
                  <span className="text-lg font-black text-stone-900">
                    {price !== null ? `₹${price.toLocaleString('en-IN')}` : 'Check live price'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                <div>
                  <span className="text-stone-400 text-[10px] block">Processor (CPU)</span>
                  <span className="font-semibold text-stone-800">{laptop.cpu}</span>
                </div>
                <div>
                  <span className="text-stone-400 text-[10px] block">System Memory (RAM)</span>
                  <span className="font-semibold text-stone-800">{laptop.ram}GB {laptop.ram_type}</span>
                </div>
                <div>
                  <span className="text-stone-400 text-[10px] block">Graphics Processing</span>
                  <span className="font-semibold text-stone-800">{laptop.gpu} ({laptop.gpu_vram})</span>
                </div>
                <div>
                  <span className="text-stone-400 text-[10px] block">Storage</span>
                  <span className="font-semibold text-stone-800">{laptop.storage}GB {laptop.storage_type}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Why This Investment is Required (For Parents & Banks) */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-stone-700" />
              <span>2. Academic Requirement & Anti-Obsolescence Justification</span>
            </h2>

            <div className="space-y-2.5 text-xs text-stone-600 leading-relaxed">
              <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <div className="font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>Syllabus Compliance & Coursework Execution</span>
                </div>
                <p>
                  Modern university syllabi (especially Engineering, Architecture, and Computer Science) mandate specialized tools such as CAD suites, compilers, virtualization containers, and simulation software. This hardware configuration guarantees the student can complete all semester laboratory practicals without software crashes or compute bottlenecks.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <div className="font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>The "Buy Once for {degreeYears} Years" Financial Principle</span>
                </div>
                <p>
                  Purchasing a lower-specification laptop (₹30k - ₹38k with 8GB RAM) routinely results in hardware failure or severe thermal throttling by Year 2 when advanced engineering coursework begins, forcing parents into a second purchase. This specified machine is engineered to remain responsive through all {degreeYears} academic years.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Cost-Per-Semester Amortization Breakdown */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3 flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-stone-700" />
              <span>3. Financial Amortization Over Degree Duration</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-stone-100/70 border border-stone-200 text-center">
              <div>
                <span className="text-stone-500 text-[11px] block">Total Hardware Outlay</span>
                <span className="text-lg font-black text-stone-900">
                  {price !== null ? `₹${price.toLocaleString('en-IN')}` : 'Check live price'}
                </span>
                <span className="text-[10px] text-stone-400 block">Single {degreeYears}-year capital cost</span>
              </div>

              <div>
                <span className="text-stone-500 text-[11px] block">Amortized Cost Per Semester</span>
                <span className="text-lg font-black text-emerald-700">
                  {costPerSemester !== null ? `₹${costPerSemester.toLocaleString('en-IN')}` : 'N/A'}
                </span>
                <span className="text-[10px] text-stone-400 block">Spread over {totalSemesters} semesters</span>
              </div>

              <div>
                <span className="text-stone-500 text-[11px] block">Effective Cost Per Month</span>
                <span className="text-lg font-black text-emerald-700">
                  {costPerMonth !== null ? `₹${costPerMonth.toLocaleString('en-IN')}/mo` : 'N/A'}
                </span>
                <span className="text-[10px] text-stone-400 block">Over {totalMonths} months of active study</span>
              </div>
            </div>
          </div>

          {/* Signature & Validation Footer */}
          <div className="pt-6 border-t border-stone-200 flex justify-between items-end text-[11px] text-stone-400">
            <div>
              <p className="font-semibold text-stone-600">Verification Source & Standard:</p>
              <p>Generated by LaptopMatch Academic Hardware Evaluation Engine</p>
              <p className="font-mono text-[10px] mt-0.5">Ref ID: LM-SPEC-{laptop.id.toUpperCase()}-{Date.now().toString().slice(-6)}</p>
            </div>

            <div className="text-right">
              <div className="w-32 border-b border-stone-400 mb-1"></div>
              <p className="text-[10px] text-stone-500">Parent / Guardian Signature</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
