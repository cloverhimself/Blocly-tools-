"use client";

import { useMemo, useState } from "react";
import { ToolLayout } from "../components/ToolLayout";
import { CalendarDays } from "lucide-react";

export function WorkingDaysTool() {
  const today = new Date().toISOString().slice(0, 10);
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const [excludeSaturday, setExcludeSaturday] = useState(true);
  const [excludeSunday, setExcludeSunday] = useState(true);

  const result = useMemo(() => {
    const s = new Date(start + "T00:00:00");
    const e = new Date(end + "T00:00:00");
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return null;

    let total = 0;
    let weekdays = 0;
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      total += 1;
      const day = d.getDay();
      if ((day === 6 && excludeSaturday) || (day === 0 && excludeSunday)) continue;
      weekdays += 1;
    }
    return { total, weekdays, excluded: total - weekdays };
  }, [start, end, excludeSaturday, excludeSunday]);

  return (
    <ToolLayout
      title="Working Days Calculator"
      description="Count working days between two dates and optionally exclude weekends."
      category="Business"
    >
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl border border-[#DCE5F0] bg-white/85 p-5 md:p-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <label>
              <span className="block mb-2 text-[14px] font-semibold">Start date</span>
              <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3" />
            </label>
            <label>
              <span className="block mb-2 text-[14px] font-semibold">End date</span>
              <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3" />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-[14px]">
              <input type="checkbox" checked={excludeSaturday} onChange={(e) => setExcludeSaturday(e.target.checked)} className="accent-[#146BFF]" />
              Exclude Saturdays
            </label>
            <label className="flex items-center gap-2 text-[14px]">
              <input type="checkbox" checked={excludeSunday} onChange={(e) => setExcludeSunday(e.target.checked)} className="accent-[#146BFF]" />
              Exclude Sundays
            </label>
          </div>

          <div className="mt-8 rounded-2xl bg-[#EEF5FF] p-6">
            {result ? (
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-[28px] font-bold text-[#146BFF]">{result.weekdays}</div>
                  <div className="mt-1 text-[13px] text-[#60758A]">Working days</div>
                </div>
                <div>
                  <div className="text-[28px] font-bold">{result.total}</div>
                  <div className="mt-1 text-[13px] text-[#60758A]">Calendar days</div>
                </div>
                <div>
                  <div className="text-[28px] font-bold">{result.excluded}</div>
                  <div className="mt-1 text-[13px] text-[#60758A]">Excluded</div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[#60758A]">
                <CalendarDays className="w-4 h-4" /> Choose a valid date range.
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
