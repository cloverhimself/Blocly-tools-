import { ConversionProgress } from "./ConversionProgress";

export function ProgressBar({ value, indeterminate, label, valueLabel }: {
  value?: number;
  indeterminate?: boolean;
  label?: string;
  valueLabel?: string;
}) {
  return (
    <ConversionProgress
      steps={[(label ?? "Processing file").replace(/[.…]+$/, "")]}
      currentStep={0}
      percent={indeterminate ? undefined : value}
      detail={valueLabel}
    />
  );
}
