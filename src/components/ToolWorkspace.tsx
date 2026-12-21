import { ArrowLeft, ChevronDown, CircleHelp, Search } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { CATEGORY_ORDER, toolRegistry } from '../registry/tools';
import { toolComponentSlugs } from '../next/toolSlugs';
import { toolId } from '../lib/toolId';
import { TopNav } from './TopNav';
import { Footer } from './Footer';
import { OfflineToolStatus } from './OfflineTools';

const availableRoutes = new Set(toolComponentSlugs.map((slug) => `/tools/${slug}`));
const tools = Object.values(toolRegistry).filter((tool) => tool.status !== 'deprecated' && availableRoutes.has(tool.route));
const categories = [...new Set([...CATEGORY_ORDER, ...tools.map((tool) => tool.category)])];

const tips: Record<string, string> = {
  'pdf-word': 'Choose a PDF, select the Word format you want, then convert and download it. Scanned pages may not convert into editable text.',
  'word-pdf': 'Choose your Word document, select Convert, then download the PDF. Review the download before sharing it.',
  'merge-pdf': 'Choose at least two PDFs. Use the arrows beside each file to put them in the right order, then select Merge PDFs.',
  'image-to-pdf': 'Choose one or more pictures. Put them in the order you want the pages to appear, then select Create PDF.',
  'pdf-to-image': 'Choose a PDF and select the picture format you want. Download the pictures after conversion.',
  'image-compress': 'Choose a picture, then set how small you want the file. A lower size can reduce image detail. The original picture is not replaced.',
  'image-resize': 'Choose a picture and enter the width you want in pixels. The height adjusts to keep the picture in proportion.',
  'split-pdf': 'Choose a PDF, then enter the page or range you want to keep. Page numbers start at 1.',
  'excel-pdf': 'Choose a spreadsheet and follow the options on screen. Open the downloaded PDF to check the rows and columns before sharing it.',
  'qrcode': 'Pick what your code should open, such as a website. Enter the details, download the code and test it with your phone camera.',
  invoice: 'Enter your business and customer details, then add each item with its quantity and price. Use the preview to check the total before printing or saving.',
};

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1558C0]';

export function ToolWorkspace({ slug, children }: { slug: string; children: ReactNode }) {
  const route = `/tools/${slug}`;
  const current = tools.find((tool) => tool.route === route);
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [disabled, setDisabled] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!navigator.onLine) return;
    let active = true;
    import('../lib/analytics').then(({ fetchDisabledTools }) => fetchDisabledTools())
      .then((value) => { if (active) setDisabled(value); }).catch(() => {});
    return () => { active = false; };
  }, []);

  const keyword = query.trim().toLowerCase();
  const sections = categories.map((category) => ({
    category,
    tools: tools.filter((tool) => tool.category === category &&
      (tool.route === route || !disabled.has(toolId(tool.name))) &&
      [tool.name, tool.category, ...tool.keywords].some((word) => word.toLowerCase().includes(keyword))),
  })).filter((section) => section.tools.length > 0);
  if (current) sections.sort((a, b) => Number(b.category === current.category) - Number(a.category === current.category));

  return (
    <div className="flex min-h-screen w-full flex-col btools-page-bg text-[#0A0A0A] print:block print:bg-white">
      <div className="sticky top-0 z-40 print:hidden"><TopNav /></div>
      <div className="mx-auto grid w-full max-w-[1540px] flex-1 items-start gap-y-4 px-4 pt-4 sm:px-6 lg:grid-cols-[228px_minmax(0,1fr)] lg:gap-x-5 lg:pt-7 print:block print:max-w-none print:p-0">
        <div className="min-w-0 lg:sticky lg:top-[76px] print:hidden">
          <a href="/" className={`mb-3 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-[15px] font-semibold text-[#154C9D] hover:bg-[#E9F2FF] ${focus}`}>
            <ArrowLeft size={19} aria-hidden="true" /> Back to all tools
          </a>
          <button type="button" aria-expanded={mobileOpen} aria-controls="tool-switcher"
            onClick={() => setMobileOpen(!mobileOpen)}
            className={`flex min-h-11 w-full items-center justify-between rounded-lg border border-[#B6CCE8] bg-white px-4 text-left font-semibold lg:hidden ${focus}`}>
            Switch tool <ChevronDown aria-hidden="true" size={19} className={mobileOpen ? 'rotate-180' : ''} />
          </button>
          <nav id="tool-switcher" aria-label="Switch tools" className={`mt-2 max-h-[50dvh] overflow-y-auto rounded-xl border border-[#CFDBEB] bg-white p-3 lg:mt-0 lg:block lg:max-h-[calc(100dvh-145px)] ${mobileOpen ? 'block' : 'hidden'}`}>
            <p className="mx-1 mb-2 text-lg font-semibold">Tools</p>
            <label className="relative mb-3 block">
              <span className="sr-only">Search tools</span>
              <Search className="pointer-events-none absolute left-2.5 top-3 text-[#475569]" aria-hidden="true" size={16} />
              <input type="search" placeholder="Search tools" value={query} onChange={(event) => setQuery(event.target.value)}
                className={`min-h-11 w-full rounded-lg border border-[#A8BCD5] pl-8 pr-2 text-[15px] ${focus}`} />
            </label>
            {!sections.length && <p role="status" className="px-1 text-sm text-[#475569]">No tools match that search.</p>}
            {sections.map(({ category, tools: entries }) => (
              <section key={category} className="mb-3 last:mb-0">
                <h2 className="px-2 py-1 text-[14px] font-semibold text-[#475569]">{category}</h2>
                <ul>
                  {entries.map((tool) => (
                    <li key={tool.id}>
                      <a href={tool.route} aria-current={tool.route === route ? 'page' : undefined}
                        onClick={() => { setMobileOpen(false); setQuery(''); }}
                        className={`flex min-h-11 items-center rounded-md px-2 text-[15px] leading-snug ${focus} ${tool.route === route ? 'bg-[#E8F1FF] font-semibold text-[#154C9D]' : 'text-[#24364B] hover:bg-[#F1F6FD]'}`}>
                        {tool.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </div>
        <main className="min-w-0 w-full min-h-[70vh] print:min-h-0">
          <div className="mx-1 mb-2 lg:mx-5 print:hidden"><OfflineToolStatus slug={slug} /></div>
          <details key={slug} className="mx-1 mt-1 rounded-xl border border-[#C8D9EE] bg-white lg:mx-5 print:hidden">
            <summary className={`flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-4 text-[15px] font-semibold text-[#154C9D] [&::-webkit-details-marker]:hidden ${focus}`}>
              <CircleHelp size={19} aria-hidden="true" /> How to use this tool <ChevronDown size={16} aria-hidden="true" className="ml-auto" />
            </summary>
            <p className="px-4 pb-4 text-base leading-relaxed text-[#334155]">
              {tips[slug] ?? 'Start with the first field below. Follow the instructions beside each option, then use the action button to get your result. Download or copy the result before switching tools.'}
            </p>
          </details>
          {children}
        </main>
      </div>
      <div className="print:hidden"><Footer /></div>
    </div>
  );
}
