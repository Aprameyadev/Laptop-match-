import React from 'react';

export function TermsView() {
  return (
    <div className="py-12 sm:py-18 bg-stone-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        <div className="bg-white rounded-2xl border border-stone-200 p-8 sm:p-12 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
              Legal
            </span>
            <h1 className="text-3xl font-extrabold text-stone-900 mt-3 tracking-tight">
              Terms of Service
            </h1>
            <p className="text-stone-500 text-xs mt-1">Effective date: September 2026</p>
          </div>

          <div className="space-y-6 text-sm text-stone-600 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-stone-900">1. Information & Guidance Disclaimer</h2>
              <p>
                LaptopMatch provides automated hardware suitability evaluations for academic use cases. While our technical specifications are cross-referenced with manufacturer technical documentation, manufacturers occasionally revise components (such as display panel suppliers, Wi-Fi chipsets, or battery capacities) between production batches without prior notice.
              </p>
              <p>
                Recommendations do not constitute an endorsement, warranty, or contractual guarantee of compatibility. Always verify your university department's official software and hardware requirements before purchasing.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-stone-900">2. Pricing & Merchant Transactions</h2>
              <p>
                LaptopMatch is not a direct merchant or reseller. All financial transactions, deliveries, and warranty support are handled exclusively by the respective retailer or original equipment manufacturer.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-stone-900">3. Acceptable Use</h2>
              <p>
                You agree to use LaptopMatch solely for personal, non-commercial decision making. Automated scraping or reverse-engineering of the recommendation engine is strictly prohibited.
              </p>
            </section>
          </div>
        </div>

      </div>
    </div>
  );
}
