import { Download, Info, X, Monitor, Smartphone, Apple, Globe } from "lucide-react";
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
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") setDeferredPrompt(null);
    } else {
      setShowInstallGuide(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full px-4 pt-3 pointer-events-none">
        <nav className="pointer-events-auto mx-auto w-fit max-w-full min-h-[44px] rounded-full border border-[#DCE6F3] bg-white/88 backdrop-blur-xl shadow-[0_10px_35px_rgba(15,23,42,0.07)] flex items-center gap-1 px-1.5">
          <a
            href="/"
            className="min-h-[36px] flex items-center px-3 text-[14.5px] font-semibold tracking-[-0.02em] text-[#0A0A0A] rounded-full hover:bg-[#F4F8FC] transition-colors"
          >
            BTools
          </a>

          <span className="w-px h-5 bg-[#DFE7F0]" />

          <a
            href="/"
            className="hidden sm:flex min-h-[36px] items-center px-3 rounded-full text-[14px] font-medium text-[#35485B] hover:bg-[#F4F8FC] hover:text-[#146BFF] transition-colors"
          >
            {t("navTools")}
          </a>

          <label
            className="min-h-[36px] flex items-center gap-1.5 px-2.5 rounded-full text-[#35485B] hover:bg-[#F4F8FC] transition-colors cursor-pointer"
            title="Language"
          >
            <Globe className="w-4 h-4" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as any)}
              aria-label="Language"
              className="bg-transparent text-[13.5px] font-medium cursor-pointer focus:outline-none appearance-none"
            >
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
          </label>

          <button
            onClick={() => setShowInstallGuide(true)}
            className="w-9 h-9 min-h-0 rounded-full flex items-center justify-center text-[#35485B] hover:bg-[#F4F8FC] hover:text-[#146BFF] transition-colors"
            aria-label={t("navGuide")}
            title={t("navGuide")}
          >
            <Info className="w-4 h-4" />
          </button>

          <button
            onClick={handleInstallClick}
            className="min-h-[36px] flex items-center gap-1.5 px-3 rounded-full bg-[#146BFF] text-white text-[13.5px] font-semibold hover:bg-[#0A0A0A] transition-colors"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">{t("navInstall")}</span>
          </button>
        </nav>
      </header>

      {showInstallGuide && (
        <div className="fixed inset-0 bg-[#111111]/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] max-w-xl w-full rounded-2xl shadow-[0_24px_80px_rgba(15,23,42,0.16)] flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b border-[#E5E7EB]">
              <h2 className="font-bold text-lg text-[#111111]">Install Guide</h2>
              <button onClick={() => setShowInstallGuide(false)} className="w-9 h-9 min-h-0 hover:bg-[#EEF5FF] rounded-full transition-colors text-[#111111]">
                <X className="w-5 h-5 mx-auto"/>
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              <p className="text-[14px] text-[#111111]/80 leading-relaxed font-medium">
                BTools is a Progressive Web App. You can install it for a more app-like experience and quick access from your device.
              </p>

              <div className="space-y-3 bg-[#F8FAFC] p-4 border border-[#E5E7EB] rounded-xl">
                <h3 className="font-bold flex items-center gap-2 text-[#111111]">
                  <Monitor className="w-[18px] h-[18px]"/> Desktop
                </h3>
                <p className="m-0 text-[14px] leading-relaxed text-[#111111]/70">
                  Use the Install button above or the install icon in Chrome or Edge's address bar.
                </p>
              </div>

              <div className="space-y-3 bg-[#F8FAFC] p-4 border border-[#E5E7EB] rounded-xl">
                <h3 className="font-bold flex items-center gap-2 text-[#111111]">
                  <Smartphone className="w-[18px] h-[18px]"/> Android
                </h3>
                <p className="m-0 text-[14px] leading-relaxed text-[#111111]/70">
                  Open the browser menu and choose Install app or Add to Home screen.
                </p>
              </div>

              <div className="space-y-3 bg-[#F8FAFC] p-4 border border-[#E5E7EB] rounded-xl">
                <h3 className="font-bold flex items-center gap-2 text-[#111111]">
                  <Apple className="w-[18px] h-[18px]"/> iPhone / iPad
                </h3>
                <p className="m-0 text-[14px] leading-relaxed text-[#111111]/70">
                  In Safari, tap Share and choose Add to Home Screen.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
