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
  Info,
  Link2,
  Search,
  RotateCcw,
  AlertCircle,
  Check
} from 'lucide-react';
import { MonetizationSettings, AffiliateClickEvent } from '../types.ts';
import { REAL_LAPTOPS_CATALOG } from '../data/laptops.ts';
import {
  DEFAULT_AMAZON_ASSOCIATE_TAG,
  DEFAULT_AMAZON_LINKS,
  normalizeAmazonInput,
  buildAmazonAffiliateUrl
} from '../engine/affiliate.ts';
import { usePageMetadata } from '../utils/seo.ts';
import { useAuth } from '../context/AuthContext.tsx';

const DEFAULT_SETTINGS: MonetizationSettings = {
  amazonAssociateTag: DEFAULT_AMAZON_ASSOCIATE_TAG,
  earnKaroPublisherId: 'EK-IN-88219',
  flipkartAffiliateId: 'laptopmatch',
  cuelinksPublisherId: 'CL-88910',
  enableStudentCashbackNotes: true,
  customAmazonLinks: {}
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

  // Per-Laptop Amazon Link Editor States
  const [customLinks, setCustomLinks] = useState<Record<string, string>>({});
  const [linkSearch, setLinkSearch] = useState('');
  const [linkFilter, setLinkFilter] = useState<'all' | 'direct' | 'fallback'>('all');
  const [linksSavedSuccess, setLinksSavedSuccess] = useState(false);
  const [linksCopiedSuccess, setLinksCopiedSuccess] = useState(false);
  const [linksSaveError, setLinksSaveError] = useState<string | null>(null);

  // Dynamic Revenue Calculator States
  const [monthlyVisitors, setMonthlyVisitors] = useState<number>(15000);
  const [outboundClickRate, setOutboundClickRate] = useState<number>(12); // 12%
  const [purchaseConversionRate, setPurchaseConversionRate] = useState<number>(2.5); // 2.5%
  const [averageOrderValue] = useState<number>(64000); // ₹64,000 avg laptop in India
  const [commissionRate, setCommissionRate] = useState<number>(3.5); // 3.5% avg across Amazon & OEMs

  const { token } = useAuth();
  const [clickEvents, setClickEvents] = useState<AffiliateClickEvent[]>(SAMPLE_CLICK_EVENTS);
  const [clicksSource, setClicksSource] = useState<'sample' | 'live'>('sample');

  usePageMetadata({
    title: 'Monetization & Affiliate Control Center | LaptopMatch',
    description: 'Configure affiliate partner tags and per-laptop Amazon India product links for LaptopMatch.',
    canonicalPath: '/monetization',
    ogType: 'website'
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('laptopmatch_monetization_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const validLinks: Record<string, string> = {};
          if (
            parsed.customAmazonLinks &&
            typeof parsed.customAmazonLinks === 'object' &&
            !Array.isArray(parsed.customAmazonLinks)
          ) {
            for (const [k, v] of Object.entries(parsed.customAmazonLinks)) {
              if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && typeof v === 'string') {
                validLinks[k] = v;
              }
            }
          }
          setSettings({
            amazonAssociateTag: typeof parsed.amazonAssociateTag === 'string' ? parsed.amazonAssociateTag : DEFAULT_SETTINGS.amazonAssociateTag,
            earnKaroPublisherId: typeof parsed.earnKaroPublisherId === 'string' ? parsed.earnKaroPublisherId : DEFAULT_SETTINGS.earnKaroPublisherId,
            flipkartAffiliateId: typeof parsed.flipkartAffiliateId === 'string' ? parsed.flipkartAffiliateId : DEFAULT_SETTINGS.flipkartAffiliateId,
            cuelinksPublisherId: typeof parsed.cuelinksPublisherId === 'string' ? parsed.cuelinksPublisherId : DEFAULT_SETTINGS.cuelinksPublisherId,
            enableStudentCashbackNotes: typeof parsed.enableStudentCashbackNotes === 'boolean' ? parsed.enableStudentCashbackNotes : DEFAULT_SETTINGS.enableStudentCashbackNotes,
            customAmazonLinks: validLinks
          });
          setCustomLinks(validLinks);
        }
      }
    } catch {
      // Ignore unavailable or malformed localStorage
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setClickEvents(SAMPLE_CLICK_EVENTS);
      setClicksSource('sample');
      return;
    }

    let cancelled = false;
    fetch('/api/affiliate/clicks', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async res => {
        if (!res.ok) return null;
        return res.json();
      })
      .then(data => {
        if (cancelled) return;
        const rows = Array.isArray(data?.clicks) ? data.clicks : Array.isArray(data?.data) ? data.data : null;
        if (rows && rows.length > 0) {
          setClickEvents(rows);
          setClicksSource('live');
        } else {
          setClickEvents(SAMPLE_CLICK_EVENTS);
          setClicksSource('sample');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setClickEvents(SAMPLE_CLICK_EVENTS);
          setClicksSource('sample');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const activeAmazonTag = (settings.amazonAssociateTag || DEFAULT_AMAZON_ASSOCIATE_TAG).trim() || DEFAULT_AMAZON_ASSOCIATE_TAG;

  const persistAllSettings = (nextSettings: MonetizationSettings, nextLinks: Record<string, string>) => {
    const payload: MonetizationSettings = {
      ...nextSettings,
      customAmazonLinks: nextLinks
    };
    try {
      localStorage.setItem('laptopmatch_monetization_settings', JSON.stringify(payload));
    } catch {
      setLinksSaveError('Could not save settings in this browser storage.');
    }
    setSettings(payload);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    persistAllSettings(settings, customLinks);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleLinkInputChange = (slug: string, value: string) => {
    setLinksSaveError(null);
    setCustomLinks(prev => ({
      ...prev,
      [slug]: value
    }));
  };

  const handleResetLaptopLink = (slug: string) => {
    setLinksSaveError(null);
    const updated = { ...customLinks };
    delete updated[slug];
    setCustomLinks(updated);
    persistAllSettings(settings, updated);
    setLinksSavedSuccess(true);
    setTimeout(() => setLinksSavedSuccess(false), 2000);
  };

  const handleSaveProductLinks = (e: React.FormEvent) => {
    e.preventDefault();
    setLinksSaveError(null);
    const cleaned: Record<string, string> = {};

    for (const laptop of REAL_LAPTOPS_CATALOG) {
      const rawVal = (customLinks[laptop.slug] || '').trim();
      if (!rawVal) continue;
      const check = normalizeAmazonInput(rawVal, activeAmazonTag);
      if (!check.isValid) {
        setLinksSaveError(`${laptop.brand} ${laptop.model}: ${check.error}`);
        return;
      }
      cleaned[laptop.slug] = rawVal;
    }

    setCustomLinks(cleaned);
    persistAllSettings(settings, cleaned);
    setLinksSavedSuccess(true);
    setTimeout(() => setLinksSavedSuccess(false), 3000);
  };

  const handleCopyExportConfig = async () => {
    const merged: Record<string, string> = {};
    for (const laptop of REAL_LAPTOPS_CATALOG) {
      const rawVal = (customLinks[laptop.slug] || DEFAULT_AMAZON_LINKS[laptop.slug] || laptop.amazonUrl || laptop.amazonAsin || '').trim();
      if (rawVal) {
        const normalized = normalizeAmazonInput(rawVal, activeAmazonTag);
        if (normalized.isValid && normalized.url) {
          merged[laptop.slug] = normalized.url;
        }
      }
    }
    const snippet = `export const DEFAULT_AMAZON_LINKS: Record<string, string> = ${JSON.stringify(merged, null, 2)};`;
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(snippet);
      setLinksCopiedSuccess(true);
      setTimeout(() => setLinksCopiedSuccess(false), 2500);
    } catch {
      setLinksSaveError('Could not copy automatically. Please check browser clipboard permissions.');
    }
  };

  const getEffectiveDraftInput = (slug: string, fallbackCatalogVal?: string): string => {
    if (Object.prototype.hasOwnProperty.call(customLinks, slug)) {
      return customLinks[slug];
    }
    return DEFAULT_AMAZON_LINKS[slug] || fallbackCatalogVal || '';
  };

  const directCount = REAL_LAPTOPS_CATALOG.filter(laptop => {
    const val = getEffectiveDraftInput(laptop.slug, laptop.amazonUrl || laptop.amazonAsin).trim();
    return val.length > 0 && normalizeAmazonInput(val, activeAmazonTag).isValid;
  }).length;

  const filteredCatalogLaptops = REAL_LAPTOPS_CATALOG.filter(laptop => {
    const query = linkSearch.trim().toLowerCase();
    const matchesSearch = !query ||
      laptop.brand.toLowerCase().includes(query) ||
      laptop.model.toLowerCase().includes(query) ||
      laptop.slug.toLowerCase().includes(query);

    if (!matchesSearch) return false;

    const val = getEffectiveDraftInput(laptop.slug, laptop.amazonUrl || laptop.amazonAsin).trim();
    const hasValidDirect = val.length > 0 && normalizeAmazonInput(val, activeAmazonTag).isValid;

    if (linkFilter === 'direct') return hasValidDirect;
    if (linkFilter === 'fallback') return !hasValidDirect;
    return true;
  });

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
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-2">
              <Coins className="w-3.5 h-3.5 text-emerald-600" />
              <span>Revenue Engine & Monetization Architecture</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
              LaptopMatch Revenue Model & Control Center
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 max-w-3xl mt-1 leading-relaxed">
              Directly connect your affiliate partner networks (Amazon Associates India, EarnKaro, CueLinks, and OEM Educational Stores), configure per-laptop Amazon ASINs or URLs, and simulate monthly earnings projections.
            </p>
          </div>

          <a
            href="#amazon-product-links"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold shadow-xs transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Edit Laptop Amazon Links ({directCount}/{REAL_LAPTOPS_CATALOG.length})</span>
          </a>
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

        {/* Per-Laptop Amazon Product Link Manager */}
        <form id="amazon-product-links" onSubmit={handleSaveProductLinks} className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-5 mb-5">
            <div>
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-amber-600" />
                <h2 className="text-base font-bold text-stone-900">
                  Per-Laptop Amazon Product Links
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mt-1 tabular-nums">
                <span>{directCount} of {REAL_LAPTOPS_CATALOG.length} direct links set</span>
                <span aria-hidden="true">·</span>
                <span>Active tag: <code className="font-mono text-stone-800">{activeAmazonTag}</code></span>
                <span aria-hidden="true">·</span>
                <span>Accepts ASIN, amazon.in URL, or amzn.to link</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyExportConfig}
                className="py-2 px-4 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Copy formatted config snippet for permanent Vercel defaults"
              >
                {linksCopiedSuccess ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-stone-500" />}
                <span>{linksCopiedSuccess ? 'Copied Config' : 'Copy Config'}</span>
              </button>

              <button
                type="submit"
                className="py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Save Product Links</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={linkSearch}
                onChange={e => setLinkSearch(e.target.value)}
                placeholder="Search laptop model or brand..."
                className="w-full pl-8 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-stone-400"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setLinkFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  linkFilter === 'all' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                All ({REAL_LAPTOPS_CATALOG.length})
              </button>
              <button
                type="button"
                onClick={() => setLinkFilter('direct')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  linkFilter === 'direct' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Direct Link ({directCount})
              </button>
              <button
                type="button"
                onClick={() => setLinkFilter('fallback')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  linkFilter === 'fallback' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Search Fallback ({REAL_LAPTOPS_CATALOG.length - directCount})
              </button>
            </div>
          </div>

          {linksSaveError && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{linksSaveError}</span>
            </div>
          )}

          {linksSavedSuccess && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Amazon product links saved! All Buy on Amazon buttons now use these destinations.</span>
            </div>
          )}

          {/* Laptop Rows */}
          {filteredCatalogLaptops.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-stone-200 rounded-2xl">
              <p className="text-xs font-semibold text-stone-700">No laptops match your current filter.</p>
              <button
                type="button"
                onClick={() => {
                  setLinkSearch('');
                  setLinkFilter('all');
                }}
                className="mt-3 px-4 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-medium hover:bg-stone-800 transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {filteredCatalogLaptops.map(laptop => {
                const draftVal = getEffectiveDraftInput(laptop.slug, laptop.amazonUrl || laptop.amazonAsin);
                const trimmedDraft = draftVal.trim();
                const validation = trimmedDraft ? normalizeAmazonInput(trimmedDraft, activeAmazonTag) : null;
                const isInvalid = Boolean(trimmedDraft && validation && !validation.isValid);

                const previewResolved = buildAmazonAffiliateUrl(
                  { ...laptop, amazonUrl: undefined, amazonAsin: undefined },
                  trimmedDraft && validation?.isValid ? trimmedDraft : (DEFAULT_AMAZON_LINKS[laptop.slug] || laptop.amazonUrl || laptop.amazonAsin || ''),
                  activeAmazonTag
                );

                const statusText = isInvalid
                  ? 'Invalid Input'
                  : previewResolved.format === 'asin'
                  ? 'Direct ASIN'
                  : previewResolved.format === 'short-url'
                  ? 'Short Link'
                  : previewResolved.format === 'amazon-url'
                  ? 'Direct URL'
                  : 'Search Fallback';

                return (
                  <div key={laptop.id} className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="lg:w-1/3 min-w-0">
                      <div className="text-xs font-bold text-stone-900 truncate">
                        {laptop.brand} {laptop.model}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500 mt-0.5 tabular-nums">
                        <span>{laptop.ram}GB RAM</span>
                        <span aria-hidden="true">·</span>
                        <span>{laptop.storage}GB SSD</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold inline-flex items-center gap-1 ${
                          isInvalid
                            ? 'text-rose-600'
                            : previewResolved.isDirect
                            ? 'text-emerald-700'
                            : 'text-stone-500'
                        }`}>
                          {isInvalid ? (
                            <AlertCircle className="w-3 h-3" />
                          ) : previewResolved.isDirect ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : null}
                          <span>{statusText}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={draftVal}
                          onChange={e => handleLinkInputChange(laptop.slug, e.target.value)}
                          placeholder="Paste ASIN (e.g. B0B3C57XLR), amazon.in URL, or amzn.to link"
                          className={`w-full px-3 py-2 rounded-xl border font-mono text-xs text-stone-900 bg-stone-50 focus:bg-white focus:outline-none ${
                            isInvalid ? 'border-rose-400 focus:border-rose-500' : 'border-stone-200 focus:border-stone-400'
                          }`}
                        />

                        <a
                          href={previewResolved.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2 px-3 rounded-xl border border-stone-200 hover:border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                          title="Open resolved link in a new tab"
                        >
                          <span>Test Link</span>
                          <ExternalLink className="w-3 h-3 text-stone-400" />
                        </a>

                        {trimmedDraft.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleResetLaptopLink(laptop.slug)}
                            className="py-2 px-3 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-600 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            title="Reset back to Amazon search fallback"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset</span>
                          </button>
                        )}
                      </div>

                      {isInvalid && validation?.error ? (
                        <p className="text-[11px] text-rose-600 font-medium">{validation.error}</p>
                      ) : (
                        <p className="text-[11px] text-stone-400 font-mono truncate">
                          Resolved: {previewResolved.url}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-stone-500">
            <div className="flex items-start sm:items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                Saved links apply immediately in this browser. Use <strong>Copy Config</strong> to export your links and commit them to <code className="font-mono text-stone-700">DEFAULT_AMAZON_LINKS</code> so all Vercel visitors see them.
              </span>
            </div>
          </div>
        </form>

        {/* Live Click & Commission Log */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <MousePointerClick className="w-4 h-4 text-emerald-600" />
                <span>{clicksSource === 'live' ? 'Outbound Student Clicks & Referral Log' : 'Sample Outbound Click Preview'}</span>
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {clicksSource === 'live'
                  ? 'Recent tracked student clicks into partner checkout funnels'
                  : 'Example entries showing the referral feed format (sign in as an admin to view tracked clicks)'}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-stone-600 bg-stone-50 px-3 py-1 rounded-lg border border-stone-200">
              <span className={`w-2 h-2 rounded-full ${clicksSource === 'live' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              <span>{clicksSource === 'live' ? 'Admin Feed Active' : 'Sample Preview Data'}</span>
            </div>
          </div>

          <div className="divide-y divide-stone-100">
            {clickEvents.map(evt => (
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
