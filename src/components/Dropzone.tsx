import React, { useCallback, useRef } from "react";
import { UploadCloud, File as FileIcon } from "lucide-react";

export type DropzoneState = 'empty' | 'file' | 'done' | 'error';

export function Dropzone({
  state,
  fileName,
  fileMeta,
  onFileSelect,
  onReset,
  label = "Drop a file here, or",
  acceptedTypesLabel = "All files supported",
  icon: Icon = FileIcon,
  accept = "*/*",
  messages
}: {
  state: DropzoneState;
  fileName?: string;
  fileMeta?: string;
  onFileSelect: (file: File) => void;
  onReset?: () => void;
  label?: string;
  acceptedTypesLabel?: string;
  icon?: any;
  accept?: string;
  messages?: { file?: string, done?: string, error?: string };
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (state !== 'empty') return;
    const file = e.dataTransfer.files[0];
    if (file) onFileSelect(file);
  }, [onFileSelect, state]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleClick = useCallback(() => {
    if (state === 'empty') inputRef.current?.click();
  }, [state]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
    e.target.value = '';
  };

  const isEmpty = state === 'empty';

  const map = {
    file: { dot: '#146BFF', text: messages?.file || 'Ready to process - running purely on your device.', rm: true },
    done: { dot: '#146BFF', text: messages?.done || 'Task completed successfully - ready to download.', rm: false },
    error: { dot: '#111111', text: messages?.error || 'Couldn\'t process this file. Try a different format.', rm: true }
  };
  
  const m = map[state as keyof typeof map] || map.file;

  return (
    <div className="w-full h-full flex flex-col flex-1 min-w-0">
      <input 
        type="file" 
        className="hidden" 
        ref={inputRef} 
        onChange={handleChange} 
        accept={accept}
      />
      {isEmpty ? (
        <button 
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="w-full h-full flex-1 min-h-[230px] flex flex-col items-center justify-center gap-3.5 bg-white border border-dashed border-[#C7D2E0] rounded-2xl cursor-pointer p-8 font-sans box-border transition-colors hover:bg-[#F8FAFC] hover:border-[#146BFF]/50"
        >
          <UploadCloud className="w-[44px] h-[44px] text-[#146BFF]" strokeWidth={1.5} />
          <div className="text-[18px] font-semibold text-[#0A0A0A] text-center">
            {label} <span className="text-[#146BFF]">browse files</span>
          </div>
          <div className="text-[14px] text-[#111111]/55 text-center mt-1">
            {acceptedTypesLabel}
          </div>
        </button>
      ) : (
        <div className="w-full h-full flex-1 min-h-[230px] box-border border border-[#E5E7EB] rounded-2xl p-6 flex flex-col justify-center gap-5 bg-[#FAFAFA] min-w-0">
          <div className="flex items-center gap-4 min-w-0 w-full overflow-hidden">
            <span className="w-[54px] h-[54px] flex-none border border-[#DCE7F7] rounded-xl bg-[#EEF5FF] flex items-center justify-center">
              <Icon className="w-[26px] h-[26px] text-[#111111]" strokeWidth={1.6} />
            </span>
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="font-mono font-semibold text-[15px] pl-1 text-[#111111] overflow-hidden text-ellipsis whitespace-nowrap" title={fileName}>
                {fileName}
              </div>
              <div className="font-mono text-[12px] pl-1 text-[#111111]/55 mt-1 overflow-hidden text-ellipsis whitespace-nowrap">
                {fileMeta}
              </div>
            </div>
            {m.rm && onReset && (
              <button 
                onClick={onReset}
                className="flex-none border border-[#DDE2EA] bg-white rounded-lg px-3.5 py-2 text-[14px] font-medium cursor-pointer text-[#111111] hover:bg-[#146BFF] transition-colors"
              >
                Replace
              </button>
            )}
          </div>
          <div className="border-t border-[#E5E7EB] pt-4 flex items-center gap-2.5">
            <span 
              className="w-[10px] h-[10px] flex-none rounded-full border border-[#111111]"
              style={{ backgroundColor: m.dot }}
            ></span>
            <span className="text-[14px] text-[#111111]">{m.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}
