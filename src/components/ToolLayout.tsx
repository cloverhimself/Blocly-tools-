import React, { useEffect } from 'react';

interface ToolLayoutProps {
  title: string;
  description: string;
  category?: string;
  children: React.ReactNode;
}

// Keep the document title and meta description in sync with the active tool so
// each tool reads as its own page to search engines and shared links.
function useToolSeo(title: string, description: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = `${title} - Blocly Tools`;
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute('content') || '';
    if (meta) meta.setAttribute('content', description);
    return () => {
      document.title = prevTitle;
      if (meta) meta.setAttribute('content', prevDesc);
    };
  }, [title, description]);
}

export function ToolLayout({ title, description, children }: ToolLayoutProps) {
  useToolSeo(title, description);
  return (
    <div className="w-full text-[#0A0A0A] font-sans flex flex-col">
      <div className="flex-1">
        <section className="bg-transparent text-[#0A0A0A]">
          <div className="max-w-5xl mx-auto px-1 py-6 sm:px-5 md:py-8">
            <h1 className="m-0 text-[34px] md:text-[44px] font-bold tracking-[-0.035em] leading-[1.04]">
              {title}
            </h1>
            <p className="mt-4 mb-0 text-[17px] md:text-[18px] leading-[1.7] text-[#526276] max-w-[62ch]">
              {description}
            </p>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-1 pb-8 sm:px-5">
          {children}
        </div>
      </div>
    </div>
  );
}
