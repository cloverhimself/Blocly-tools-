import { ConversionProgress } from "../components/ConversionProgress";
import { DownloadButton } from "../components/DownloadButton";
import { MultiFilePicker } from "../components/MultiFilePicker";
import { useState } from "react";
import { ToolLayout } from "../components/ToolLayout";
import { AlertCircle, X, ArrowUp, ArrowDown } from "lucide-react";
import { downloadBlob } from "../lib/pdf";

export function ImageToPdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [processed, setProcessed] = useState(0);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const imgs = Array.from(list).filter((f) => f.type.startsWith("image/"));
    setFiles((prev) => [...prev, ...imgs]);
    setError(null);
    setResult(null);
  };

  const move = (i: number, dir: -1 | 1) => {
    setResult(null);
    setFiles((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };
  const remove = (i: number) => {
    setResult(null);
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
  };

  const convert = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setResult(null);
    setProcessed(0);
    setError(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      const A4 = { w: 595.28, h: 841.89 };

      for (const file of files) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        let img;
        if (file.type.includes("png")) img = await pdf.embedPng(bytes);
        else if (file.type.includes("jpeg") || file.type.includes("jpg")) img = await pdf.embedJpg(bytes);
        else {
          // Convert webp/other to PNG via canvas first.
          const dataUrl = await fileToPngDataUrl(file);
          img = await pdf.embedPng(dataUrl);
        }
        const page = pdf.addPage([A4.w, A4.h]);
        const scale = Math.min((A4.w - 40) / img.width, (A4.h - 40) / img.height, 1);
        const w = img.width * scale;
        const h = img.height * scale;
        page.drawImage(img, { x: (A4.w - w) / 2, y: (A4.h - h) / 2, width: w, height: h });
        setProcessed((value) => value + 1);
      }

      setResult(new Blob([await pdf.save()], { type: "application/pdf" }));
    } catch (e: any) {
      setError(e?.message || "Could not build the PDF. Try different images.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout
      title="Image to PDF"
      description="Combine JPG, PNG and WebP images into a single PDF, in the order you choose, right in your browser."
      category="PDF Tools"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <PrivacyNote />

        {!busy && <MultiFilePicker accept="image/*" label="Choose images" hint="JPG, PNG or WebP. You can add more later." onSelect={addFiles} />}

        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-2.5 border border-[#111111]/10 rounded-sm bg-white">
                <span className="font-mono text-xs text-[#111111]/40 w-6 text-center">{i + 1}</span>
                <span className="flex-1 truncate text-sm">{f.name}</span>
                <button onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label={`Move ${f.name} up`} className="grid size-10 place-items-center rounded-md disabled:opacity-30 hover:bg-[#E8F2FF]"><ArrowUp className="w-4 h-4" /></button>
                <button onClick={() => move(i, 1)} disabled={busy || i === files.length - 1} aria-label={`Move ${f.name} down`} className="grid size-10 place-items-center rounded-md disabled:opacity-30 hover:bg-[#E8F2FF]"><ArrowDown className="w-4 h-4" /></button>
                <button onClick={() => remove(i)} disabled={busy} aria-label={`Remove ${f.name}`} className="grid size-10 place-items-center rounded-md text-[#475569] hover:bg-red-50 hover:text-red-700"><X className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        )}

        {error && <div role="alert" className="bg-red-50 text-red-600 p-4 rounded-sm border border-red-100 text-sm">{error}</div>}

        {busy && <ConversionProgress steps={["Adding images", "Preparing download"]} currentStep={processed === files.length ? 1 : 0}
          percent={processed === files.length ? undefined : processed * 100 / files.length}
          detail={`${processed} of ${files.length} images added`} />}
        {!busy && !result && files.length > 0 && (
          <button type="button" onClick={convert}
            className="w-full min-h-12 rounded-xl bg-[#1555B3] px-4 py-3 text-base font-semibold text-white hover:bg-[#113F86]">
            Create PDF ({files.length} {files.length === 1 ? "image" : "images"})
          </button>
        )}
        {result && (
          <section aria-label="PDF ready to download" className="space-y-3 rounded-xl border border-[#C8DBF4] bg-white p-4">
            <p role="status" className="font-semibold">Your PDF is ready.</p>
            <DownloadButton label="Download PDF" onDownload={() => downloadBlob(result, "images.pdf")} />
            <button type="button" className="min-h-11 font-semibold text-[#154C9D] underline"
              onClick={() => { setResult(null); setFiles([]); }}>Start a new PDF</button>
          </section>
        )}
      </div>
    </ToolLayout>
  );
}

function fileToPngDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext("2d")!.drawImage(img, 0, 0);
      resolve(c.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error("Could not read image"));
    img.src = URL.createObjectURL(file);
  });
}

export function PrivacyNote() {
  return (
    <div className="bg-[#FFF9E6] border border-[#FFD400]/50 p-4 rounded-sm flex gap-3 text-[#111111]/80 text-sm">
      <AlertCircle className="w-5 h-5 text-[#FFD400] flex-shrink-0" />
      <p>Everything runs on your device. Your files are never uploaded to a server.</p>
    </div>
  );
}
