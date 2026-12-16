import { Download, Share2, Info, X, Monitor, Smartphone, Apple, Globe } from "lucide-react";
import { useState, useEffect } from "react";
import { useI18n, LANGS } from "../lib/i18n";

export function TopNav() {
  const { t, lang, setLang } = useI18n();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
      }
    } else {
      setShowInstallGuide(true);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Blocly Tools',
      text: 'A unified digital toolkit for developers and creators.',
      url: window.location.origin,
    };
    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // user cancelled or error
      }
    } else {
      navigator.clipboard.writeText(window.location.origin);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <>
      <header className="w-full sticky top-0 z-40 border-b border-white/70 bg-white/82 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-5 h-[72px] flex items-center justify-between gap-3.5">
          <a href="/" className="flex items-center gap-3 text-[#0A0A0A]">
            <span className="w-10 h-10 rounded-2xl bg-[linear-gradient(145deg,#EAF2FF_0%,#FFFFFF_58%,#D9E8FF_100%)] border border-[#DCE7F7] flex items-center justify-center shadow-[0_8px_24px_rgba(20,107,255,0.08)]">
              <img src="/logo.svg" alt="BTools" className="w-[26px] h-[26px] object-contain block flex-none" />
            </span>
            <span className="font-bold text-[19px] tracking-[-0.03em]">BTools</span>
          </a>
          <nav className="flex items-center gap-2 sm:gap-2.5">
            <a
              href="/"
              className="hidden md:flex min-h-[42px] items-center px-3.5 rounded-xl text-[#111111] text-[14.5px] font-semibold hover:bg-[#EEF5FF] hover:text-[#146BFF] transition-colors"
            >
              {t("navTools")}
            </a>

            <label className="flex min-h-[42px] items-center gap-1.5 text-[#111111] cursor-pointer px-3 rounded-xl hover:bg-[#F8FAFC] transition-colors" title="Language">
              <Globe className="w-[15px] h-[15px]" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as any)}
                aria-label="Language"
                className="bg-transparent text-[14px] sm:text-[14.5px] font-semibold cursor-pointer focus:outline-none hover:text-[#146BFF] appearance-none"
              >
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              onClick={handleShare}
              className="flex min-h-[42px] items-center gap-1.5 text-[#111111] text-[14px] sm:text-[14.5px] font-semibold px-3 rounded-xl hover:bg-[#F8FAFC] hover:text-[#146BFF] transition-colors cursor-pointer"
              title={t("navShare")}
            >
              <Share2 className="w-[15px] h-[15px]" />
              <span className="hidden lg:inline">{t("navShare")}</span>
            </button>

            <button
              onClick={() => setShowInstallGuide(true)}
              className="flex min-h-[42px] items-center gap-1.5 text-[#111111] text-[14px] sm:text-[14.5px] font-semibold px-3 rounded-xl hover:bg-[#F8FAFC] hover:text-[#146BFF] transition-colors cursor-pointer"
              title={t("navGuide")}
            >
              <Info className="w-[15px] h-[15px]" />
              <span className="hidden lg:inline">{t("navGuide")}</span>
            </button>

            <button
              onClick={handleInstallClick}
              className="flex min-h-[42px] items-center gap-1.5 text-white text-[14px] sm:text-[14.5px] font-semibold border border-[#146BFF] bg-[#146BFF] rounded-xl px-3.5 hover:bg-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer shadow-[0_8px_20px_rgba(20,107,255,0.18)]"
            >
              <Download className="w-[14px] h-[14px]" />
              <span className="hidden sm:inline">{t("navInstall")}</span>
            </button>

            <a
              href="https://x.com/clover_himself"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow on X"
              title="Follow on X"
              className="flex min-h-[42px] items-center justify-center text-[#111111] border border-[#E5E7EB] rounded-xl w-[42px] sm:w-auto sm:px-3.5 gap-2 hover:bg-[#EEF5FF] transition-colors"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="w-[14px] h-[14px] fill-current">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span className="hidden sm:inline text-[14px] sm:text-[14.5px] font-semibold">Follow</span>
            </a>
          </nav>
        </div>
      </header>

      {showInstallGuide && (
        <div className="fixed inset-0 bg-[#111111]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] max-w-xl w-full rounded-2xl shadow-[0_24px_80px_rgba(15,23,42,0.16)] flex flex-col max-h-[90vh]">
             <div className="flex items-center justify-between p-4 border-b border-[#E5E7EB]">
                <h2 className="font-bold text-lg text-[#111111]">Install Guide</h2>
                <button onClick={() => setShowInstallGuide(false)} className="p-1.5 hover:bg-[#EEF5FF] border border-transparent hover:border-[#E5E7EB] rounded-lg transition-colors text-[#111111]">
                   <X className="w-5 h-5"/>
                </button>
             </div>
             <div className="p-6 overflow-y-auto space-y-6">
                <p className="text-[14px] text-[#111111]/80 leading-relaxed font-medium">
                   BTools is a Progressive Web App (PWA). You can install it on your device for a native app experience, an app drawer icon, and offline access without needing an App Store.
                </p>

                <div className="space-y-3 bg-white p-4 border border-[#E5E7EB]/10 rounded-sm">
                   <h3 className="font-bold flex items-center gap-2 text-[#111111]">
                     <Monitor className="w-[18px] h-[18px]"/> Desktop (Chrome / Edge)
                   </h3>
                   <ul className="text-[14px] space-y-2 list-disc pl-5 text-[#111111]/70 leading-relaxed">
                      <li>Click the <strong>"Install App"</strong> button in the top navigation above.</li>
                      <li>Alternatively, look for the install icon (a monitor with a downward arrow &#10515;) in the right side of your browser's address bar.</li>
                      <li>Click it and select "Install". The app will open in its own window and appear in your operating system's application menu.</li>
                   </ul>
                </div>

                <div className="space-y-3 bg-white p-4 border border-[#E5E7EB]/10 rounded-sm">
                   <h3 className="font-bold flex items-center gap-2 text-[#111111]">
                     <Smartphone className="w-[18px] h-[18px]"/> Android (Chrome)
                   </h3>
                   <ul className="text-[14px] space-y-2 list-disc pl-5 text-[#111111]/70 leading-relaxed">
                      <li>Tap the three dots menu (<strong>&vellip;</strong>) in the top right corner.</li>
                      <li>Scroll down and tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</li>
                      <li>Confirm the prompt. BTools will be installed straight to your device app drawer and home screen like a normal mobile app.</li>
                   </ul>
                </div>

                <div className="space-y-3 bg-white p-4 border border-[#E5E7EB]/10 rounded-sm">
                   <h3 className="font-bold flex items-center gap-2 text-[#111111]">
                     <Apple className="w-[18px] h-[18px]"/> iOS (Safari)
                   </h3>
                   <ul className="text-[14px] space-y-2 list-disc pl-5 text-[#111111]/70 leading-relaxed">
                      <li>Open this site in Safari (Apple does not support installation from Chrome/Firefox on iOS).</li>
                      <li>Tap the <strong>Share</strong> button (square with an up arrow) at the bottom of the screen.</li>
                      <li>Scroll down and tap <strong>"Add to Home Screen" <span className="text-xl inline-block align-middle leading-none">+</span></strong>.</li>
                      <li>Tap <strong>Add</strong> in the top right. The app will behave like a standalone native app.</li>
                   </ul>
                </div>
             </div>
          </div>
        </div>
      )}
    </>
  );
}
