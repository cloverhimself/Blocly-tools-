import { FFmpeg } from "@ffmpeg/ffmpeg";

export type AudioFormat = "MP3" | "WAV" | "AAC" | "OGG";
export const maxMediaBytes = 256 * 1024 * 1024;
const codecs = { MP3: "libmp3lame", WAV: "pcm_s16le", AAC: "aac", OGG: "libvorbis" };
const mimeTypes = { MP3: "audio/mpeg", WAV: "audio/wav", AAC: "audio/aac", OGG: "audio/ogg" };

export async function convertMediaAudio(
  file: File, format: AudioFormat, quality: number,
  onProgress?: (percent: number) => void, onLoaded?: () => void
): Promise<Blob> {
  if (!file.size) throw new Error("Choose a file that is not empty.");
  if (file.size > maxMediaBytes) throw new Error("Choose a file smaller than 256 MB. Large files can exhaust browser memory.");
  if (!Object.hasOwn(codecs,format) || !Number.isInteger(quality) || quality < 32 || quality > 320)
    throw new Error("Choose a valid audio format and quality.");
  const ffmpeg = new FFmpeg();
  const root = new URL("/runtime-assets/ffmpeg-0.12.6/", window.location.origin);
  const progress = ({ progress }: { progress: number }) => {
    if (Number.isFinite(progress) && progress >= 0) onProgress?.(Math.min(100, progress * 100));
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    // Explicit module worker and same-origin WASM keep the converter independent
    // of cross-origin CDN headers and Webpack's dynamic worker imports.
    await Promise.race([
      ffmpeg.load({ classWorkerURL: new URL("worker.js", root).href,
        coreURL: new URL("ffmpeg-core.js",root).href,
        wasmURL: new URL("ffmpeg-core.wasm",root).href }),
      new Promise<never>((_, reject) => { timer=setTimeout(()=>reject(new Error("The converter could not load. Refresh and try again.")), 45000); })
    ]);
    if (timer) clearTimeout(timer);
    onLoaded?.();
    ffmpeg.on("progress", progress);
    const extension = /\.[a-z0-9]{1,8}$/i.exec(file.name)?.[0] ?? ".media";
    const input = "input"+extension;
    const output = "output."+format.toLowerCase();
    await ffmpeg.writeFile(input, new Uint8Array(await file.arrayBuffer()));
    const args = ["-i",input,"-map","0:a:0","-vn","-c:a",codecs[format]];
    if (format !== "WAV") args.push("-b:a", quality+"k");
    args.push(output);
    const code = await ffmpeg.exec(args, 180000);
    if (code !== 0) throw new Error("Unable to decode an audio track. Check that the file has audio and is supported.");
    const data = await ffmpeg.readFile(output);
    if (typeof data === "string" || data.byteLength === 0) throw new Error("The converter produced no audio.");
    return new Blob([new Uint8Array(data)], {type:mimeTypes[format]});
  } finally {
    if (timer) clearTimeout(timer);
    ffmpeg.off("progress",progress);
    // Each conversion has a fresh worker and filesystem. A failed or repeated
    // conversion cannot retain a corrupt output or accumulate listeners/memory.
    ffmpeg.terminate();
  }
}
