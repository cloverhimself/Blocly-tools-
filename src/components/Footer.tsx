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
    <footer className="w-full mt-auto border-t border-[#D8E6F8]/80 bg-transparent">
      <div className="max-w-7xl mx-auto px-5 pt-16 md:pt-24 pb-8">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr] md:items-end">
          <div>
            <p className="m-0 max-w-[560px] text-[18px] md:text-[22px] leading-[1.5] tracking-[-0.02em] text-[#25384D]">
              Useful tools for documents, PDFs, images and everyday work.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:justify-self-end md:min-w-[420px]">
            <div>
              <div className="text-[12px] uppercase tracking-[0.1em] font-semibold text-[#8192A5]">Explore</div>
              <div className="mt-4 grid gap-2.5">
                {primary.map(([label, href]) => (
                  <a key={href} href={href} className="text-[15px] font-medium text-[#2C4258] hover:text-[#146BFF] transition-colors">
                    {label}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[12px] uppercase tracking-[0.1em] font-semibold text-[#8192A5]">Popular</div>
              <div className="mt-4 grid gap-2.5">
                {popular.map(([label, href]) => (
                  <a key={href} href={href} className="text-[15px] font-medium text-[#2C4258] hover:text-[#146BFF] transition-colors">
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 md:mt-24">
          <div className="text-[clamp(84px,17vw,230px)] leading-[0.72] font-semibold tracking-[-0.08em] text-[#146BFF] select-none">
            BTOOLS
          </div>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-between text-[13px] text-[#74869A]">
            <span>© {new Date().getFullYear()} BTools</span>
            <a href="https://x.com/clover_himself" target="_blank" rel="noopener noreferrer" className="hover:text-[#146BFF] transition-colors">
              X / @clover_himself
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
