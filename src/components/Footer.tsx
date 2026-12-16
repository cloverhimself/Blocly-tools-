import { useI18n } from "../lib/i18n";

const popular = [
  ["PDF to Word", "/tools/pdf-word"],
  ["Word to PDF", "/tools/word-pdf"],
  ["Image to PDF", "/tools/image-to-pdf"],
  ["Compress PDF", "/tools/compress-pdf"],
  ["Merge PDF", "/tools/merge-pdf"],
];

const categories = [
  ["PDF tools", "/#pdf-tools"],
  ["File conversion", "/#file-conversion"],
  ["Image tools", "/#images"],
  ["Developer tools", "/#developer"],
];

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="w-full bg-[#071B3D] text-white mt-auto">
      <div className="max-w-7xl mx-auto px-5 pt-12 md:pt-16 pb-7">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-[430px]">
            <a href="/" className="inline-flex items-center gap-3 text-white">
              <span className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
                <img src="/logo.svg" alt="BTools" className="w-7 h-7 object-contain block" />
              </span>
              <span className="font-bold text-[20px] tracking-[-0.02em]">BTools</span>
            </a>
            <p className="mt-5 mb-0 text-[15px] md:text-[16px] leading-[1.75] text-white/68">
              Useful tools for documents, PDFs, images, everyday work and development. Simple enough to use without learning new software.
            </p>
            <p className="mt-4 mb-0 text-[13px] leading-relaxed text-white/48">
              Files are processed locally in your browser whenever the tool supports it.
            </p>
          </div>

          <div>
            <h2 className="m-0 text-[14px] font-semibold text-white/50 uppercase tracking-[0.08em]">
              Popular tools
            </h2>
            <div className="mt-4 flex flex-col gap-3">
              {popular.map(([label, href]) => (
                <a key={href} href={href} className="text-[15px] text-white/78 hover:text-white transition-colors">
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="m-0 text-[14px] font-semibold text-white/50 uppercase tracking-[0.08em]">
              Explore
            </h2>
            <div className="mt-4 flex flex-col gap-3">
              {categories.map(([label, href]) => (
                <a key={href} href={href} className="text-[15px] text-white/78 hover:text-white transition-colors">
                  {label}
                </a>
              ))}
              <a
                href="https://x.com/clover_himself"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[15px] text-white/78 hover:text-white transition-colors"
              >
                Follow on X
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-5 border-t border-white/12 flex flex-col sm:flex-row gap-3 justify-between text-[13px] text-white/45">
          <span>© {new Date().getFullYear()} BTools</span>
          <span>{t("footerToolkit")}</span>
        </div>
      </div>
    </footer>
  );
}
