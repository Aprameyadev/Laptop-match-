import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

export function PrivacyView() {
  return (
    <div className="py-12 sm:py-18 bg-stone-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        <div className="bg-white rounded-2xl border border-stone-200 p-8 sm:p-12 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
              Privacy & Data Policy
            </span>
            <h1 className="text-3xl font-extrabold text-stone-900 mt-3 tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-stone-500 text-xs mt-1">Effective date: September 2026</p>
          </div>

          <div className="space-y-6 text-sm text-stone-600 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-stone-900">1. Student Privacy by Design</h2>
              <p>
                LaptopMatch does not require user registration or account creation. You do not need to provide your legal name, student ID, university email address, or phone number to obtain laptop recommendations.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-stone-900">2. Client-Side Questionnaire State</h2>
              <p>
                Questionnaire answers (such as your chosen field of study, preferred budget, and portability habits) are stored locally in your browser's <code className="text-stone-800 bg-stone-100 px-1 py-0.5 rounded">localStorage</code> solely to preserve your session if you refresh the page or step backwards.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-stone-900">3. Analytics & Logging</h2>
              <p>
                We do not sell personal browsing behavior or questionnaire responses to third-party data brokers or behavioral advertising networks. Basic, privacy-respecting server access logs may be retained temporarily for server performance and security threat prevention.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-stone-900">4. Third-Party Links</h2>
              <p>
                When you click an external link to an official manufacturer or retailer specification portal, you are subject to that external website's privacy practices. We encourage reviewing their policies when leaving our site.
              </p>
            </section>
          </div>
        </div>

      </div>
    </div>
  );
}
