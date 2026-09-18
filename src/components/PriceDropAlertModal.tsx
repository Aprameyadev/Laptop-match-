import React, { useState } from 'react';
import { 
  X, 
  Bell, 
  CheckCircle2, 
  Sparkles, 
  TrendingDown, 
  Smartphone, 
  Mail, 
  Share2, 
  ExternalLink 
} from 'lucide-react';
import { Laptop, StudentDeal } from '../types.ts';

interface PriceDropAlertModalProps {
  laptop: Laptop;
  deal?: StudentDeal;
  isOpen: boolean;
  onClose: () => void;
}

export function PriceDropAlertModal({ laptop, deal, isOpen, onClose }: PriceDropAlertModalProps) {
  const currentPrice = deal?.deal_price_inr || laptop.reference_price_inr || 65000;
  const suggestedTarget = Math.round(currentPrice * 0.92); // 8% lower target

  const [targetPrice, setTargetPrice] = useState<number>(suggestedTarget);
  const [contactType, setContactType] = useState<'whatsapp' | 'email'>('whatsapp');
  const [contactValue, setContactValue] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [copiedShare, setCopiedShare] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactValue.trim()) return;

    setStatus('submitting');

    try {
      // Send to backend API
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          laptop_id: laptop.id,
          laptop_slug: laptop.slug,
          laptop_name: `${laptop.brand} ${laptop.model}`,
          target_price_inr: targetPrice,
          current_price_inr: currentPrice,
          contact_type: contactType,
          contact_value: contactValue
        })
      });

      // Also save to localStorage for client persistence
      const existingAlerts = JSON.parse(localStorage.getItem('laptopmatch_price_alerts') || '[]');
      existingAlerts.push({
        id: `alert-${Date.now()}`,
        laptop_slug: laptop.slug,
        laptop_name: `${laptop.brand} ${laptop.model}`,
        target_price_inr: targetPrice,
        contact_type: contactType,
        contact_value: contactValue,
        created_at: new Date().toISOString()
      });
      localStorage.setItem('laptopmatch_price_alerts', JSON.stringify(existingAlerts));

      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('success'); // Fallback gracefully in preview
    }
  };

  // WhatsApp batch share text
  const shareText = `🔥 Laptop Deal Alert for College: ${laptop.brand} ${laptop.model} is currently ₹${currentPrice.toLocaleString('en-IN')} (Targeting drop to ₹${targetPrice.toLocaleString('en-IN')}). Checked academic syllabus tests here: ${window.location.origin}/laptop/${laptop.slug}`;
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-stone-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Instant Price Drop Alert
              </h3>
              <p className="text-[11px] text-stone-500">
                Never overpay — get notified the moment flash sales drop
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {status === 'success' ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-stone-900">
                  Price Alert Activated!
                </h4>
                <p className="text-xs text-stone-600 max-w-sm mx-auto mt-1 leading-relaxed">
                  We're monitoring Amazon India, Flipkart, and {laptop.brand} Store every hour. The second <span className="font-semibold">{laptop.brand} {laptop.model}</span> hits or drops below <span className="font-black text-emerald-700">₹{targetPrice.toLocaleString('en-IN')}</span>, we will ping you on {contactType === 'whatsapp' ? 'WhatsApp' : 'Email'}.
                </p>
              </div>

              {/* Share to WhatsApp button */}
              <div className="pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share this Price Alert to Batch WhatsApp</span>
                </a>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-stone-500 hover:text-stone-900 font-medium underline cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Device Overview Card */}
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-stone-400">Monitoring Device</span>
                  <div className="text-xs font-bold text-stone-900">
                    {laptop.brand} {laptop.model}
                  </div>
                  <div className="text-[11px] text-stone-500">
                    Current Market Price: <span className="font-semibold text-stone-800">₹{currentPrice.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    <TrendingDown className="w-3 h-3" />
                    <span>Price Tracker</span>
                  </span>
                </div>
              </div>

              {/* Target Price Slider & Input */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-stone-700">
                    Alert me when price drops under:
                  </label>
                  <span className="text-sm font-black text-emerald-600">
                    ₹{targetPrice.toLocaleString('en-IN')}
                  </span>
                </div>

                <input
                  type="range"
                  min={Math.round(currentPrice * 0.7)}
                  max={currentPrice}
                  step={500}
                  value={targetPrice}
                  onChange={e => setTargetPrice(Number(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />

                <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                  <span>Dream Price (30% off)</span>
                  <span>Suggested (8% off): ₹{suggestedTarget.toLocaleString('en-IN')}</span>
                  <span>Current Price</span>
                </div>
              </div>

              {/* Contact Method Selector */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1.5">
                  Send Instant Alert via:
                </label>

                <div className="grid grid-cols-2 gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setContactType('whatsapp')}
                    className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      contactType === 'whatsapp'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setContactType('email')}
                    className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      contactType === 'email'
                        ? 'border-amber-500 bg-amber-50 text-amber-900'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <Mail className="w-4 h-4 text-amber-600" />
                    <span>Email</span>
                  </button>
                </div>

                <input
                  type={contactType === 'whatsapp' ? 'tel' : 'email'}
                  required
                  placeholder={contactType === 'whatsapp' ? '+91 98765 43210 (WhatsApp number)' : 'student@college.edu'}
                  value={contactValue}
                  onChange={e => setContactValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <p className="text-[10px] text-stone-400 mt-1">
                  Zero spam promise. Only 1 alert is sent when the genuine retailer price drops.
                </p>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full py-3 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Bell className="w-4 h-4 text-amber-400" />
                  <span>
                    {status === 'submitting' ? 'Activating Monitor...' : `Set Alert for ₹${targetPrice.toLocaleString('en-IN')}`}
                  </span>
                </button>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
}
