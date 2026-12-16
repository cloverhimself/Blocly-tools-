"use client";

import { useState } from "react";
import { ToolLayout } from "../components/ToolLayout";
import { Dropzone } from "../components/Dropzone";
import { PenTool, Download, ImagePlus } from "lucide-react";
import { downloadBlob } from "../lib/pdf";

export function SignPdfTool() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [placement, setPlacement] = useState<"bottom-right" | "bottom-left" | "top-right" | "top-left">("bottom-right");
  const [scale, setScale] = useState(0.22);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSignature = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setSignature(reader.result as string);
    reader.readAsDataURL(file);
  };

  const apply = async () => {
    if (!pdfFile || !signature) return;
    setBusy(true);
    setError(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.load(await pdfFile.arrayBuffer());
      const pages = pdf.getPages();
      const page = pages[Math.max(0, Math.min(pages.length - 1, pageNumber - 1))];

      const imageBytes = await fetch(signature).then((r) => r.arrayBuffer());
      const isPng = signature.startsWith("data:image/png");
      const image = isPng ? await pdf.embedPng(imageBytes) : await pdf.embedJpg(imageBytes);
      const { width, height } = page.getSize();
      const targetW = width * scale;
      const targetH = targetW * (image.height / image.width);
      const margin = 28;

      const x = placement.includes("right") ? width - targetW - margin : margin;
      const y = placement.includes("top") ? height - targetH - margin : margin;

      page.drawImage(image, { x, y, width: targetW, height: targetH });

      downloadBlob(
        new Blob([await pdf.save()], { type: "application/pdf" }),
        pdfFile.name.replace(/\.pdf$/i, "") + "-signed.pdf",
      );
    } catch (e: any) {
      setError(e?.message || "Could not sign this PDF.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout title="Sign PDF" description="Add an uploaded signature image to a PDF, completely in your browser." category="PDF Tools">
      <div className="max-w-3xl mx-auto space-y-6">
        <Dropzone
          state={pdfFile ? "file" : "empty"}
          fileName={pdfFile?.name}
          fileMeta={pdfFile ? "PDF selected" : undefined}
          onFileSelect={(f) => { setPdfFile(f); setError(null); }}
          onReset={() => setPdfFile(null)}
          accept=".pdf,application/pdf"
          label="Drop a PDF here, or"
          acceptedTypesLabel="PDF"
          icon={PenTool}
        />

        {pdfFile && (
          <div className="rounded-2xl border border-[#DCE5F0] bg-white/80 p-5 md:p-6 space-y-5">
            <label className="block">
              <span className="block mb-2 text-[14px] font-semibold">Signature image</span>
              <div className="flex flex-wrap gap-3 items-center">
                <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-dashed border-[#B9CBE2] bg-[#F8FBFF] px-4 py-2.5 text-[#146BFF] font-semibold cursor-pointer">
                  <ImagePlus className="w-4 h-4" /> Upload PNG/JPG
                  <input type="file" accept="image/png,image/jpeg" className="hidden" onChange={(e) => onSignature(e.target.files?.[0])} />
                </label>
                {signature && <img src={signature} alt="Signature preview" className="max-h-[64px] max-w-[180px] object-contain" />}
              </div>
            </label>

            <div className="grid sm:grid-cols-2 gap-4">
              <label>
                <span className="block mb-2 text-[14px] font-semibold">Page number</span>
                <input type="number" min="1" value={pageNumber} onChange={(e) => setPageNumber(Math.max(1, Number(e.target.value)))} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3" />
              </label>
              <label>
                <span className="block mb-2 text-[14px] font-semibold">Position</span>
                <select value={placement} onChange={(e) => setPlacement(e.target.value as any)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3">
                  <option value="bottom-right">Bottom right</option>
                  <option value="bottom-left">Bottom left</option>
                  <option value="top-right">Top right</option>
                  <option value="top-left">Top left</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="flex justify-between mb-2 text-[14px] font-semibold"><span>Signature size</span><span>{Math.round(scale * 100)}%</span></span>
              <input type="range" min="0.12" max="0.42" step="0.02" value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-full accent-[#146BFF]" />
            </label>

            <button disabled={!signature || busy} onClick={apply} className="w-full min-h-[48px] rounded-xl bg-[#146BFF] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#0A0A0A] disabled:opacity-50">
              <Download className="w-4 h-4" /> {busy ? "Applying signature..." : "Sign & download PDF"}
            </button>
          </div>
        )}

        {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-[14px]">{error}</div>}
      </div>
    </ToolLayout>
  );
}
