import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileMinus } from "lucide-react";
import { Dropzone, type DropzoneState } from "../components/Dropzone";
import { ConversionProgress } from "../components/ConversionProgress";
import { DownloadButton } from "../components/DownloadButton";
import { ToolLayout } from "../components/ToolLayout";

const accept = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
const steps = ["Opening image", "Compressing image", "Preparing download"];

function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) return `${Number((bytes / (1024 * 1024)).toFixed(2))} MB`;
  if (bytes >= 1024) return `${Number((bytes / 1024).toFixed(1))} KB`;
  return `${bytes} bytes`;
}

export function ImageCompressTool() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{ file: File; url: string } | null>(null);
  const [mode, setMode] = useState<"empty" | "selected" | "processing" | "success" | "error">("empty");
  const [error, setError] = useState("");
  const [targetSize, setTargetSize] = useState(1);
  const [maxDimension, setMaxDimension] = useState(1920);
  const [step, setStep] = useState(0);
  const [percent, setPercent] = useState<number>();
  const operation = useRef<AbortController | null>(null);
  const resultUrl = useRef<string | null>(null);

  const clearResult = () => {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = null;
    setResult(null);
  };

  useEffect(() => () => {
    operation.current?.abort();
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
  }, []);

  function handleFile(next: File) {
    if (!/\.(jpe?g|png|webp)$/i.test(next.name) && !/^image\/(jpeg|png|webp)$/i.test(next.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }
    clearResult();
    setError("");
    setFile(next);
    setMode("selected");
  }

  function reset() {
    clearResult();
    setMode("empty");
    setError("");
    setFile(null);
  }

  async function compress() {
    if (!file || operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    clearResult();
    setError("");
    setPercent(undefined);
    setStep(0);
    setMode("processing");
    try {
      const { default: imageCompression } = await import("browser-image-compression");
      if (controller.signal.aborted) return;
      setStep(1);
      const compressed = await imageCompression(file, {
        maxSizeMB: targetSize,
        maxWidthOrHeight: maxDimension,
        useWebWorker: true,
        signal: controller.signal,
        onProgress: (value) => {
          if (!controller.signal.aborted) {
            if (value >= 100) {
              setStep(2);
              setPercent(undefined);
            } else {
              setPercent((previous) => Math.max(previous ?? 0, value));
            }
          }
        },
      });
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(compressed);
      resultUrl.current = url;
      setResult({ file: compressed, url });
      setMode("success");
    } catch {
      if (controller.signal.aborted) return;
      setError("This image couldn’t be compressed. Open it on your device to check it works, or try another JPG, PNG or WebP.");
      setMode("error");
    } finally {
      if (operation.current === controller) operation.current = null;
    }
  }

  const dzState: DropzoneState = !file ? "empty" : mode === "success" ? "done" : "file";
  const savings = result && file?.size ? Math.round((1 - result.file.size / file.size) * 100) : 0;
  const extension = result?.file.type === "image/jpeg" ? ".jpg" : result?.file.type === "image/png" ? ".png" :
    result?.file.type === "image/webp" ? ".webp" : "";
  const primary = "w-full min-h-12 rounded-xl bg-[#1555B3] px-5 py-3 text-base font-semibold text-white hover:bg-[#113F86] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1555B3]";

  return (
    <ToolLayout title="Compress Image" description="Make a JPG, PNG or WebP smaller. Your image stays on this device." category="Images">
      <div className="grid gap-5">
        <Dropzone state={dzState} fileName={file?.name} fileMeta={file ? formatBytes(file.size) : undefined}
          onFileSelect={handleFile} onReset={mode !== "processing" ? reset : undefined}
          accept={accept} acceptedTypesLabel="JPG, PNG or WebP" icon={FileMinus}
          messages={{ file: mode === "processing" ? "Image selected. Processing below." : "Ready to compress.", done: "Result ready below." }} />
        {error && <p role="alert" className="rounded-xl border border-[#F2BBBB] bg-[#FFF2F2] p-4 text-[#8E2424]">{error}</p>}

        {(mode === "selected" || mode === "error") && (
          <div className="space-y-4 rounded-2xl border border-[#D6E2F1] bg-white p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 text-sm text-[#334155]">
                <span className="text-base font-semibold text-[#12233A]">Target file size</span>
                <select value={targetSize} onChange={(event) => setTargetSize(Number(event.target.value))}
                  className="min-h-12 rounded-xl border border-[#A9BFD9] px-3 text-base">
                  <option value={0.25}>256 KB</option><option value={0.5}>512 KB</option><option value={1}>1 MB</option>
                  <option value={2}>2 MB</option><option value={4}>4 MB</option>
                </select>
                <span>A smaller file may lose some detail.</span>
              </label>
              <label className="grid gap-1 text-sm text-[#334155]">
                <span className="text-base font-semibold text-[#12233A]">Maximum width or height</span>
                <select value={maxDimension} onChange={(event) => setMaxDimension(Number(event.target.value))}
                  className="min-h-12 rounded-xl border border-[#A9BFD9] px-3 text-base">
                  <option value={1280}>1280 px</option><option value={1920}>1920 px</option>
                  <option value={2560}>2560 px</option><option value={3840}>3840 px</option>
                </select>
                <span>The photo keeps its shape. Smaller dimensions help lower the file size.</span>
              </label>
            </div>
            <button type="button" onClick={compress} className={primary}>{mode === "error" ? "Try compressing again" : "Compress image"}</button>
          </div>
        )}

        {mode === "processing" && <ConversionProgress steps={steps} currentStep={step} percent={step === 1 ? percent : undefined}
          detail="Keep this tab open. Larger images can take longer." />}

        {mode === "success" && file && result && (
          <section aria-label="Compression result" className="rounded-2xl border border-[#C8DBF4] bg-white p-4 sm:p-5">
            <p role="status" className="mb-4 flex items-center gap-2 font-semibold text-[#163252]"><CheckCircle2 size={19} aria-hidden="true" /> Ready to download</p>
            <dl className="mb-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F1F5F9] p-3"><dt className="text-sm text-[#3B526F]">Original</dt><dd className="text-xl font-semibold">{formatBytes(file.size)}</dd></div>
              <div className="rounded-xl bg-[#E8F2FF] p-3"><dt className="text-sm text-[#3B526F]">Compressed</dt><dd className="text-xl font-semibold">{formatBytes(result.file.size)}</dd></div>
            </dl>
            <p className="mb-4 text-sm text-[#334155]">{savings > 0 ? `${savings}% smaller` : result.file.size > file.size ? "The result is larger than the original. Try a smaller size or dimension." : "The file size is about the same."}
              {result.file.size > targetSize * 1024 * 1024 && " The result is above the target size."}
            </p>
            <DownloadButton label="Download compressed image" onDownload={() => {
              const link = document.createElement("a");
              link.href = result.url;
              link.download = `compressed_${file.name.replace(/\.[^.]+$/, "")}${extension}`;
              link.click();
            }} />
            <div className="mt-3 flex flex-wrap gap-x-5">
              <button type="button" className="min-h-11 font-semibold text-[#154C9D] underline" onClick={() => { clearResult(); setMode("selected"); }}>Change settings</button>
              <button type="button" className="min-h-11 font-semibold text-[#154C9D] underline" onClick={reset}>Choose another image</button>
            </div>
          </section>
        )}
      </div>
    </ToolLayout>
  );
}
