import React, { useCallback, useRef, useState } from "react";
import { UploadCloud, File as FileIcon } from "lucide-react";

import { matchesFileType } from "../lib/fileAccept";

export type DropzoneState = 'empty' | 'file' | 'done' | 'error';

export function Dropzone({
  state,
  fileName,
  fileMeta,
  onFileSelect,
  onReset,
  label = "Drag and drop a file here",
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
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState(false);
  const select = useCallback((file: File) => {
    const allowed = matchesFileType(file, accept);
    setRejected(!allowed);
    if (allowed) onFileSelect(file);
  }, [accept, onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (state !== 'empty') return;
    const file = e.dataTransfer.files[0];
    if (file) select(file);
  }, [select, state]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragging(true);
  }, []);

  const handleClick = useCallback(() => {
    if (state === 'empty') inputRef.current?.click();
  }, [state]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) select(file);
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
          type="button"
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
          }}
          className={`w-full h-full flex-1 min-h-[210px] flex flex-col items-center justify-center gap-3 rounded-2xl border-[3px] border-dotted px-4 py-6 sm:px-7 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#154C9D] ${dragging ? 'bg-[#DAE9FF] border-[#164D9E]' : 'bg-[#EFF6FF] border-[#3473C5] hover:bg-[#E3EFFF] hover:border-[#154C9D]'}`}
        >
          <UploadCloud aria-hidden="true" className="pointer-events-none size-10 text-[#154C9D]" strokeWidth={1.8} />
          <span className="pointer-events-none inline-flex min-h-11 items-center rounded-lg bg-[#1555B3] px-5 text-base font-semibold text-white">Choose file</span>
          <span className="pointer-events-none text-base font-medium text-[#24364B]">{dragging ? 'Drop to select this file' : label.replace(/, or$/, '')}</span>
          <span className="pointer-events-none text-sm text-[#445A74]">{acceptedTypesLabel}</span>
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
                type="button"
                onClick={onReset}
                className="flex-none border border-[#DDE2EA] bg-white rounded-lg px-3.5 py-2 text-[14px] font-medium cursor-pointer text-[#111111] hover:bg-[#E8F2FF] transition-colors"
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
            <span role="status" className="text-[14px] text-[#111111]">{m.text}</span>
          </div>
        </div>
      )}
      {isEmpty && rejected && <p role="alert" className="mt-2 text-sm font-medium text-[#9B1C1C]">
        That file type is not supported here. {acceptedTypesLabel}.
      </p>}
    </div>
  );
}
