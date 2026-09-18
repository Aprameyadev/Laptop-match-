import React, { useState } from 'react';
import { Sparkles, X, MessageSquare, Bot } from 'lucide-react';
import { useRouter } from '../router.tsx';
import { ChatInterface } from './ChatInterface.tsx';

export function FloatingChatDrawer() {
  const { path } = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  // Hide if already on the full advisor view
  if (path === '/advisor' || path === '/chat') {
    return null;
  }

  // Detect if on a laptop detail page
  let currentLaptopSlug: string | undefined;
  if (path.startsWith('/laptops/')) {
    currentLaptopSlug = path.replace('/laptops/', '').split('?')[0];
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      
      {/* Expanded Floating Drawer / Popup */}
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-32px)] sm:w-[460px] animate-in fade-in slide-in-from-bottom-4 duration-200">
          <ChatInterface 
            contextLaptopSlug={currentLaptopSlug}
            isCompact={true}
            onClose={() => setIsOpen(false)}
          />
        </div>
      )}

      {/* Floating Action Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-full font-bold text-xs shadow-lg transition-all transform active:scale-95 cursor-pointer ${
            isOpen 
              ? 'bg-stone-900 text-white hover:bg-stone-800' 
              : 'bg-stone-900 hover:bg-stone-800 text-white border border-stone-700/60 hover:shadow-xl'
          }`}
          title="Ask Gemini Hardware Advisor"
        >
          {isOpen ? (
            <>
              <X className="w-4 h-4 text-stone-300" />
              <span>Close Advisor</span>
            </>
          ) : (
            <>
              <div className="relative">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              </div>
              <span>Ask AI Advisor</span>
              {currentLaptopSlug && (
                <span className="hidden sm:inline-block px-1.5 py-0.5 bg-amber-500/20 text-amber-300 rounded text-[10px] font-mono">
                  Active Model
                </span>
              )}
            </>
          )}
        </button>
      </div>

    </div>
  );
}
