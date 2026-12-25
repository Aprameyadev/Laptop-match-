import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';

const INITIAL_FORM = {
  name: '',
  email: '',
  category: 'Hardware spec update / Correction',
  message: ''
};

export function ContactView() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.category,
          message: form.message.trim()
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data?.error === 'string' ? data.error : 'Could not send your message. Please check your entries and try again.');
        return;
      }

      setSubmitted(true);
    } catch {
      setError('Unable to reach the server. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 sm:py-18 bg-stone-50 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        
        <div className="bg-white rounded-2xl border border-stone-200 p-8 sm:p-10 shadow-sm">
          
          <div className="mb-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
              Get in Touch
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-3 tracking-tight">
              Contact LaptopMatch
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              Have a question about student laptop compatibility or spotted a specification discrepancy? Send us a note.
            </p>
          </div>

          {submitted ? (
            <div className="p-8 text-center bg-stone-50 rounded-xl border border-stone-200 space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-stone-900">Message received</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Thank you for reaching out. We review specification corrections and student inquiries regularly.
              </p>
              <button
                type="button"
                onClick={() => { setSubmitted(false); setError(null); setForm(INITIAL_FORM); }}
                className="mt-4 px-4 py-2 bg-stone-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {error && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="contact-name" className="block font-semibold text-stone-700 mb-1">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Priya Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900 text-stone-900 text-xs"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block font-semibold text-stone-700 mb-1">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="name@university.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900 text-stone-900 text-xs"
                />
              </div>

              <div>
                <label htmlFor="contact-category" className="block font-semibold text-stone-700 mb-1">Inquiry Topic</label>
                <select
                  id="contact-category"
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900 text-stone-900 text-xs"
                >
                  <option>Hardware spec update / Correction</option>
                  <option>Degree software requirement question</option>
                  <option>University student organization outreach</option>
                  <option>General feedback</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block font-semibold text-stone-700 mb-1">Message</label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  minLength={10}
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe the laptop model, degree requirement, or question..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900 text-stone-900 text-xs"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-stone-50 font-semibold py-3 rounded-xl transition-all shadow-sm cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
