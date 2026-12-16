import React, { useEffect } from 'react';
import { TopNav } from './TopNav';
import { Footer } from './Footer';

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

export function ToolLayout({ title, description, category = 'Developer', children }: ToolLayoutProps) {
  useToolSeo(title, description);
  return (
    <div className="w-full min-h-screen bg-white text-[#0A0A0A] font-sans flex flex-col">
      <TopNav />
      <main className="flex-1">
        <section className="bg-[linear-gradient(135deg,#0B5CFF_0%,#3B82F6_45%,#EAF2FF_100%)] text-white">
          <div className="max-w-5xl mx-auto px-5 py-9 md:py-12">
            <div className="text-[14px] font-medium text-white/72 mb-6">
              <a href="/" className="text-white underline decoration-white/45 decoration-2 underline-offset-4">Tools</a>
              <span className="text-white/45 mx-2">/</span>
              <span>{category}</span>
              <span className="text-white/45 mx-2">/</span>
              <span>{title}</span>
            </div>

            <h1 className="m-0 text-[34px] md:text-[44px] font-bold tracking-[-0.035em] leading-[1.04]">
              {title}
            </h1>
            <p className="mt-4 mb-0 text-[17px] md:text-[18px] leading-[1.7] text-white/82 max-w-[62ch]">
              {description}
            </p>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-5 py-9 md:py-12">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
