import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { OfflineToolsPanel } from "../../src/components/OfflineTools";

export const metadata: Metadata = {
  title: "Offline Tools - BTools",
  description: "Save Image Resize and Merge PDF so you can use them without internet.",
};

export default function OfflinePage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-5 py-7 font-sans text-[#111827] sm:px-8 sm:py-12">
      <a href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md py-2 pr-3 text-sm font-semibold text-[#164da6] focus-visible:outline-2 focus-visible:outline-offset-2">
        <ArrowLeft size={18} aria-hidden="true" /> Back to all tools
      </a>
      <h1 className="mt-4 text-4xl font-bold tracking-tight">Offline tools</h1>
      <p className="mt-3 text-base leading-relaxed text-[#34465f]">Use Image Resize and Merge PDF when you don’t have internet.</p>
      <OfflineToolsPanel />
    </main>
  );
}
