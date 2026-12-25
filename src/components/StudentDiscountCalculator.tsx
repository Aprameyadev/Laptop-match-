import React, { useState } from 'react';
import { 
  GraduationCap, 
  CreditCard, 
  Tag, 
  Sparkles, 
  ExternalLink, 
  CheckCircle2, 
  Info,
  Calendar,
  ShieldCheck
} from 'lucide-react';
import { Laptop } from '../types.ts';
import { getAmazonOffer, getBrandDirectOffer } from '../engine/affiliate.ts';

interface StudentDiscountCalculatorProps {
  laptop: Laptop;
  compact?: boolean;
}

export function StudentDiscountCalculator({ laptop, compact = false }: StudentDiscountCalculatorProps) {
  const [hasStudentId, setHasStudentId] = useState(true);
  const [applyBankDiscount, setApplyBankDiscount] = useState(true);
  const [applyExchange, setApplyExchange] = useState(false);

  // Base list price (never fabricate a default price if unavailable)
  const basePrice =
    typeof laptop.reference_price_inr === 'number' && laptop.reference_price_inr > 0
      ? laptop.reference_price_inr
      : null;

  // 1. Calculate OEM Student ID Discount
  let studentDiscountAmount = 0;
  let studentProgramName = 'UNiDAYS Student Discount';

  if (laptop.brand.toLowerCase() === 'apple') {
    studentDiscountAmount = basePrice !== null ? Math.min(10000, Math.round(basePrice * 0.10)) : 10000;
    studentProgramName = 'Apple University Education Store (Up to ₹10,000 off)';
  } else if (laptop.brand.toLowerCase() === 'lenovo') {
    studentDiscountAmount = basePrice !== null ? Math.round(basePrice * 0.07) : 0; // 7% with UNiDAYS
    studentProgramName = 'Lenovo UNiDAYS Student Store (7% Instant Off)';
  } else if (laptop.brand.toLowerCase() === 'dell') {
    studentDiscountAmount = basePrice !== null ? Math.min(4500, Math.round(basePrice * 0.06)) : 4500;
    studentProgramName = 'Dell Student Advantage Cashback';
  } else if (laptop.brand.toLowerCase() === 'hp') {
    studentDiscountAmount = basePrice !== null ? Math.min(5000, Math.round(basePrice * 0.06)) : 5000;
    studentProgramName = 'HP Campus Student Program';
  } else if (laptop.brand.toLowerCase() === 'asus') {
    studentDiscountAmount = basePrice !== null ? Math.min(4000, Math.round(basePrice * 0.05)) : 4000;
    studentProgramName = 'ASUS Student Corner Discount';
  } else {
    studentDiscountAmount = basePrice !== null ? Math.min(3500, Math.round(basePrice * 0.05)) : 3500;
    studentProgramName = 'OEM Student Verification Pass';
  }

  // 2. Bank card instant cashback (HDFC / ICICI / SBI)
  const bankDiscountAmount = 3000;

  // 3. Old laptop exchange estimate
  const exchangeAmount = 4500;

  // Total discounts applied
  let totalSavings = 0;
  if (hasStudentId) totalSavings += studentDiscountAmount;
  if (applyBankDiscount) totalSavings += bankDiscountAmount;
  if (applyExchange) totalSavings += exchangeAmount;

  const effectivePrice = basePrice !== null ? Math.max(15000, basePrice - totalSavings) : null;
  const emiPerMonth = effectivePrice !== null ? Math.round(effectivePrice / 12) : null;

  const amazonOffer = getAmazonOffer(laptop);
  const brandOffer = getBrandDirectOffer(laptop);

  return (
    <div className={`bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs ${compact ? 'p-4' : 'p-6'}`}>
      
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
            <span>Student Savings Engine</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-stone-900 mt-1">
            Real Student Checkout Calculator
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Stack OEM student verification coupons, bank card cashbacks, and educational waivers.
          </p>
        </div>

        {/* Total savings badge */}
        <div className="text-right shrink-0">
          <div className="text-xs font-medium text-stone-500">You Save</div>
          <div className="text-lg sm:text-xl font-black text-emerald-600">
            ₹{totalSavings.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Interactive Toggle Controls */}
      <div className="py-4 space-y-3">
        
        {/* Student ID Verification */}
        <label className="flex items-center justify-between p-3 rounded-xl border border-stone-200 hover:border-stone-300 focus-within:ring-2 focus-within:ring-amber-500 focus-within:border-amber-500 transition-colors cursor-pointer bg-stone-50/50">
          <div className="flex items-center gap-2.5">
            <div className={`w-5 h-5 rounded flex items-center justify-center border ${hasStudentId ? 'bg-amber-600 border-amber-600 text-white' : 'border-stone-300 bg-white'}`}>
              {hasStudentId && <CheckCircle2 className="w-3.5 h-3.5" />}
            </div>
            <input 
              type="checkbox" 
              checked={hasStudentId} 
              onChange={e => setHasStudentId(e.target.checked)} 
              className="sr-only" 
            />
            <div>
              <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <span>College Student ID / UNiDAYS</span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">Verified</span>
              </div>
              <p className="text-[11px] text-stone-500 mt-0.5">
                {studentProgramName}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-600 shrink-0">
            -₹{studentDiscountAmount.toLocaleString('en-IN')}
          </span>
        </label>

        {/* Bank Card Instant Discount */}
        <label className="flex items-center justify-between p-3 rounded-xl border border-stone-200 hover:border-stone-300 focus-within:ring-2 focus-within:ring-amber-500 focus-within:border-amber-500 transition-colors cursor-pointer bg-stone-50/50">
          <div className="flex items-center gap-2.5">
            <div className={`w-5 h-5 rounded flex items-center justify-center border ${applyBankDiscount ? 'bg-amber-600 border-amber-600 text-white' : 'border-stone-300 bg-white'}`}>
              {applyBankDiscount && <CheckCircle2 className="w-3.5 h-3.5" />}
            </div>
            <input 
              type="checkbox" 
              checked={applyBankDiscount} 
              onChange={e => setApplyBankDiscount(e.target.checked)} 
              className="sr-only" 
            />
            <div>
              <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-stone-500" />
                <span>HDFC / ICICI / SBI Card Offer</span>
              </div>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Instant credit card checkout cashback
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-600 shrink-0">
            -₹{bankDiscountAmount.toLocaleString('en-IN')}
          </span>
        </label>

        {/* Old Laptop Exchange Bonus */}
        <label className="flex items-center justify-between p-3 rounded-xl border border-stone-200 hover:border-stone-300 focus-within:ring-2 focus-within:ring-amber-500 focus-within:border-amber-500 transition-colors cursor-pointer bg-stone-50/50">
          <div className="flex items-center gap-2.5">
            <div className={`w-5 h-5 rounded flex items-center justify-center border ${applyExchange ? 'bg-amber-600 border-amber-600 text-white' : 'border-stone-300 bg-white'}`}>
              {applyExchange && <CheckCircle2 className="w-3.5 h-3.5" />}
            </div>
            <input 
              type="checkbox" 
              checked={applyExchange} 
              onChange={e => setApplyExchange(e.target.checked)} 
              className="sr-only" 
            />
            <div>
              <div className="text-xs font-bold text-stone-900">
                Old Laptop Exchange Value
              </div>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Estimated trade-in credit for 3-5 yr old working laptop
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-600 shrink-0">
            -₹{exchangeAmount.toLocaleString('en-IN')}
          </span>
        </label>

      </div>

      {/* Effective Price Summary Box */}
      <div className="p-4 rounded-xl bg-stone-900 text-white mt-2">
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
              Net Effective Student Price
            </span>
            <div className="text-2xl sm:text-3xl font-black text-white mt-0.5 flex items-baseline gap-2">
              <span>{effectivePrice !== null ? `₹${effectivePrice.toLocaleString('en-IN')}` : 'Check live price'}</span>
              {basePrice !== null && (
                <span className="text-xs line-through text-stone-500 font-normal">
                  ₹{basePrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-amber-300 font-bold block">No-Cost EMI Option</span>
            <span className="text-xs text-stone-300 font-medium">
              {emiPerMonth !== null ? `₹${emiPerMonth.toLocaleString('en-IN')}/mo` : 'N/A'}
            </span>
            <span className="text-[9px] text-stone-400 block">(12 Months)</span>
          </div>
        </div>

        {/* Direct Action Links */}
        <div className="mt-4 pt-3 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[11px] text-stone-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Affiliate verified: Amazon India & Official Brand Stores</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            {amazonOffer && (
              <a
                href={amazonOffer.affiliate_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow transition-all cursor-pointer whitespace-nowrap shrink-0"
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
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 border border-stone-700 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{brandOffer.partner_name}</span>
                <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Verification Instructions Note */}
      <div className="mt-3 text-[11px] text-stone-500 flex items-start gap-1.5 px-1">
        <Info className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
        <span>
          To redeem at checkout: Use your college <code className="bg-stone-100 px-1 py-0.2 rounded font-mono text-[10px]">.edu</code> or <code className="bg-stone-100 px-1 py-0.2 rounded font-mono text-[10px]">.ac.in</code> email address or upload student ID on UNiDAYS / OEM verification gateway.
        </span>
      </div>

    </div>
  );
}
