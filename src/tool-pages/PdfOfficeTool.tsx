"use client";

import { useState } from "react";
import { ToolLayout } from "../components/ToolLayout";
import { Dropzone, type DropzoneState } from "../components/Dropzone";
import { Download, Stamp, Hash } from "lucide-react";
import { downloadBlob } from "../lib/pdf";

type Mode = "page-numbers" | "watermark";

export function PdfOfficeTool({ mode }: { mode: Mode }) {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<DropzoneState>("empty");
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(0.18);
  const [position, setPosition] = useState<"bottom" | "top">("bottom");
  const [error, setError] = useState<string | null>(null);

  const isNumbers = mode === "page-numbers";
  const title = isNumbers ? "Add Page Numbers" : "Watermark PDF";
  const description = isNumbers
    ? "Add clean page numbers to every page of a PDF directly in your browser."
    : "Stamp text across every page of a PDF without uploading the file.";

  const onFile = (selected: File) => {
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file.");
      return;
    }
    setFile(selected);
    setState("file");
    setError(null);
  };

  const reset = () => {
    setFile(null);
    setState("empty");
    setError(null);
  };

  const process = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = await import("pdf-lib");
      const pdf = await PDFDocument.load(await file.arrayBuffer());
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const pages = pdf.getPages();

      pages.forEach((page, index) => {
        const { width, height } = page.getSize();

        if (isNumbers) {
          const label = String(index + 1) + " / " + String(pages.length);
          const size = 10;
          const tw = font.widthOfTextAtSize(label, size);
          page.drawText(label, {
            x: width / 2 - tw / 2,
            y: position === "bottom" ? 22 : height - 30,
            size,
            font,
            color: rgb(0.25, 0.3, 0.36),
          });
        } else {
          const label = text.trim() || "WATERMARK";
          const size = Math.max(28, Math.min(64, width / 10));
          const tw = font.widthOfTextAtSize(label, size);
          page.drawText(label, {
            x: width / 2 - tw * 0.36,
            y: height / 2 - size / 2,
            size,
            font,
            rotate: degrees(32),
            color: rgb(0.08, 0.35, 0.95),
            opacity,
          });
        }
      });

      const bytes = await pdf.save();
      const suffix = isNumbers ? "-numbered.pdf" : "-watermarked.pdf";
      downloadBlob(
        new Blob([bytes], { type: "application/pdf" }),
        file.name.replace(/\.pdf$/i, "") + suffix,
      );
      setState("done");
    } catch (e: any) {
      setError(e?.message || "Could not process this PDF.");
      setState("error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout title={title} description={description} category="PDF Tools">
      <div className="max-w-3xl mx-auto space-y-6">
        <Dropzone
          state={state}
          fileName={file?.name}
          fileMeta={file ? "Ready to process" : undefined}
          onFileSelect={onFile}
          onReset={reset}
          accept=".pdf,application/pdf"
          label="Drop a PDF here, or"
          acceptedTypesLabel="PDF"
          icon={isNumbers ? Hash : Stamp}
        />

        {file && (
          <div className="rounded-2xl border border-[#DCE5F0] bg-white/80 p-5 md:p-6 space-y-5">
            {isNumbers ? (
              <label className="block">
                <span className="block mb-2 text-[14px] font-semibold">Position</span>
                <select value={position} onChange={(e) => setPosition(e.target.value as any)} className="w-full rounded-xl border border-[#D8E2ED] bg-white px-4 py-3">
                  <option value="bottom">Bottom centre</option>
                  <option value="top">Top centre</option>
                </select>
              </label>
            ) : (
              <>
                <label className="block">
                  <span className="block mb-2 text-[14px] font-semibold">Watermark text</span>
                  <input value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] bg-white px-4 py-3" placeholder="CONFIDENTIAL" />
                </label>
                <label className="block">
                  <span className="flex justify-between mb-2 text-[14px] font-semibold"><span>Opacity</span><span>{Math.round(opacity * 100)}%</span></span>
                  <input type="range" min="0.08" max="0.5" step="0.02" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-[#146BFF]" />
                </label>
              </>
            )}

            <button onClick={process} disabled={busy} className="w-full min-h-[48px] rounded-xl bg-[#146BFF] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#0A0A0A] disabled:opacity-50">
              <Download className="w-4 h-4" />
              {busy ? "Processing..." : isNumbers ? "Add numbers & download" : "Apply watermark & download"}
            </button>
          </div>
        )}

        {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-[14px]">{error}</div>}
      </div>
    </ToolLayout>
  );
}
