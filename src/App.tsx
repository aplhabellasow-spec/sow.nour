import React, { useState } from 'react';
import { QuranReader } from './components/QuranReader';
import { Moon, Radio, Share2, Check } from 'lucide-react';

export default function App() {
  const [copied, setCopied] = useState(false);

  const handleShareApp = async () => {
    let shareUrl = window.location.href;
    try {
      const url = new URL(window.location.href);
      shareUrl = url.href;
    } catch {
      shareUrl = window.location.href;
    }

    const shareData = {
      title: 'القرآن الكريم - Le Saint Coran',
      text: 'Accédez directement au Saint Coran en ligne (Lecture 604 pages, 114 Sourates, Audio des Cheikhs).',
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          copyToClipboard(shareUrl);
        }
      }
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = (urlToCopy?: string) => {
    const targetUrl = urlToCopy || window.location.href;
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-stone-800 flex flex-col font-sans selection:bg-teal-700 selection:text-white relative">
      {copied && (
        <div className="fixed top-20 right-4 z-50 bg-teal-900 text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 border border-teal-700 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Lien de l'application copié !</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FDFCF8]/90 backdrop-blur-md border-b border-stone-200/80 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-900 flex items-center justify-center shadow-md border border-teal-800 shrink-0">
              <Moon className="w-6 h-6 text-amber-300 fill-amber-300/30" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-arabic font-bold text-teal-900 leading-none">
                  القرآن الكريم
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-amber-50 px-3.5 py-1.5 rounded-2xl border border-amber-200 text-amber-950 text-xs font-bold">
              <Radio className="w-3.5 h-3.5 text-teal-700 animate-pulse" />
              <span>Audio des Cheikhs (24 Récitateurs)</span>
            </div>

            <button
              onClick={handleShareApp}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs transition-all shadow-sm cursor-pointer border border-teal-700 active:scale-95"
              title="Partager l'application"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span className="hidden xs:inline">Copié !</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-amber-300" />
                  <span>Partager</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1700px] w-full mx-auto px-2 sm:px-4 lg:px-6 py-3 sm:py-6">
        <QuranReader />
      </main>

      <footer className="border-t border-stone-200/80 bg-stone-100/60 py-8 text-center text-xs text-stone-500 mt-12">
        <div className="max-w-7xl mx-auto px-4 space-y-1.5">
          <p className="text-stone-800 font-arabic font-bold text-lg tracking-wide">
            القرآن الكريم
          </p>
          <p className="text-amber-800 font-semibold text-xs tracking-wider">
            Sow Nour
          </p>
        </div>
      </footer>
    </div>
  );
}
