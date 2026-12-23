import { CompressAudioInput, CompressAudioOutput } from './types';
import { convertMediaAudio } from '../../lib/mediaConverter';

export async function compressAudio(input: CompressAudioInput): Promise<CompressAudioOutput> {
  if (!input.file) throw new Error("No file provided");
  const blob=await convertMediaAudio(input.file,"MP3",input.quality,input.onProgress);
  return {
    fileUrl:URL.createObjectURL(blob),
    originalSize:input.file.size,
    compressedSize:blob.size,
    format:"mp3",
    fileName:(input.file.name.replace(/\.[^.]+$/,"") || "audio")+"_compressed.mp3"
  };
}
