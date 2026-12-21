import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import type { PDFDocumentProxy, PDFDocumentLoadingTask, PDFWorker, RenderTask } from "pdfjs-dist";

export default function MergePdfPreview({ file }: { file: File }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [page, setPage] = useState(1);
  const [drawn, setDrawn] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let disposed = false;
    let loading: PDFDocumentLoadingTask | undefined;
    let worker: Worker | undefined;
    let pdfWorker: PDFWorker | undefined;

    async function open() {
      try {
        const [pdf, data] = await Promise.all([import("pdfjs-dist"), file.arrayBuffer()]);
        if (disposed) return;
        // A worker shipped with this app: no CDNs or external requests using PDF data.
        worker = new Worker(new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url), { type: "module" });
        worker.addEventListener("error", () => {
          if (!disposed) setError("The preview couldn’t load. You can still merge this PDF.");
        }, { once: true });
        pdfWorker = pdf.PDFWorker.create({ port: worker });
        loading = pdf.getDocument({
          data,
          worker: pdfWorker,
          isEvalSupported: false,
          useWasm: false,
          enableXfa: false,
        });
        const parsed = await loading.promise;
        if (!disposed) setDocument(parsed);
      } catch {
        if (!disposed) setError("Couldn’t open a preview. Check that this PDF opens on your device and isn’t password-protected.");
      }
    }
    void open();

    return () => {
      disposed = true;
      if (!worker) return;
      if (loading) {
        void loading.destroy().catch(() => {}).finally(() => { pdfWorker?.destroy(); worker?.terminate(); });
      } else {
        pdfWorker?.destroy();
        worker.terminate();
      }
    };
  }, [file]);

  useEffect(() => {
    if (!document) return;
    let disposed = false;
    let task: RenderTask | undefined;

    async function render() {
      if (!document) return;
      try {
        const source = await document.getPage(page);
        if (disposed || !canvas.current) return;
        const original = source.getViewport({ scale: 1 });
        // Keep each preview below a bounded canvas size regardless of the PDF dimensions.
        const viewport = source.getViewport({ scale: Math.min(1.3, 680 / original.width, 750 / original.height) });
        const target = canvas.current;
        target.width = Math.ceil(viewport.width);
        target.height = Math.ceil(viewport.height);
        task = source.render({ canvas: target, viewport });
        await task.promise;
        if (!disposed) setDrawn(page);
      } catch {
        if (!disposed) setError("This page could not be previewed. Try another page or check the original PDF.");
      }
    }
    void render();
    return () => { disposed = true; task?.cancel(); };
  }, [document, page]);

  const selectPage = (next: number) => {
    setError("");
    setPage(next);
  };

  return (
    <div className="rounded-xl border border-[#CDDBEB] bg-[#F6F9FF] p-3 sm:p-4">
      {document && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <button type="button" onClick={() => selectPage(page - 1)} disabled={page <= 1}
            aria-label="Previous page" className="grid size-11 shrink-0 place-items-center rounded-lg border border-[#C8D8EB] bg-white text-[#154C9D] hover:bg-[#E8F2FF] disabled:opacity-40">
            <ArrowLeft aria-hidden="true" size={18} />
          </button>
          <p className="text-center text-sm font-semibold text-[#263B53]" aria-live="polite">Page {page} of {document.numPages}</p>
          <button type="button" onClick={() => selectPage(page + 1)} disabled={page >= document.numPages}
            aria-label="Next page" className="grid size-11 shrink-0 place-items-center rounded-lg border border-[#C8D8EB] bg-white text-[#154C9D] hover:bg-[#E8F2FF] disabled:opacity-40">
            <ArrowRight aria-hidden="true" size={18} />
          </button>
        </div>
      )}
      {error ? (
        <p role="status" className="flex items-start gap-2 text-sm text-[#8B2620]"><FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{error}</p>
      ) : drawn !== page && (
        <p role="status" className="py-4 text-center text-sm text-[#405872]">{document ? "Preparing this page…" : "Opening preview…"}</p>
      )}
      <canvas ref={canvas} className={drawn === page && !error ? "mx-auto block h-auto max-h-[360px] max-w-full rounded-sm border border-[#D4E0EC] bg-white object-contain shadow-sm" : "hidden"}
        role="img" aria-label={`Preview of page ${page} in ${file.name}`} />
    </div>
  );
}
