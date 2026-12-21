import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

export function MultiFilePicker({ accept, label, hint, onSelect }: {
  accept: string;
  label: string;
  hint: string;
  onSelect: (files: FileList | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  return (
    <>
      <input ref={input} type="file" multiple accept={accept} className="hidden"
        onChange={(event) => { onSelect(event.target.files); event.target.value = ''; }} />
      <button type="button" onClick={() => input.current?.click()}
        onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; setDragging(true); }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
        onDrop={(event) => { event.preventDefault(); setDragging(false); onSelect(event.dataTransfer.files); }}
        className={`flex min-h-[210px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-[3px] border-dotted px-4 py-6 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#154C9D] ${dragging ? 'bg-[#DAE9FF] border-[#164D9E]' : 'bg-[#EFF6FF] border-[#3473C5] hover:bg-[#E3EFFF] hover:border-[#154C9D]'}`}>
        <UploadCloud aria-hidden="true" className="pointer-events-none size-10 text-[#154C9D]" strokeWidth={1.8} />
        <span className="pointer-events-none inline-flex min-h-11 items-center rounded-lg bg-[#1555B3] px-5 text-base font-semibold text-white">{label}</span>
        <span className="pointer-events-none text-base font-medium text-[#24364B]">{dragging ? 'Drop to add files' : 'Or drag and drop files here'}</span>
        <span className="pointer-events-none text-sm text-[#445A74]">{hint}</span>
      </button>
    </>
  );
}
