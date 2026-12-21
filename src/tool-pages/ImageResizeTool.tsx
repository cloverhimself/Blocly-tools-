import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileImage } from "lucide-react";
import { ConversionProgress } from "../components/ConversionProgress";
import { DownloadButton } from "../components/DownloadButton";
import { Dropzone } from "../components/Dropzone";
import { ToolLayout } from "../components/ToolLayout";

const steps = ["Opening image", "Resizing image", "Preparing download"];
const action = "w-full min-h-12 rounded-xl bg-[#1555B3] px-5 py-3 text-base font-semibold text-white hover:bg-[#113F86] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1555B3]";

export function ImageResizeTool() {
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState("1080");
  const [result, setResult] = useState<{ url: string; width: number; height: number; ext: string }>();
  const [stage, setStage] = useState<number>();
  const [error, setError] = useState("");
  const outputUrl = useRef<string | null>(null);
  const running = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    };
  }, []);

  function clear() {
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    outputUrl.current = null;
    setError("");
    setResult(undefined);
  }

  function select(next: File | null) {
    clear();
    setFile(next);
  }

  async function resize() {
    if (!file || running.current) return;
    const targetWidth = Number(width);
    if (!Number.isInteger(targetWidth) || targetWidth < 10 || targetWidth > 5000) {
      setError("Enter a whole number from 10 to 5,000 pixels for the new width.");
      return;
    }
    clear();
    setStage(0);
    running.current = true;
    const source = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = source;
      await image.decode();
      if (!mounted.current) return;
      const height = Math.max(1, Math.round(image.naturalHeight * targetWidth / image.naturalWidth));
      if (!Number.isFinite(height) || height * targetWidth > 24_000_000 || height > 20_000) {
        setError("The resized image would be too large. Choose a smaller width and try again.");
        return;
      }
      setStage(1);
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not available");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, targetWidth, height);
      setStage(2);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, file.type, 0.95));
      if (!blob) throw new Error("No resized image");
      if (!mounted.current) return;
      const url = URL.createObjectURL(blob);
      outputUrl.current = url;
      setResult({ url, width: targetWidth, height, ext: blob.type === "image/jpeg" ? "jpg" : blob.type === "image/webp" ? "webp" : "png" });
    } catch {
      if (mounted.current) setError("This image couldn’t be opened or resized. Try a JPG, PNG or WebP that opens on your device.");
    } finally {
      URL.revokeObjectURL(source);
      running.current = false;
      if (mounted.current) setStage(undefined);
    }
  }

  const busy = stage !== undefined;
  return (
    <ToolLayout title="Resize Image" description="Change an image’s width without stretching it. Your image stays on this device." category="Images">
      <div className="grid gap-5">
        <Dropzone state={!file ? "empty" : result ? "done" : "file"} fileName={file?.name}
          onFileSelect={select} onReset={busy ? undefined : () => select(null)}
          accept="image/*" acceptedTypesLabel="Image files such as JPG, PNG or WebP" icon={FileImage}
          messages={{ file: busy ? "Image selected. See progress below." : "Image ready to resize.", done: "Resized image ready below." }} />
        {error && <p role="alert" className="rounded-xl border border-[#F2BBBB] bg-[#FFF2F2] p-4 text-[#8E2424]">{error}</p>}
        {file && !busy && !result && (
          <div className="space-y-4 rounded-2xl border border-[#D6E2F1] bg-white p-4 sm:p-5">
            <label className="grid max-w-xs gap-2">
              <span className="font-semibold text-[#12233A]">New width in pixels</span>
              <input type="number" inputMode="numeric" min={10} max={5000} value={width}
                onChange={(event) => setWidth(event.target.value)} aria-describedby="resize-width-help"
                className="min-h-12 w-full rounded-xl border border-[#A9BFD9] px-3" />
              <span id="resize-width-help" className="text-sm text-[#334155]">The height adjusts automatically.</span>
            </label>
            <button type="button" onClick={resize} className={action}>Resize image</button>
          </div>
        )}
        {busy && <ConversionProgress steps={steps} currentStep={stage} />}
        {result && file && (
          <section aria-label="Resize result" className="rounded-2xl border border-[#C8DBF4] bg-white p-4 sm:p-5">
            <p role="status" className="mb-4 flex items-center gap-2 font-semibold text-[#163252]"><CheckCircle2 size={19} aria-hidden="true" /> Ready to download · {result.width} × {result.height} px</p>
            <DownloadButton label="Download resized image" onDownload={() => {
              const link = document.createElement("a");
              link.href = result.url;
              link.download = `resized_${file.name.replace(/\.[^.]+$/, "")}.${result.ext}`;
              link.click();
            }} />
            <div className="mt-3 flex flex-wrap gap-x-5">
              <button type="button" onClick={clear} className="min-h-11 font-semibold text-[#154C9D] underline">Change width</button>
              <button type="button" onClick={() => select(null)} className="min-h-11 font-semibold text-[#154C9D] underline">Choose another image</button>
            </div>
          </section>
        )}
      </div>
    </ToolLayout>
  );
}
