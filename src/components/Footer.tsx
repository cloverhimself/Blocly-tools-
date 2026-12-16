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
  ["Images", "/#images"],
  ["Developer tools", "/#developer"],
];

export function Footer() {
  return (
    <footer className="w-full overflow-hidden bg-[linear-gradient(180deg,#F6FAFF_0%,#EAF3FF_50%,#DDEBFF_100%)] text-[#08111F] mt-auto border-t border-[#D8E6F8]">
      <div className="max-w-7xl mx-auto px-5 pt-14 md:pt-20 pb-7">
        <div className="text-center">
          <div className="text-[clamp(72px,15vw,210px)] leading-[0.78] font-bold tracking-[-0.075em] text-[#0B5CFF] select-none">
            BTOOLS
          </div>
          <div className="mt-7 flex justify-center">
            <a
              href="/"
              aria-label="BTools home"
              className="w-16 h-16 md:w-20 md:h-20 rounded-[24px] bg-white border border-[#D8E6F8] shadow-[0_18px_50px_rgba(20,107,255,0.14)] flex items-center justify-center"
            >
              <img src="/logo.svg" alt="BTools" className="w-10 h-10 md:w-12 md:h-12 object-contain" />
            </a>
          </div>
          <p className="max-w-[620px] mx-auto mt-6 text-[15px] md:text-[16px] leading-[1.75] text-[#476078]">
            Useful tools for documents, PDFs, images, everyday work and development. Simple, fast and easy to use.
          </p>
        </div>

        <div className="mt-12 md:mt-16 border-t border-[#C9DBF1] pt-8 grid gap-8 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <div className="font-semibold text-[15px]">BTools</div>
            <p className="mt-2 max-w-[360px] text-[14px] leading-[1.7] text-[#60758A]">
              A growing collection of practical tools for work, files, media and development.
            </p>
          </div>

          <div>
            <h2 className="m-0 text-[13px] font-semibold uppercase tracking-[0.09em] text-[#72869A]">
              Popular
            </h2>
            <div className="mt-4 grid gap-2.5">
              {popular.map(([label, href]) => (
                <a key={href} href={href} className="text-[15px] font-medium text-[#27445F] hover:text-[#0B5CFF] transition-colors">
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="m-0 text-[13px] font-semibold uppercase tracking-[0.09em] text-[#72869A]">
              Explore
            </h2>
            <div className="mt-4 grid gap-2.5">
              {categories.map(([label, href]) => (
                <a key={href} href={href} className="text-[15px] font-medium text-[#27445F] hover:text-[#0B5CFF] transition-colors">
                  {label}
                </a>
              ))}
              <a
                href="https://x.com/clover_himself"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[15px] font-medium text-[#27445F] hover:text-[#0B5CFF] transition-colors"
              >
                Follow on X
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-[#C9DBF1] flex flex-col sm:flex-row gap-3 justify-between text-[13px] text-[#70859A]">
          <span>© {new Date().getFullYear()} BTools</span>
          <span>Built for useful everyday work.</span>
        </div>
      </div>
    </footer>
  );
}
