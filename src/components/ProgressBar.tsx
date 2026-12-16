import React from "react";

export function ProgressBar({ 
  value, 
  indeterminate, 
  label, 
  valueLabel 
}: { 
  value?: number; 
  indeterminate?: boolean; 
  label?: string; 
  valueLabel?: string; 
}) {
  const displayValue = Math.max(0, Math.min(100, Math.round(value || 0)));

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex justify-between items-baseline text-[14px] font-semibold text-[#0A0A0A]">
        <span>{label || 'Progress'}</span>
        <span>{indeterminate ? valueLabel : `${displayValue}%`}</span>
      </div>
      <div className="relative w-full h-2.5 rounded-full bg-[#E9EEF5] overflow-hidden">
        {!indeterminate && (
          <div 
            className="h-full rounded-full bg-[#146BFF] transition-all duration-300 ease-out" 
            style={{ width: `${displayValue}%` }}
          />
        )}
        {indeterminate && (
          <div className="btools-indeterminate absolute top-0 left-0 h-full w-[38%] rounded-full bg-[#146BFF]" />
        )}
      </div>
    </div>
  );
}
