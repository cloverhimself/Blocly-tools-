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
    <footer className="w-full mt-auto bg-transparent">
      <div className="max-w-7xl mx-auto px-5 pt-16 md:pt-24 pb-8">
        <div className="grid gap-10 md:grid-cols-[1.15fr_1fr] md:items-end">
          <p className="m-0 max-w-[560px] text-[18px] md:text-[22px] leading-[1.5] tracking-[-0.02em] text-[#25384D]">
            Useful tools for documents, PDFs, images and everyday work.
          </p>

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

        <div className="mt-16 md:mt-24 border-t border-[#C9D9EC] pt-8">
          <div className="text-[clamp(96px,18vw,250px)] leading-[0.72] font-serif tracking-[-0.07em] text-[#0A0A0A] select-none">
            BTOOLS.
          </div>

          <div className="mt-8 md:mt-10 overflow-hidden rounded-[28px] md:rounded-[40px] border border-[#C9D9EC]">
            <img
              src="https://images.unsplash.com/photo-1770009971150-f50bc7d373a4?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=2400"
              alt="Abstract blue and white architecture"
              className="block w-full aspect-[16/5.6] object-cover"
            />
          </div>

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-between text-[13px] text-[#74869A]">
            <span>© {new Date().getFullYear()} BTools</span>
            <span>Simple tools. Useful work.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
