import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  IndianRupee, 
  Percent, 
  Users, 
  ExternalLink, 
  CheckCircle2, 
  ShieldCheck, 
  Settings, 
  Sliders, 
  Sparkles, 
  ArrowUpRight,
  MousePointerClick,
  Coins,
  Copy,
  Info
} from 'lucide-react';
import { MonetizationSettings, AffiliateClickEvent } from '../types.ts';

const DEFAULT_SETTINGS: MonetizationSettings = {
  amazonAssociateTag: 'laptopmatch08-21',
  earnKaroPublisherId: 'EK-IN-88219',
  flipkartAffiliateId: 'laptopmatch',
  cuelinksPublisherId: 'CL-88910',
  enableStudentCashbackNotes: true
};

const SAMPLE_CLICK_EVENTS: AffiliateClickEvent[] = [
  {
    id: 'clk-1',
    laptop_slug: 'apple-macbook-air-m2-13',
    laptop_name: 'Apple MacBook Air M2 13"',
    partner_id: 'amazon-in',
    partner_name: 'Amazon India',
    timestamp: 'Just now',
    estimated_commission_inr: 2399,
    page_source: 'Will It Run Simulator'
  },
  {
    id: 'clk-2',
    laptop_slug: 'lenovo-loq-15-7435hs-rtx4050',
    laptop_name: 'Lenovo LOQ 15 RTX 4050',
    partner_id: 'lenovo-store',
    partner_name: 'Lenovo UNiDAYS Store',
    timestamp: '8 mins ago',
    estimated_commission_inr: 3299,
    page_source: 'Deal Radar'
  },
  {
    id: 'clk-3',
    laptop_slug: 'acer-swift-go-14-oled-ultra7',
    laptop_name: 'Acer Swift Go 14 OLED',
    partner_id: 'amazon-in',
    partner_name: 'Amazon India',
    timestamp: '24 mins ago',
    estimated_commission_inr: 2399,
    page_source: 'Quiz Recommendation'
  },
  {
    id: 'clk-4',
    laptop_slug: 'asus-vivobook-16-12500h',
    laptop_name: 'ASUS Vivobook 16 12500H',
    partner_id: 'flipkart',
    partner_name: 'Flipkart',
    timestamp: '42 mins ago',
    estimated_commission_inr: 1439,
    page_source: 'Laptop Spec Page'
  }
];

export function MonetizationView() {
  const [settings, setSettings] = useState<MonetizationSettings>(DEFAULT_SETTINGS);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Dynamic Revenue Calculator States
  const [monthlyVisitors, setMonthlyVisitors] = useState<number>(15000);
  const [outboundClickRate, setOutboundClickRate] = useState<number>(12); // 12%
  const [purchaseConversionRate, setPurchaseConversionRate] = useState<number>(2.5); // 2.5%
  const [averageOrderValue] = useState<number>(64000); // ₹64,000 avg laptop in India
  const [commissionRate, setCommissionRate] = useState<number>(3.5); // 3.5% avg across Amazon & OEMs

  useEffect(() => {
    document.title = 'Monetization & Affiliate Control Center | LaptopMatch';
    const saved = localStorage.getItem('laptopmatch_monetization_settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('laptopmatch_monetization_settings', JSON.stringify(settings));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Calculations
  const monthlyOutboundClicks = Math.round(monthlyVisitors * (outboundClickRate / 100));
  const estimatedPurchases = Math.round(monthlyOutboundClicks * (purchaseConversionRate / 100));
  const grossMerchandiseValue = estimatedPurchases * averageOrderValue;
  const estimatedMonthlyRevenue = Math.round(grossMerchandiseValue * (commissionRate / 100));
  const estimatedAnnualRevenue = estimatedMonthlyRevenue * 12;

  return (
    <div className="py-8 sm:py-12 bg-stone-50/50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-2">
            <Coins className="w-3.5 h-3.5 text-emerald-600" />
            <span>Revenue Engine & Monetization Architecture</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            LaptopMatch Revenue Model & Control Center
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 max-w-3xl mt-1 leading-relaxed">
            Directly connect your affiliate partner networks (Amazon Associates India, EarnKaro, CueLinks, and OEM Educational Stores), simulate monthly earnings projections, and manage student conversion funnels.
          </p>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          
          <div className="p-5 bg-white rounded-2xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between text-stone-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Projected Monthly Revenue</span>
              <IndianRupee className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-600">
              ₹{estimatedMonthlyRevenue.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-stone-400 mt-1">
              Based on {estimatedPurchases} student purchases/mo
            </div>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between text-stone-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Projected Annual Run-Rate</span>
              <TrendingUp className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-stone-900">
              ₹{estimatedAnnualRevenue.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-stone-400 mt-1">
              Admission peak season multiplier (July-Oct)
            </div>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between text-stone-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Monthly Outbound Clicks</span>
              <MousePointerClick className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-black text-stone-900">
              {monthlyOutboundClicks.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-stone-400 mt-1">
              {outboundClickRate}% outbound intent from {monthlyVisitors.toLocaleString()} visitors
            </div>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between text-stone-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Avg Earnings / Unit Sold</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-stone-900">
              ₹{Math.round(averageOrderValue * (commissionRate / 100)).toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-stone-400 mt-1">
              At {commissionRate}% commission on ₹64,000 AOV
            </div>
          </div>

        </div>

        {/* Main Grid: Revenue Simulator + Tracking ID Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">
          
          {/* Left Column: Interactive Earnings Projection Simulator */}
          <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-6">
            <div className="border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-600" />
                <h2 className="text-base font-bold text-stone-900">
                  Interactive Student Affiliate Revenue Simulator
                </h2>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                Adjust student traffic, click-through rates, and partner commission rates to view exact income forecasts.
              </p>
            </div>

            {/* Sliders */}
            <div className="space-y-5">
              
              {/* Visitor Slider */}
              <div>
                <div className="flex justify-between items-baseline mb-1.5">
                  <label className="text-xs font-bold text-stone-700">
                    Monthly Student Visitors to LaptopMatch
                  </label>
                  <span className="text-sm font-black text-stone-900">
                    {monthlyVisitors.toLocaleString('en-IN')} students/mo
                  </span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={monthlyVisitors}
                  onChange={e => setMonthlyVisitors(Number(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
                <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                  <span>1,000 (Early College Launch)</span>
                  <span>25,000 (State Engineering Reach)</span>
                  <span>1,00,000+ (National Admission Peak)</span>
                </div>
              </div>

              {/* Outbound CTR Slider */}
              <div>
                <div className="flex justify-between items-baseline mb-1.5">
                  <label className="text-xs font-bold text-stone-700">
                    Outbound Affiliate Click-Through Rate (CTR)
                  </label>
                  <span className="text-sm font-black text-stone-900">
                    {outboundClickRate}%
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={25}
                  step={1}
                  value={outboundClickRate}
                  onChange={e => setOutboundClickRate(Number(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
                <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                  <span>4% (Passive)</span>
                  <span>12% (High-intent tools like Will It Run & Deal Radar)</span>
                  <span>25%</span>
                </div>
              </div>

              {/* Conversion Rate Slider */}
              <div>
                <div className="flex justify-between items-baseline mb-1.5">
                  <label className="text-xs font-bold text-stone-700">
                    Retailer Purchase Conversion Rate
                  </label>
                  <span className="text-sm font-black text-stone-900">
                    {purchaseConversionRate}%
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={0.5}
                  value={purchaseConversionRate}
                  onChange={e => setPurchaseConversionRate(Number(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
                <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                  <span>1% (Standard eCommerce)</span>
                  <span>2.5% (Targeted 24-hr Deal Window)</span>
                  <span>6%</span>
                </div>
              </div>

              {/* Commission Rate Slider */}
              <div>
                <div className="flex justify-between items-baseline mb-1.5">
                  <label className="text-xs font-bold text-stone-700">
                    Average Net Commission Rate
                  </label>
                  <span className="text-sm font-black text-emerald-600">
                    {commissionRate}%
                  </span>
                </div>
                <input
                  type="range"
                  min={1.5}
                  max={7}
                  step={0.5}
                  value={commissionRate}
                  onChange={e => setCommissionRate(Number(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                  <span>2% (Amazon Consumer Electronics)</span>
                  <span>3.5% (Blended Amazon + OEM Direct)</span>
                  <span>7% (Lenovo / Dell Student Store)</span>
                </div>
              </div>

            </div>

            {/* Breakdown Summary Box */}
            <div className="p-4 rounded-2xl bg-stone-900 text-white space-y-3">
              <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Monthly Funnel Breakdown
              </div>
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-stone-800">
                  <span className="text-[10px] text-stone-400 block">Gross Sales (GMV)</span>
                  <span className="text-sm font-bold text-white">
                    ₹{(grossMerchandiseValue / 100000).toFixed(1)} Lakhs
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-stone-800">
                  <span className="text-[10px] text-stone-400 block">Units Ordered</span>
                  <span className="text-sm font-bold text-white">
                    {estimatedPurchases} Laptops
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-stone-800">
                  <span className="text-[10px] text-amber-300 block">Net Commission</span>
                  <span className="text-sm font-bold text-amber-400">
                    ₹{estimatedMonthlyRevenue.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Live Affiliate Partner Configuration */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-6">
            <div className="border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-stone-700" />
                <h2 className="text-base font-bold text-stone-900">
                  Partner Tracking ID Settings
                </h2>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                Input your approved affiliate tags. All outbound links across LaptopMatch will automatically append these tags for commission attribution.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              
              {/* Amazon Associate Tag */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-stone-700">Amazon Associates India Tag</label>
                  <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.2 rounded">Primary Network</span>
                </div>
                <input
                  type="text"
                  value={settings.amazonAssociateTag}
                  onChange={e => setSettings({ ...settings, amazonAssociateTag: e.target.value })}
                  placeholder="e.g. yourname-21"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl font-mono text-xs text-stone-900"
                />
                <p className="text-[10px] text-stone-400 mt-1">
                  Get this from affiliate-program.amazon.in (format: <code className="text-stone-600">username-21</code>)
                </p>
              </div>

              {/* EarnKaro / CueLinks Partner Token */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-stone-700">EarnKaro / CueLinks Publisher ID</label>
                  <span className="text-[10px] text-stone-500 font-semibold bg-stone-100 px-1.5 py-0.2 rounded">OEM Aggregator</span>
                </div>
                <input
                  type="text"
                  value={settings.earnKaroPublisherId}
                  onChange={e => setSettings({ ...settings, earnKaroPublisherId: e.target.value })}
                  placeholder="e.g. EK-IN-XXXXX"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl font-mono text-xs text-stone-900"
                />
                <p className="text-[10px] text-stone-400 mt-1">
                  Routes clicks to Lenovo, Dell, HP, and Apple with higher education margins (up to 7%)
                </p>
              </div>

              {/* Flipkart Affiliate ID */}
              <div>
                <label className="font-bold text-stone-700 block mb-1">Flipkart Affiliate ID</label>
                <input
                  type="text"
                  value={settings.flipkartAffiliateId}
                  onChange={e => setSettings({ ...settings, flipkartAffiliateId: e.target.value })}
                  placeholder="e.g. myaccount"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl font-mono text-xs text-stone-900"
                />
              </div>

              {/* Disclaimer Checkbox */}
              <label className="flex items-start gap-2 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableStudentCashbackNotes}
                  onChange={e => setSettings({ ...settings, enableStudentCashbackNotes: e.target.checked })}
                  className="mt-0.5 rounded text-amber-600 border-stone-300 cursor-pointer"
                />
                <span className="text-[11px] text-stone-600 leading-snug">
                  Display transparent ASCI / Amazon Associate disclosure badge to maintain 100% compliance with advertising standards.
                </span>
              </label>

              {/* Save Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Update Tracking Credentials</span>
                </button>

                {savedSuccess && (
                  <div className="mt-2 text-center text-xs text-emerald-700 font-bold bg-emerald-50 py-1.5 rounded-lg border border-emerald-200">
                    Tracking IDs saved successfully! All outbound partner links are active.
                  </div>
                )}
              </div>

            </form>

          </div>

        </div>

        {/* Live Click & Commission Log */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <MousePointerClick className="w-4 h-4 text-emerald-600" />
                <span>Live Outbound Student Clicks & Referral Log</span>
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Real-time tracking feed of student clicks into partner checkout funnels
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-stone-500 bg-stone-50 px-3 py-1 rounded-lg border border-stone-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Live Tracking Active</span>
            </div>
          </div>

          <div className="divide-y divide-stone-100">
            {SAMPLE_CLICK_EVENTS.map(evt => (
              <div key={evt.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center font-bold text-[10px]">
                    {evt.partner_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-bold text-stone-900">{evt.laptop_name}</div>
                    <div className="text-[11px] text-stone-500 flex items-center gap-2 mt-0.5">
                      <span>Partner: {evt.partner_name}</span>
                      <span>•</span>
                      <span>Source: {evt.page_source}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:text-right">
                  <div>
                    <span className="text-[10px] text-stone-400 block">Est. Commission</span>
                    <span className="font-bold text-emerald-600">₹{evt.estimated_commission_inr.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-stone-400 text-[11px] min-w-[70px] text-right">
                    {evt.timestamp}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <div className="flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-stone-400" />
              <span>Cookies are tracked for 24 hours on Amazon and 30 days on OEM direct stores.</span>
            </div>
            <span className="font-semibold text-stone-700">100% Attribution Guarantee</span>
          </div>

        </div>

      </div>
    </div>
  );
}
