import React from 'react';
import { Link } from '../router.tsx';
import { Laptop, ArrowLeft, Search, Compass } from 'lucide-react';

export function NotFoundView({ requestedSlug }: { requestedSlug?: string }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 sm:px-6 bg-stone-50">
      <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm">
        
        <div className="w-14 h-14 rounded-2xl bg-stone-100 text-stone-700 flex items-center justify-center mx-auto mb-5 border border-stone-200">
          <Laptop className="w-7 h-7 text-stone-500" />
        </div>

        <span className="text-xs font-bold uppercase tracking-wider text-stone-400 bg-stone-100 px-2.5 py-1 rounded-full">
          404 · Page Not Found
        </span>

        <h1 className="text-2xl font-bold text-stone-900 mt-4 tracking-tight">
          Laptop configuration not found
        </h1>

        <p className="text-xs sm:text-sm text-stone-500 mt-2 leading-relaxed">
          {requestedSlug
            ? `We couldn't find a verified laptop matching "${requestedSlug}" in our development catalog.`
            : 'The page or laptop model you are looking for has been moved or does not exist.'}
        </p>

        <div className="mt-8 space-y-2.5">
          <Link
            href="/quiz"
            className="w-full inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-stone-50 text-xs font-semibold py-3 rounded-xl transition-all shadow-sm"
          >
            <Compass className="w-4 h-4" />
            <span>Find your match in our Quiz</span>
          </Link>

          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 text-xs font-semibold py-3 rounded-xl transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Homepage</span>
          </Link>
        </div>

        <div className="mt-6 pt-6 border-t border-stone-100 text-[11px] text-stone-400">
          Tip: You can browse all verified laptops directly via our degree guides.
        </div>

      </div>
    </div>
  );
}
