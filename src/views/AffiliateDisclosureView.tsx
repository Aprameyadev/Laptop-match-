import React from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, ExternalLink, Scale, HelpCircle } from 'lucide-react';
import { AFFILIATE_PARTNER_CONFIGS } from '../engine/affiliate.ts';

export function AffiliateDisclosureView() {
  return (
    <div className="py-12 sm:py-18 bg-stone-50 min-h-screen text-stone-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        <div className="bg-white rounded-2xl border border-stone-200 p-8 sm:p-12 shadow-sm space-y-8">
          
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-700 mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-stone-600" />
              <span>Full Consumer Transparency & Trust</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              Affiliate Disclosure & Editorial Independence
            </h1>
            <p className="text-stone-500 text-xs mt-1">Compliance with FTC & ASCI digital disclosure guidelines • Updated September 2026</p>
          </div>

          <div className="space-y-6 text-sm text-stone-600 leading-relaxed">
            
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <Scale className="w-5 h-5 text-stone-700" />
                <span>1. Our Editorial Independence Guarantee</span>
              </h2>
              <p>
                LaptopMatch is an independent decision tool built to help university students choose the right laptop based on their academic course, software requirements, and budget. Our recommendation system is powered by a <strong>deterministic, explainable mathematical scoring engine</strong>.
              </p>
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-stone-800 text-xs font-medium space-y-1">
                <p className="font-bold text-stone-900">Non-Negotiable Editorial Principles:</p>
                <ul className="list-disc pl-4 space-y-1 text-stone-600">
                  <li>Retailers and manufacturers <strong>cannot pay</strong> to increase their match percentage or rank higher in recommendations.</li>
                  <li>Our scoring algorithms evaluate only verified technical specifications, benchmark performance, thermal headroom, battery capacity, and price constraints.</li>
                  <li>Laptops are never recommended solely because an affiliate program exists for them.</li>
                </ul>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <ExternalLink className="w-5 h-5 text-stone-700" />
                <span>2. How Affiliate Links Work</span>
              </h2>
              <p>
                For recommended laptops in our catalog, if an affiliate program is active with a verified partner retailer, LaptopMatch generates an outbound affiliate link. When you click one of these buttons and complete an eligible purchase, LaptopMatch may earn a referral commission from the retailer.
              </p>
              <p className="font-semibold text-stone-900">
                This commission comes directly from the retailer's marketing budget at absolutely zero additional cost to you. The price you pay is identical whether you use our link or navigate to the retailer independently.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-stone-900">3. Active Partner Retailers</h2>
              <p>
                We only generate affiliate links for established, verified retailers that carry authentic student warranties and reliable return policies:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {AFFILIATE_PARTNER_CONFIGS.map(partner => (
                  <div key={partner.id} className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">{partner.name}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-stone-200/70 text-stone-700">
                        {partner.type === 'marketplace' ? 'Marketplace' : 'Direct Manufacturer'}
                      </span>
                    </div>
                    <p className="text-stone-500 text-[11px]">{partner.domain} • {partner.disclosure_badge}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-stone-900">4. Redirect Security & Allowlist Enforcement</h2>
              <p>
                To prevent open-redirect exploits and malicious phishing links, every outgoing merchant link on LaptopMatch is safely verified by our backend server (<code className="px-1.5 py-0.5 rounded bg-stone-100 font-mono text-xs">/api/redirect</code>) against a strict retailer allowlist. Any unverified or third-party domain is blocked immediately.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-stone-700" />
                <span>5. Verification Obligation for Students</span>
              </h2>
              <p>
                Laptop pricing, campus discount coupons (such as UNiDAYS or Student Beans), bundled accessories, and inventory availability fluctuate frequently. LaptopMatch displays verified manufacturer spec sheets and reference pricing, but we urge students to verify the final checkout cart on the official retailer's site before completing a purchase.
              </p>
            </section>

          </div>

        </div>

      </div>
    </div>
  );
}
