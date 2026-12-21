import { Check } from "lucide-react";
import { useId } from "react";

export function ConversionProgress({ steps, currentStep, detail, percent }: {
  steps: readonly string[];
  currentStep: number;
  detail?: string;
  percent?: number;
}) {
  const id = useId();
  const step = Math.max(0, Math.min(steps.length - 1, currentStep));
  const value = typeof percent === "number" && Number.isFinite(percent)
    ? Math.round(Math.max(0, Math.min(100, percent))) : undefined;
  const label = steps[step] ?? "Processing file";

  return (
    <div className="w-full rounded-2xl border border-[#C8DBF4] bg-[#F0F6FF] p-4 sm:p-5 text-[#163252]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p id={id} role="status" className="font-semibold text-base">{label}…</p>
        {value !== undefined && <span aria-hidden="true" className="text-sm tabular-nums font-semibold text-[#1852A3]">{value}%</span>}
      </div>
      <div role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}
        className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-[#D2E1F5]">
        {value === undefined ? (
          <div className="btools-indeterminate absolute inset-y-0 left-0 w-[38%] rounded-full bg-[#146BFF] motion-reduce:!animate-none" />
        ) : (
          <div className="h-full rounded-full bg-[#146BFF] motion-safe:transition-[width] motion-safe:duration-300"
            style={{ width: `${value}%` }} />
        )}
      </div>
      {detail && <p className="mt-2 text-sm leading-relaxed text-[#3D5572] [overflow-wrap:anywhere]">{detail}</p>}
      {steps.length > 1 && (
        <ol aria-label="Conversion stages" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {steps.map((item, index) => (
            <li key={item} aria-current={index === step ? "step" : undefined}
              className={`flex items-center gap-1.5 ${index === step ? "font-semibold text-[#154C9D]" : "text-[#455D78]"}`}>
              <span aria-hidden="true" className={`grid size-5 place-items-center rounded-full text-xs font-semibold ${index === step ? "bg-[#1555B3] text-white" : "bg-[#DFEAF9]"}`}>
                {index < step ? <Check size={13} /> : index + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
