import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Flame, 
  Tag, 
  TrendingDown, 
  Bell, 
  Share2, 
  ExternalLink, 
  CreditCard, 
  GraduationCap, 
  Clock, 
  CheckCircle2, 
  Filter, 
  ArrowRight,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { Link } from '../router.tsx';
import { getAllStudentDeals } from '../engine/deals.ts';
import { StudentDeal, Laptop } from '../types.ts';
import { PriceDropAlertModal } from '../components/PriceDropAlertModal.tsx';
import { usePageMetadata } from '../utils/seo.ts';
import { getAmazonOffer, getBrandDirectOffer } from '../engine/affiliate.ts';

type DealFilter = 'all' | 'under-50k' | 'under-70k' | 'engineering' | 'apple' | 'max-discount';

export function DealsView() {
  const [deals, setDeals] = useState<StudentDeal[]>([]);
  const [filter, setFilter] = useState<DealFilter>('all');
  const [selectedDealForAlert, setSelectedDealForAlert] = useState<StudentDeal | null>(null);
  const [copiedDealId, setCopiedDealId] = useState<string | null>(null);

  usePageMetadata({
    title: 'Student Laptop Deals & Price Drops (2026) – Save up to ₹25,000 | LaptopMatch',
    description: 'Track verified student laptop deals, OEM education discounts, and instant bank card offers. Real price history and price drop alerts for university students.',
    canonicalPath: '/deals',
    ogType: 'website',
    keywords: [
      'student laptop deals',
      'college laptop discounts india',
      'macbook student discount',
      'gaming laptop deals under 70000'
    ]
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    setDeals(getAllStudentDeals());
  }, []);

  // Filter logic
  const filteredDeals = deals.filter(deal => {
    if (filter === 'under-50k') return deal.deal_price_inr <= 50000;
    if (filter === 'under-70k') return deal.deal_price_inr <= 70000;
    if (filter === 'engineering') return deal.laptop.gpu_vram.includes('GB') || deal.laptop.engineering_score >= 80;
    if (filter === 'apple') return deal.laptop.brand.toLowerCase() === 'apple';
    if (filter === 'max-discount') return deal.discount_percentage >= 25;
    return true;
  });

  // Top highlight deal (Apple M2 or Lenovo LOQ)
  const spotlightDeal = deals[0];

  const handleShareWhatsApp = (deal: StudentDeal) => {
    const text = `College Laptop Deal Alert: ${deal.laptop.brand} ${deal.laptop.model} is around ₹${deal.deal_price_inr.toLocaleString('en-IN')} (Indicative savings ₹${deal.discount_amount_inr.toLocaleString('en-IN')}). Check specs & syllabus fit here: ${window.location.origin}/laptops/${deal.laptop.slug}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLink = async (deal: StudentDeal) => {
    const url = `${window.location.origin}/laptops/${deal.laptop.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedDealId(deal.id);
      setTimeout(() => setCopiedDealId(null), 2500);
    } catch {
      setCopiedDealId(null);
    }
  };

  return (
    <div className="py-8 sm:py-12 bg-stone-50/50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-stone-500 mb-4">
          <Link href="/" className="hover:text-stone-900 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-stone-900 font-medium">Student Deals Radar</span>
        </div>

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold mb-2">
              <Flame className="w-3.5 h-3.5 text-rose-600" />
              <span>Real-Time College Price Drops</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
              Student Laptop Deal Radar
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mt-1 leading-relaxed">
              Real-time discounts from Amazon India, Flipkart, and official OEM university stores. Stacking educational verification, bank card instant discounts, and trade-in bonuses.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500 shrink-0">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>Indicative student deals — verify live price at retailer</span>
          </div>
        </div>

        {/* Top Spotlight Hero Deal */}
        {spotlightDeal && (
          <div className="mb-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-stone-900 via-stone-850 to-stone-900 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-black uppercase tracking-wider">
                    Deal of the Day
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[11px] font-bold">
                    Save ₹{spotlightDeal.discount_amount_inr.toLocaleString('en-IN')} ({spotlightDeal.discount_percentage}% OFF)
                  </span>
                  <span className="text-xs text-stone-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{spotlightDeal.expires_at_label}</span>
                  </span>
                </div>

                <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight">
                  {spotlightDeal.laptop.brand} {spotlightDeal.laptop.model}
                </h2>

                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  {spotlightDeal.deal_reason}
                </p>

                {/* Key Specs Row */}
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-stone-800 text-stone-300">
                    {spotlightDeal.laptop.cpu}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-stone-800 text-stone-300">
                    {spotlightDeal.laptop.ram}GB RAM
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-stone-800 text-stone-300">
                    {spotlightDeal.laptop.storage}GB SSD
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-stone-800 text-stone-300">
                    {spotlightDeal.laptop.battery}
                  </span>
                </div>
              </div>

              {/* Price & Action Box */}
              <div className="p-5 rounded-2xl bg-stone-800/80 border border-stone-700/80 lg:min-w-[300px] shrink-0 space-y-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-stone-400">Current Deal Price</span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl sm:text-3xl font-black text-white">
                      ₹{spotlightDeal.deal_price_inr.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs line-through text-stone-500">
                      ₹{spotlightDeal.mrp_inr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                    Effective Student Price: ~₹{spotlightDeal.effective_student_price_inr.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="space-y-2">
                  <a
                    href={getAmazonOffer(spotlightDeal.laptop)?.affiliate_url || spotlightDeal.retailer_offers[0]?.redirectUrl || `/laptops/${spotlightDeal.laptop.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>Buy on Amazon</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {(() => {
                    const brandOffer = getBrandDirectOffer(spotlightDeal.laptop);
                    if (!brandOffer) return null;
                    return (
                      <a
                        href={brandOffer.affiliate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{brandOffer.partner_name}</span>
                        <ExternalLink className="w-3 h-3 text-stone-400" />
                      </a>
                    );
                  })()}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDealForAlert(spotlightDeal)}
                      className="py-2 px-3 rounded-lg bg-stone-700 hover:bg-stone-600 text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Bell className="w-3 h-3 text-amber-400" />
                      <span>Set Alert</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShareWhatsApp(spotlightDeal)}
                      className="py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 text-xs scrollbar-none">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              filter === 'all'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
            }`}
          >
            All Live Deals ({deals.length})
          </button>

          <button
            onClick={() => setFilter('under-50k')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              filter === 'under-50k'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
            }`}
          >
            Under ₹50,000 Budget
          </button>

          <button
            onClick={() => setFilter('under-70k')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              filter === 'under-70k'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
            }`}
          >
            Under ₹70,000 Sweet Spot
          </button>

          <button
            onClick={() => setFilter('engineering')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              filter === 'engineering'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
            }`}
          >
            Engineering CAD & AI Deals
          </button>

          <button
            onClick={() => setFilter('apple')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              filter === 'apple'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
            }`}
          >
            Apple MacBooks (Edu Offers)
          </button>

          <button
            onClick={() => setFilter('max-discount')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              filter === 'max-discount'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
            }`}
          >
            25%+ Steep Discounts 🔥
          </button>
        </div>

        {/* Deals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredDeals.map(deal => (
            <div
              key={deal.id}
              className="bg-white rounded-3xl border border-stone-200 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
            >
              
              {/* Card Top */}
              <div className="p-5 space-y-3">
                
                {/* Badges Bar */}
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    deal.deal_badge === 'ALL-TIME LOW' ? 'bg-emerald-100 text-emerald-800' :
                    deal.deal_badge === 'FLASH DEAL' ? 'bg-rose-100 text-rose-800' :
                    deal.deal_badge === 'STUDENT SPECIAL' ? 'bg-amber-100 text-amber-900' :
                    'bg-indigo-100 text-indigo-800'
                  }`}>
                    {deal.deal_badge}
                  </span>

                  <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-lg">
                    Save ₹{deal.discount_amount_inr.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Laptop Title */}
                <div>
                  <Link
                    href={`/laptops/${deal.laptop.slug}`}
                    className="text-base font-extrabold text-stone-900 hover:text-amber-700 transition-colors line-clamp-1"
                  >
                    {deal.laptop.brand} {deal.laptop.model}
                  </Link>
                  <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                    {deal.deal_reason}
                  </p>
                </div>

                {/* Pricing Box */}
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-100">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-stone-400">Deal Price</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-stone-900">
                          ₹{deal.deal_price_inr.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs line-through text-stone-400">
                          ₹{deal.mrp_inr.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      {deal.discount_percentage}% OFF
                    </span>
                  </div>

                  <div className="mt-2 pt-2 border-t border-stone-200/60 flex items-center justify-between text-[11px]">
                    <span className="text-stone-500">With Student Pass + Card:</span>
                    <span className="font-extrabold text-emerald-700">
                      ₹{deal.effective_student_price_inr.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Multi-Store Comparison Rows */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] uppercase font-bold text-stone-400 block">
                    Available Live Stores
                  </span>

                  {deal.retailer_offers.map((offer, idx) => {
                    const isAmazon = offer.domain === 'amazon.in';
                    const resolvedHref = isAmazon
                      ? (getAmazonOffer(deal.laptop)?.affiliate_url || offer.redirectUrl)
                      : offer.redirectUrl;
                    return (
                      <a
                        key={idx}
                        href={resolvedHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-2 rounded-xl hover:bg-stone-50 border border-stone-100 hover:border-stone-200 transition-colors text-xs"
                      >
                        <span className="text-stone-700 font-medium">{offer.retailer}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-stone-900 tabular-nums">₹{offer.price.toLocaleString('en-IN')}</span>
                          <ExternalLink className="w-3 h-3 text-stone-400" />
                        </div>
                      </a>
                    );
                  })}
                </div>

              </div>

              {/* Card Footer Actions */}
              <div className="p-5 pt-0 border-t border-stone-100 mt-2 space-y-2">
                <a
                  href={getAmazonOffer(deal.laptop)?.affiliate_url || deal.retailer_offers[0]?.redirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Buy on Amazon</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDealForAlert(deal)}
                    className="py-2 px-2.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-700 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Bell className="w-3 h-3 text-amber-600" />
                    <span>Price Alert</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShareWhatsApp(deal)}
                    className="py-2 px-2.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3 h-3 text-emerald-600" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
          {filteredDeals.length === 0 && (
            <div className="col-span-full bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-3">
              <p className="text-sm font-bold text-stone-900">No deals match this filter right now.</p>
              <p className="text-xs text-stone-500">Try clearing the filter to browse all student laptops and offers.</p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Clear Filter
              </button>
            </div>
          )}
        </div>

        {/* Why Buy Through LaptopMatch Trust Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs mb-12">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-stone-900">
              The LaptopMatch Verified Student Price Guarantee
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-stone-600">
            <div>
              <div className="font-bold text-stone-900 mb-1">1. Stacking OEM & Bank Offers</div>
              <p>We combine manufacturer educational student programs with bank card cashback schedules so you never pay retail price.</p>
            </div>
            <div>
              <div className="font-bold text-stone-900 mb-1">2. Transparent Affiliate Model</div>
              <p>When you purchase through partner links, LaptopMatch earns a small referral commission at zero extra cost to you. This keeps our academic algorithms 100% free.</p>
            </div>
            <div>
              <div className="font-bold text-stone-900 mb-1">3. Syllabus Tested First</div>
              <p>Every discounted laptop listed here is tested against university coursework benchmarks before being approved onto the Deal Radar.</p>
            </div>
          </div>
        </div>

      </div>

      {/* Price Drop Alert Modal */}
      {selectedDealForAlert && (
        <PriceDropAlertModal
          laptop={selectedDealForAlert.laptop}
          deal={selectedDealForAlert}
          isOpen={!!selectedDealForAlert}
          onClose={() => setSelectedDealForAlert(null)}
        />
      )}
    </div>
  );
}
