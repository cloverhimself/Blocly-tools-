import React, { ReactNode } from "react";

export interface ToolCardProps {
  key?: React.Key;
  label: string;
  desc: string;
  iconEl: ReactNode;
  featured?: boolean;
  to: string;
  disabled?: boolean;
  cloud?: boolean;
  onClick?: () => void;
}

export function ToolCard({
  label,
  desc,
  iconEl,
  featured,
  to,
  disabled,
  cloud,
  onClick,
}: ToolCardProps) {
  if (disabled) {
    return (
      <div className="flex flex-col gap-3 p-[18px] pb-5 bg-white border border-[#E5E7EB] rounded-xl text-[#111111] h-full min-h-[132px] opacity-40 blur-[1px] pointer-events-none select-none relative">
        <div className="flex items-center justify-between">
          <span className="block w-[26px] h-[26px] text-[#111111]">
            {iconEl}
          </span>
        </div>
        <div className="flex-1 flex flex-col justify-end">
          <div className="font-bold text-[15.5px] leading-tight tracking-tight mt-1">
            {label}
          </div>
          <div className="text-[12.5px] leading-[1.45] text-[#111111]/60 -mt-1">
            {desc}
          </div>
        </div>
      </div>
    );
  }

  return (
    <a
      href={to}
      onClick={onClick}
      className="group flex flex-col gap-3 p-[18px] pb-5 bg-white border border-[#E5E7EB] rounded-xl text-[#111111] cursor-pointer h-full min-h-[132px] hover:-translate-y-[2px] hover:border-[#146BFF]/40 transition-all duration-200 hover:shadow-[0_14px_38px_rgba(15,23,42,0.08)] active:translate-y-0"
    >
      <div className="flex items-center justify-between">
        <span className="block w-[26px] h-[26px] text-[#111111] transition-transform group-hover:scale-110 group-hover:text-[#146BFF]">
          {iconEl}
        </span>
        {featured && (
          <span className="font-mono text-[9px] tracking-[0.1em] uppercase border border-[#146BFF]/20 px-2 py-[3px] bg-[#EEF5FF] text-[#146BFF] rounded-full whitespace-nowrap">
            Popular
          </span>
        )}
      </div>
      <div className="flex-1 flex flex-col justify-end mt-1">
        <div className="font-bold text-[15.5px] leading-tight tracking-tight">
          {label}
        </div>
        <div className="text-[12.5px] leading-[1.45] text-[#111111]/60">
          {desc}
        </div>
      </div>
    </a>
  );
}
