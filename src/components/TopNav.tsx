import { Info, X, Monitor, Smartphone, Apple, Globe } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useI18n, LANGS } from "../lib/i18n";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function TopNav() {
  const { t, lang, setLang } = useI18n();
  const promptRef = useRef<InstallPromptEvent | null>(null);
  const installGuide = useRef<HTMLDialogElement>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const updateDisplayMode = () =>
      setInstalled(displayMode.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      promptRef.current = event as InstallPromptEvent;
    };
    const handleAppInstalled = () => {
      promptRef.current = null;
      setInstalled(true);
    };

    updateDisplayMode();
    displayMode.addEventListener("change", updateDisplayMode);
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      displayMode.removeEventListener("change", updateDisplayMode);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    const promptEvent = promptRef.current;
    if (!promptEvent) {
      installGuide.current?.showModal();
      return;
    }
    // Chromium install prompts are single-use, even after dismissal.
    promptRef.current = null;
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === "accepted") setInstalled(true);
    } catch {
      installGuide.current?.showModal();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full h-[58px] border-b border-[#E5EAF1] bg-white/94 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 h-full flex items-center justify-between">
          <a href="/" className="text-[15px] font-semibold tracking-[0.12em] uppercase text-[#0A0A0A]">
            BTools
          </a>

          <nav className="flex items-center gap-2.5 sm:gap-7">
            <a href="/" className="hidden min-h-11 items-center text-[12px] uppercase tracking-[0.08em] text-[#6B7280] hover:text-[#0A0A0A] sm:inline-flex">Tools</a>

            <a
              href="/#popular-office-tools"
              className="hidden md:block text-[12px] uppercase tracking-[0.08em] text-[#6B7280] hover:text-[#0A0A0A] transition-colors"
            >
              Popular
            </a>

            <label className="hidden sm:flex items-center gap-1.5 text-[#6B7280] cursor-pointer" title="Language">
              <Globe className="w-[14px] h-[14px]" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as any)}
                aria-label="Language"
                className="bg-transparent text-[12px] uppercase tracking-[0.06em] cursor-pointer focus:outline-none appearance-none"
              >
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>{l.label}</option>
                ))}
              </select>
            </label>

            <button
              onClick={() => installGuide.current?.showModal()}
              className="w-8 h-8 min-h-0 flex items-center justify-center text-[#6B7280] hover:text-[#0A0A0A] transition-colors"
              aria-label={t("navGuide")}
              title={t("navGuide")}
            >
              <Info className="w-[15px] h-[15px]" />
            </button>

            {!installed && <button
              type="button"
              onClick={handleInstallClick}
              className="min-h-[34px] px-3.5 rounded-md bg-[#146BFF] text-white text-[12px] uppercase tracking-[0.06em] font-semibold hover:bg-[#0A0A0A] transition-colors"
            >
              Install app
            </button>}
          </nav>
        </div>
      </header>

      <dialog
        ref={installGuide}
        aria-labelledby="btools-install-title"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-xl max-h-[90vh] bg-white border border-[#E5E7EB] rounded-2xl shadow-xl backdrop:bg-black/35 backdrop:backdrop-blur-sm"
      >
          <div className="flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-[#E5E7EB]">
              <h2 id="btools-install-title" className="font-bold text-lg text-[#111111]">Install BTools</h2>
              <button
                type="button"
                aria-label="Close install guide"
                onClick={() => installGuide.current?.close()}
                className="w-9 h-9 min-h-0 hover:bg-[#EEF5FF] rounded-full transition-colors text-[#111111]"
              >
                <X className="w-5 h-5 mx-auto" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <p className="text-[14px] text-[#111111]/80 leading-relaxed font-medium">
                Add BTools to your home screen or desktop to open it like an app.
              </p>

              <div className="space-y-3 bg-[#F8FAFC] p-4 border border-[#E5E7EB] rounded-xl">
                <h3 className="font-bold flex items-center gap-2 text-[#111111]">
                  <Monitor className="w-[18px] h-[18px]" /> Desktop
                </h3>
                <p className="m-0 text-[14px] leading-relaxed text-[#111111]/70">
                  In Chrome or Edge, look for the install icon in the address bar or open the browser menu. On supported Macs, use File → Add to Dock in Safari.
                </p>
              </div>

              <div className="space-y-3 bg-[#F8FAFC] p-4 border border-[#E5E7EB] rounded-xl">
                <h3 className="font-bold flex items-center gap-2 text-[#111111]">
                  <Smartphone className="w-[18px] h-[18px]" /> Android
                </h3>
                <p className="m-0 text-[14px] leading-relaxed text-[#111111]/70">
                  Open the browser menu and choose Install app or Add to Home screen.
                </p>
              </div>

              <div className="space-y-3 bg-[#F8FAFC] p-4 border border-[#E5E7EB] rounded-xl">
                <h3 className="font-bold flex items-center gap-2 text-[#111111]">
                  <Apple className="w-[18px] h-[18px]" /> iPhone / iPad
                </h3>
                <p className="m-0 text-[14px] leading-relaxed text-[#111111]/70">
                  In Safari, tap Share and choose Add to Home Screen.
                </p>
              </div>
              <a href="/offline" className="inline-flex min-h-11 items-center rounded-lg text-sm font-medium text-[#154C9D] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
                Set up access without internet
              </a>
            </div>
          </div>
      </dialog>
    </>
  );
}
