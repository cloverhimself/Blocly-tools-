import { lazy, Suspense, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Download, Eye, EyeOff, X } from "lucide-react";
import { ConversionProgress } from "../components/ConversionProgress";
import { MultiFilePicker } from "../components/MultiFilePicker";
import { ToolLayout } from "../components/ToolLayout";
import { downloadBlob } from "../lib/pdf";
import { PrivacyNote } from "./ImageToPdfTool";

const MergePdfPreview = lazy(() => import("../components/MergePdfPreview"));
const steps = ["Opening PDFs", "Putting pages together", "Getting download ready"];
const iconButton = "grid size-11 shrink-0 place-items-center rounded-lg text-[#154C9D] hover:bg-[#E8F2FF] disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C9D]";

type FileEntry = { id: number; file: File };
type Working = { step: number; detail?: string };
type Result = { blob: Blob; totalPages: number };

export function MergePdfTool() {
  const nextId = useRef(0);
  const working = useRef(false);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [openPreview, setOpenPreview] = useState<number>();
  const [progress, setProgress] = useState<Working>();
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState<string | null>(null);

  const add = (list: FileList | null) => {
    if (!list?.length || working.current) return;
    const pdfs = Array.from(list).filter((file) => file.name.toLowerCase().endsWith(".pdf"));
    if (pdfs.length) {
      const entries = pdfs.map((file) => ({ file, id: nextId.current++ }));
      setFiles((prev) => [...prev, ...entries]);
      setResult(undefined);
    }
    setError(pdfs.length === list.length ? null : "Choose files that end in .pdf. Other file types were not added.");
  };

  const move = (i: number, dir: -1 | 1) => {
    if (working.current) return;
    setResult(undefined);
    setError(null);
    setFiles((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const remove = (id: number) => {
    if (working.current) return;
    setFiles((prev) => prev.filter((entry) => entry.id !== id));
    if (openPreview === id) setOpenPreview(undefined);
    setResult(undefined);
    setError(null);
  };

  const merge = async () => {
    if (files.length < 2 || working.current) return;
    working.current = true;
    setResult(undefined);
    setError(null);
    setOpenPreview(undefined);
    setProgress({ step: 0 });

    let failedFile: string | undefined;
    try {
      const { PDFDocument } = await import("pdf-lib");
      const out = await PDFDocument.create();
      for (const [index, { file }] of files.entries()) {
        failedFile = file.name;
        setProgress({ step: 1, detail: `Adding file ${index + 1} of ${files.length}: ${file.name}` });
        const src = await PDFDocument.load(await file.arrayBuffer());
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      failedFile = undefined;
      setProgress({ step: 2, detail: "Saving the combined PDF." });
      const blob = new Blob([await out.save()], { type: "application/pdf" });
      setResult({ blob, totalPages: out.getPageCount() });
    } catch {
      setError(failedFile
        ? `Couldn’t merge “${failedFile}”. Open it to check that it works, unlock it if it needs a password, then remove it and add a working copy.`
        : "Couldn’t save the combined PDF. Try again with fewer or smaller files.");
    } finally {
      working.current = false;
      setProgress(undefined);
    }
  };

  return (
    <ToolLayout
      title="Merge PDF"
      description="Combine multiple PDF files into one, in any order you like, privately in your browser."
      category="PDF Tools"
    >
      <div className="max-w-3xl mx-auto space-y-5">
        <PrivacyNote />

        <fieldset disabled={!!progress} className="min-w-0 disabled:opacity-60">
          <MultiFilePicker accept=".pdf,application/pdf" label={files.length ? "Add PDF files" : "Choose PDF files"}
            hint={files.length ? `${files.length} added. You can add more.` : "Choose at least two PDF files."} onSelect={add} />
        </fieldset>

        {files.length > 0 && (
          <section className="space-y-3" aria-label="PDFs in merge order">
            <div>
              <h2 className="font-semibold text-[#24364B]">Check your order</h2>
              <p className="mt-1 text-sm text-[#405872]">The files below will be joined from top to bottom. Open a preview to check the pages.</p>
            </div>
            <ol className="space-y-2">
              {files.map(({ file, id }, i) => (
                <li key={id} className="rounded-xl border border-[#D4E0EC] bg-white p-2.5 sm:p-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <div className="flex min-w-[9rem] flex-1 items-center gap-2">
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#EAF3FF] text-sm font-semibold text-[#154C9D]" aria-hidden="true">{i + 1}</span>
                      <span className="min-w-0 break-words text-sm font-medium text-[#24364B]" title={file.name}>{file.name}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button type="button" onClick={() => setOpenPreview(openPreview === id ? undefined : id)} disabled={!!progress}
                        aria-label={`${openPreview === id ? "Hide" : "Preview"} ${file.name}`} aria-expanded={openPreview === id}
                        className={iconButton + " w-auto gap-1 px-2 text-sm font-semibold flex items-center"}>
                        {openPreview === id ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                        {openPreview === id ? "Hide" : "Preview"}
                      </button>
                      <button type="button" onClick={() => move(i, -1)} disabled={!!progress || i === 0} aria-label={`Move ${file.name} up`} className={iconButton}><ArrowUp aria-hidden="true" className="size-4" /></button>
                      <button type="button" onClick={() => move(i, 1)} disabled={!!progress || i === files.length - 1} aria-label={`Move ${file.name} down`} className={iconButton}><ArrowDown aria-hidden="true" className="size-4" /></button>
                      <button type="button" onClick={() => remove(id)} disabled={!!progress} aria-label={`Remove ${file.name}`}
                        className={iconButton + " text-[#475569] hover:bg-red-50 hover:text-red-700"}><X aria-hidden="true" className="size-4" /></button>
                    </div>
                  </div>
                  {openPreview === id && <div className="mt-3">
                    <Suspense fallback={<p role="status" className="px-2 py-3 text-sm text-[#405872]">Opening preview…</p>}>
                      <MergePdfPreview file={file} />
                    </Suspense>
                  </div>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {error && <div role="alert" className="break-words rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-[#8B2620]">{error}</div>}

        {progress && <ConversionProgress steps={steps} currentStep={progress.step} detail={progress.detail} />}

        {result ? (
          <section className="rounded-xl border border-[#B6D7C5] bg-[#F0FBF5] p-4 sm:p-5">
            <p role="status" className="flex items-center gap-2 font-semibold text-[#155C3A]"><Check aria-hidden="true" size={18} /> Your merged PDF is ready</p>
            <p className="mb-4 mt-1 text-sm text-[#365948]">merged.pdf · {result.totalPages} {result.totalPages === 1 ? "page" : "pages"} · {formatSize(result.blob.size)}</p>
            <button type="button" onClick={() => downloadBlob(result.blob, "merged.pdf")}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1555B3] px-4 py-3 font-semibold text-white hover:bg-[#124797] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C9D]">
              <Download aria-hidden="true" className="size-5" /> Download merged PDF
            </button>
          </section>
        ) : files.length > 0 && !progress && (
          <div className="space-y-2">
            {files.length === 1 && <p className="text-sm text-[#405872]">Add one more PDF to start.</p>}
            <button type="button" onClick={merge} disabled={files.length < 2}
              className="flex min-h-12 w-full items-center justify-center rounded-lg bg-[#1555B3] px-4 py-3 font-semibold text-white hover:bg-[#124797] disabled:bg-[#E1E8F2] disabled:text-[#526278] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C9D]">
              {files.length < 2 ? "Merge PDFs" : `Merge ${files.length} PDFs`}
            </button>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(0.1, bytes / 1024).toFixed(1)} KB`;
}
