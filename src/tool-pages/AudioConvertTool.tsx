import { useState, useEffect } from "react";
import { Dropzone, DropzoneState } from "../components/Dropzone";
import { ConversionProgress } from "../components/ConversionProgress";
import { DownloadButton } from "../components/DownloadButton";
import { convertMediaAudio, maxMediaBytes } from "../lib/mediaConverter";
import { AlertCircle, ChevronDown, ChevronUp } from "lucide-react";

type Format = 'MP3' | 'WAV' | 'AAC' | 'OGG';
type Quality = '128' | '192' | '256' | '320';

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

export function AudioConvertTool() {
  const [file, setFile] = useState<File | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState<number>(0);
  const [format, setFormat] = useState<Format>('MP3');
  const [quality, setQuality] = useState<Quality>('192');
  
  const [mode, setMode] = useState<'empty'|'selected'|'loading'|'processing'|'finalizing'|'success'|'error'>('empty');
  const [progress, setProgress] = useState<number>();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  
  const [conversionError,setConversionError]=useState("");
  
  useEffect(() => {
    if (!outUrl) return;
    return () => URL.revokeObjectURL(outUrl);
  }, [outUrl]);

  const handleFile = (selectedFile: File) => {
    if (selectedFile.size > maxMediaBytes) {
      alert("Choose a file smaller than 256 MB to avoid browser memory issues.");
      return;
    }
    setFile(selectedFile);
    setMode('selected');
    setOutUrl(null);
  };
  
  const handleReset = () => {
    setFile(null);
    setOutUrl(null);
    setMode('empty');
    setProgress(undefined);
  };

  const handleConvert = async () => {
    if (!file || mode === 'loading' || mode === 'processing' || mode === 'finalizing') return;
    setMode('loading');
    setProgress(undefined);
    
    setConversionError("");
    try {
      const blob = await convertMediaAudio(file, format, Number(quality),
        (percent) => setProgress(previous => Math.max(previous ?? 0, percent)),
        () => setMode('processing'));
      setMode('finalizing');
      setOutSize(blob.size);
      setOutUrl(URL.createObjectURL(blob));
      setMode('success');
    } catch (error) {
      setConversionError(error instanceof Error ? error.message : "The conversion failed. Please try again.");
      setMode('error');
    }
  };
  
  const handleDownload = () => {
    if (!outUrl) return;
    const a = document.createElement('a');
    a.href = outUrl;
    let baseName = file?.name.substring(0, file.name.lastIndexOf('.')) || 'audio';
    a.download = `${baseName}.${format.toLowerCase()}`;
    a.click();
  };

  const dzState: DropzoneState = 
    mode === 'empty' ? 'empty' : 
    (mode === 'success' ? 'done' : 
    (mode === 'error' ? 'error' : 'file'));
    
  const fileExt = file?.name.substring(file.name.lastIndexOf('.') + 1).toUpperCase() || '';

  return (
    <div className="w-full bg-[#FAFAFA] text-[#111111] font-sans flex flex-col">


      <div className="flex-1">
        <div className="max-w-5xl mx-auto px-5 py-10 md:py-14">

          <h1 className="m-0 text-[32px] md:text-[38px] font-extrabold tracking-[-0.03em] leading-[1.05]">
            Convert Audio
          </h1>
          <p className="mt-4 mb-8 text-[16px] leading-[1.5] text-[#111111]/66 max-w-[62ch]">
            Cross-convert audio files to standard formats like MP3, WAV, AAC, and OGG instantly on your device via client-side WebAssembly execution.
          </p>

          <div className="flex flex-col gap-6 w-full mt-6">
            <div className="relative">
               <Dropzone 
                 state={dzState} 
                 fileName={file?.name} 
                 fileMeta={file ? `${formatBytes(file.size)} - ${fileExt}` : undefined} 
                 onFileSelect={handleFile}
                 onReset={mode !== 'loading' && mode !== 'processing' && mode !== 'finalizing' ? handleReset : undefined}
                 accept="audio/*"
                 label="Drop an audio file here, or"
                 acceptedTypesLabel="MP3, WAV, AAC, FLAC, OGG"
               />
               {(mode !== 'empty') && (
                 <div className="absolute inset-0 z-20 pointer-events-none"></div>
               )}
            </div>

            <div className="flex flex-wrap gap-5 items-stretch">
              <div className={`flex-1 min-w-[280px] border border-[#111111] rounded-sm p-5 box-border ${(mode !== 'empty' && mode !== 'selected') ? 'opacity-50 pointer-events-none' : 'opacity-100'} transition-opacity`}>
                <div className="font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#111111]/60 mb-2.5">Output format</div>
                <div className="flex border border-[#111111] rounded-sm overflow-hidden mb-5">
                  {(['MP3', 'WAV', 'AAC', 'OGG'] as Format[]).map((f, i) => (
                    <button 
                      key={f} 
                      onClick={() => setFormat(f)}
                      className={`flex-1 py-[11px] px-1 border-none font-mono text-[12.5px] cursor-pointer ${format === f ? 'bg-[#FFD400]' : 'bg-[#FAFAFA] hover:bg-[#FFD400]/20'} ${i < 3 ? 'border-r border-[#111111]' : ''}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <div className={`font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#111111]/60 mb-2.5 ${format === 'WAV' ? 'opacity-50' : ''}`}>Quality - bitrate</div>
                <div className={`flex border border-[#111111] rounded-sm overflow-hidden ${format === 'WAV' ? 'opacity-50 pointer-events-none' : ''}`}>
                  {(['128', '192', '256', '320'] as Quality[]).map((q, i) => (
                    <button 
                      key={q} 
                      onClick={() => setQuality(q)}
                      className={`flex-1 py-[11px] px-1 border-none font-mono text-[11px] cursor-pointer ${quality === q ? 'bg-[#FFD400]' : 'bg-[#FAFAFA] hover:bg-[#FFD400]/20'} ${i < 3 ? 'border-r border-[#111111]' : ''}`}
                    >
                      {q} kbps
                    </button>
                  ))}
                </div>
                <div className="font-mono text-[11px] text-[#111111]/50 mt-3">
                  {format === 'WAV' ? 'Lossless quality.' : 'Higher bitrate → larger file, better audio.'}
                </div>
              </div>

              <div className="flex-1 min-w-[280px] border border-[#111111] rounded-sm p-5 box-border flex flex-col justify-center gap-3.5 min-h-[182px]">
                {mode === 'empty' && (
                  <>
                    <button disabled className="w-full py-[15px] bg-[#FAFAFA] text-[#111111]/40 border border-[#111111]/30 rounded-sm font-bold text-[15px] cursor-not-allowed">
                      Convert
                    </button>
                    <div className="font-mono text-[11.5px] text-[#111111]/50 text-center">Add a file to begin.</div>
                  </>
                )}

                {mode === 'selected' && (
                  <>
                    <button 
                      onClick={handleConvert}
                      className="w-full py-[15px] bg-[#FFD400] text-[#111111] border border-[#111111] rounded-sm font-bold text-[16px] cursor-pointer hover:bg-[#111111] hover:text-[#FFD400] transition-colors"
                    >
                      Convert to {format}
                    </button>
                    <div className="font-mono text-[11.5px] text-[#111111]/50 text-center">Runs in this tab - no upload</div>
                  </>
                )}

                {(mode === 'loading' || mode === 'processing' || mode === 'finalizing') && (
                  <ConversionProgress
                    steps={["Loading converter", "Converting audio", "Preparing download"]}
                    currentStep={mode === 'loading' ? 0 : mode === 'processing' ? 1 : 2}
                    percent={mode === 'processing' ? progress : undefined}
                    detail={mode === 'loading' ? "The converter may need an internet connection to load the first time." : `Output format: ${format}. Keep this tab open.`}
                  />
                )}

                {mode === 'success' && (
                  <>
                    <DownloadButton 
                      label={`Download ${(file?.name.substring(0, file.name.lastIndexOf('.')) || 'audio')}.${format.toLowerCase()}`}
                      onDownload={handleDownload}
                    />
                    <div className="flex justify-between items-center gap-2 font-mono text-[11.5px] text-[#111111]/60">
                      <span>{formatBytes(outSize)} - {format} {format !== 'WAV' ? `- ${quality} kbps` : ''}</span>
                      <button 
                        onClick={handleReset}
                        className="border-none bg-transparent text-[#111111] font-mono text-[11.5px] underline decoration-[#FFD400] decoration-2 cursor-pointer p-0 whitespace-nowrap"
                      >
                        Convert another
                      </button>
                    </div>
                  </>
                )}

                {mode === 'error' && (
                  <>
                    <div className="flex gap-2.5 items-start border border-[#111111] rounded-sm p-3 bg-[#FAFAFA]">
                      <AlertCircle className="w-[18px] h-[18px] text-[#111111] flex-none mt-[1px]" strokeWidth={2} />
                      <div className="text-[13px] leading-[1.45] text-[#111111]">
                        {conversionError || "Conversion failed. Please try another file."} Your file never left the device.
                      </div>
                    </div>
                    <button 
                      onClick={handleConvert}
                      className="w-full py-[14px] bg-[#111111] text-[#FFD400] border border-[#111111] rounded-sm font-bold text-[15px] cursor-pointer hover:bg-[#FFD400] hover:text-[#111111] transition-colors"
                    >
                      Try again
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="border border-[#111111] rounded-sm box-border mb-8">
              <button 
                onClick={() => setPrivacyOpen(!privacyOpen)}
                className="w-full flex justify-between items-center px-4 py-[13px] bg-[#FAFAFA] border-none cursor-pointer font-semibold text-[13.5px] text-[#111111]"
              >
                <span className="flex gap-2.5 items-center">
                  <div className="border-[1.8px] border-[#111111] rounded-sm px-1.5 py-0.5 text-[#111111] font-mono font-bold text-[10px]">?</div>
                  Is this private?
                </span>
                <span className="font-mono text-[16px] leading-[1]">
                  {privacyOpen ? <ChevronUp className="w-5 h-5"/> : <ChevronDown className="w-5 h-5"/>}
                </span>
              </button>
              {privacyOpen && (
                <div className="px-4 pb-[15px] pt-0.5 border-t border-[#111111] bg-[#FAFAFA]">
                  <p className="m-0 mt-3 text-[13px] leading-[1.6] text-[#111111]/75">
                    Yes. The file is decoded and re-encoded by WebAssembly running inside this browser tab. It is never uploaded, never stored, and never seen by us - there is no server in the loop. The converter engine is loaded from this site before processing begins.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
