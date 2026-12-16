import { Download } from "lucide-react";

export function DownloadButton({
  label,
  onDownload
}: {
  label: string;
  onDownload: () => void;
}) {
  return (
    <button 
      onClick={onDownload}
      className="flex items-center justify-center gap-2.5 w-full min-h-[50px] px-5 py-3.5 bg-[#146BFF] text-white border border-[#146BFF] rounded-xl font-sans font-semibold text-[16px] cursor-pointer transition-all duration-200 hover:bg-[#0A0A0A] hover:border-[#0A0A0A] focus-visible:ring-4 focus-visible:ring-[#146BFF]/15"
    >
      <Download className="w-[18px] h-[18px]" strokeWidth={2} />
      <span>{label}</span>
    </button>
  );
}
