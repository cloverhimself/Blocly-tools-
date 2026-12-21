const primary = [
  ["PDF tools", "/#pdf-tools"],
  ["File conversion", "/#file-conversion"],
  ["Images", "/#images"],
  ["Developer", "/#developer"],
];

const popular = [
  ["PDF to Word", "/tools/pdf-word"],
  ["Word to PDF", "/tools/word-pdf"],
  ["Image to PDF", "/tools/image-to-pdf"],
  ["Compress PDF", "/tools/compress-pdf"],
];

export function Footer() {
  return (
    <footer className="w-full mt-auto bg-[#0D0D0D] text-white">
      <div className="max-w-7xl mx-auto px-5 pt-14 md:pt-20 pb-7">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <div className="text-[15px] font-semibold tracking-[-0.02em]">BTools</div>
            <p className="mt-3 mb-0 max-w-[500px] text-[15px] md:text-[16px] leading-[1.7] text-white/58">
              Useful tools for documents, PDFs, images and everyday work.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:justify-self-end md:min-w-[400px]">
            <div>
              <div className="text-[11px] uppercase tracking-[0.12em] font-semibold text-white/35">Explore</div>
              <div className="mt-4 grid gap-2.5">
                {primary.map(([label, href]) => (
                  <a key={href} href={href} className="text-[14px] text-white/62 hover:text-white transition-colors">
                    {label}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-[0.12em] font-semibold text-white/35">Popular</div>
              <div className="mt-4 grid gap-2.5">
                {popular.map(([label, href]) => (
                  <a key={href} href={href} className="text-[14px] text-white/62 hover:text-white transition-colors">
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 md:mt-24 border-t border-white/10 pt-6">
          <div
            className="btools-photo-wordmark text-center text-[clamp(58px,15.2vw,250px)] leading-[0.9] tracking-[0.01em] whitespace-nowrap select-none"
            aria-label="BTools"
          >
            BTOOLS.
          </div>

          <div className="mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row gap-3 justify-between text-[12px] text-white/35">
            <span>© {new Date().getFullYear()} BTools</span>
            <a href="#" className="hover:text-white transition-colors">Back to top ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
