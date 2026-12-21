import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Cloud, Download } from "lucide-react";
import { ConversionProgress } from "../components/ConversionProgress";
import { Dropzone } from "../components/Dropzone";
import { ToolLayout } from "../components/ToolLayout";

const formats = {
  "pdf-word": { accept: ".pdf", types: "PDF files", output: "docx", intent: "Convert to Word" },
  "word-pdf": { accept: ".docx,.doc", types: "Word documents (.docx or .doc)", output: "pdf", intent: "Convert to PDF" },
  "excel-csv": { accept: ".xlsx,.xls", types: "Excel spreadsheets (.xlsx or .xls)", output: "csv", intent: "Convert to CSV" },
} as const;
const converterOrigin = process.env.NEXT_PUBLIC_DOCUMENT_CONVERTER_URL?.replace(/\/+$/, "");
const maxUploadBytes = 10 * 1024 * 1024;
const steps = ["Uploading file", "Converting file", "Preparing download"];
const primary = "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1555B3] px-5 py-3 text-center text-base font-semibold text-white hover:bg-[#113F86] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1555B3]";

const descriptions = {
  "pdf-word": "Turn selectable PDF text into an editable Word document. Scans, images and complex layouts are not preserved.",
  "word-pdf": "Turn a Word document into a PDF you can download and share.",
  "excel-csv": "Export the first Excel sheet as a CSV. Formulas and formatting are not included.",
} as const;

function responseError(code: number, type: keyof typeof formats) {
  if (code === 413) return "This file is too large for the online converter. Try a smaller copy.";
  if (code === 422 && type === "pdf-word") return "No usable text could be extracted. If this is a scanned or password-protected PDF, unlock it or use a copy with selectable text.";
  if (code === 400 || code === 415 || code === 422) return "This file couldn’t be read. Check that it opens on your device and try the correct file type.";
  if (code === 429) return "The converter is busy. Wait a minute and try again.";
  return "The online converter is unavailable right now. Try again later.";
}

export function FileConversionTool({ title, type }: { title: string; type: keyof typeof formats }) {
  const format = formats[type];
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"empty" | "selected" | "converting" | "success" | "error">("empty");
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [uploadPercent, setUploadPercent] = useState<number>();
  const request = useRef<XMLHttpRequest | null>(null);
  const objectUrl = useRef<string | null>(null);
  const extension = format.output;

  useEffect(() => () => {
    const xhr = request.current;
    request.current = null;
    xhr?.abort();
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  function clearDownload() {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
    setDownloadUrl(null);
  }

  function select(next: File | null) {
    clearDownload();
    setFile(next);
    const tooLarge = !!next && next.size > maxUploadBytes;
    setError(tooLarge ? "This file is over 10 MB. Use a smaller copy and choose it again." : "");
    setStatus(tooLarge ? "error" : next ? "selected" : "empty");
  }

  function convert() {
    if (!file || file.size > maxUploadBytes || request.current) return;
    clearDownload();
    setError("");
    setStep(0);
    setUploadPercent(undefined);
    setStatus("converting");

    const formData = new FormData();
    formData.append("file", file);
    if (type === "pdf-word") formData.append("targetFormat", "docx");
    const xhr = new XMLHttpRequest();
    request.current = xhr;
    const active = () => request.current === xhr;
    const fail = (message: string) => {
      if (!active()) return;
      request.current = null;
      setError(message);
      setStatus("error");
    };
    xhr.upload.addEventListener("progress", (event) => {
      if (active() && event.lengthComputable && event.total > 0) setUploadPercent(event.loaded * 100 / event.total);
    });
    xhr.upload.addEventListener("load", () => { if (active()) setStep((previous) => Math.max(1, previous)); });
    xhr.addEventListener("readystatechange", () => {
      if (active() && xhr.readyState === XMLHttpRequest.HEADERS_RECEIVED && xhr.status >= 200 && xhr.status < 300) setStep(2);
    });
    xhr.addEventListener("load", () => {
      if (!active()) return;
      if (xhr.status < 200 || xhr.status >= 300) return fail(responseError(xhr.status, type));
      const output = xhr.response as Blob | null;
      const contentType = (xhr.getResponseHeader("content-type") ?? "").toLowerCase();
      if (!output?.size || contentType.includes("text/html") || contentType.includes("application/json") || contentType.includes("+json")) {
        return fail("The converter did not return a file. Try again later.");
      }
      const url = URL.createObjectURL(output);
      objectUrl.current = url;
      request.current = null;
      setDownloadUrl(url);
      setStatus("success");
    });
    xhr.addEventListener("error", () => fail("Couldn’t reach the converter. Check your internet connection and try again."));
    xhr.addEventListener("timeout", () => fail("The converter took too long. Try again with a smaller file."));
    try {
      xhr.open("POST", `${converterOrigin || ""}/api/v1/convert/${type}`);
      xhr.timeout = 120_000;
      xhr.responseType = "blob";
      xhr.send(formData);
    } catch {
      fail("Couldn’t start the conversion. Check your connection and try again.");
    }
  }

  return (
    <ToolLayout title={title} description={descriptions[type]} category="File Conversion">
      <div className="grid gap-5">
        <p className="rounded-xl border border-[#D6E2F1] bg-white px-4 py-3 text-sm text-[#334155]">
          This tool needs internet and sends your selected file to the conversion service. File limit: 10 MB.
        </p>
        <Dropzone state={!file ? "empty" : status === "success" ? "done" : "file"} fileName={file?.name}
          onFileSelect={(next) => select(next)} onReset={status !== "converting" ? () => select(null) : undefined}
          accept={format.accept} acceptedTypesLabel={format.types} icon={Cloud}
          messages={{ file: status === "converting" ? "File selected. See conversion progress below." : "File selected for online conversion.", done: "Converted file ready below." }} />

        {(status === "selected" || status === "error") && (
          <div className="grid gap-4 rounded-2xl border border-[#D6E2F1] bg-white p-4 sm:p-5">
            {error && <p role="alert" className="rounded-xl border border-[#F2BBBB] bg-[#FFF2F2] p-4 text-[#8E2424]">{error}</p>}
            <button type="button" onClick={convert} disabled={!!file && file.size > maxUploadBytes} className={primary + " disabled:bg-[#E1E8F2] disabled:text-[#526278]"}>{status === "error" ? "Try conversion again" : format.intent}</button>
          </div>
        )}

        {status === "converting" && <ConversionProgress steps={steps} currentStep={step}
          percent={step === 0 ? uploadPercent : undefined}
          detail={step === 0 ? "The current percentage is for the upload only." : "Keep this tab open until your file is ready."} />}

        {status === "success" && downloadUrl && (
          <section aria-label="Conversion result" className="rounded-2xl border border-[#C8DBF4] bg-white p-4 sm:p-5">
            <p role="status" className="mb-4 flex items-center gap-2 font-semibold text-[#163252]"><CheckCircle2 size={19} aria-hidden="true" /> Ready to download</p>
            <a href={downloadUrl} download={`${file?.name.replace(/\.[^.]+$/, "") || "converted"}.${extension}`} className={primary}>
              <Download size={20} aria-hidden="true" /> Download {extension.toUpperCase()}
            </a>
            <button type="button" onClick={() => select(null)} className="mt-3 min-h-11 font-semibold text-[#154C9D] underline">Convert another file</button>
          </section>
        )}
      </div>
    </ToolLayout>
  );
}
