"use client";
import { ConversionProgress } from "../components/ConversionProgress";

import { useState } from "react";
import { ToolLayout } from "../components/ToolLayout";
import { Dropzone } from "../components/Dropzone";
import { Table, Download } from "lucide-react";
import { downloadBlob } from "../lib/pdf";

export function ExcelToPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const convert = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const XLSX: any = await import("xlsx");
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });

      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      const pageW = 842;
      const pageH = 595;
      const margin = 34;
      const rowH = 22;
      const cols = Math.max(1, ...rows.map((r) => r.length));
      const colW = (pageW - margin * 2) / cols;
      let page = pdf.addPage([pageW, pageH]);
      let y = pageH - margin;

      rows.forEach((row, rowIndex) => {
        if (y < margin + rowH) {
          page = pdf.addPage([pageW, pageH]);
          y = pageH - margin;
        }
        row.slice(0, cols).forEach((cell, colIndex) => {
          const text = String(cell ?? "");
          const clipped = text.length > 26 ? text.slice(0, 25) + "…" : text;
          page.drawRectangle({
            x: margin + colIndex * colW,
            y: y - rowH,
            width: colW,
            height: rowH,
            borderColor: rgb(0.84, 0.88, 0.92),
            borderWidth: 0.6,
            color: rowIndex === 0 ? rgb(0.94, 0.97, 1) : rgb(1, 1, 1),
          });
          page.drawText(clipped, {
            x: margin + colIndex * colW + 5,
            y: y - 15,
            size: 9,
            font: rowIndex === 0 ? bold : font,
            color: rgb(0.08, 0.1, 0.14),
          });
        });
        y -= rowH;
      });

      downloadBlob(
        new Blob([await pdf.save()], { type: "application/pdf" }),
        file.name.replace(/\.[^.]+$/, "") + ".pdf",
      );
    } catch (e: any) {
      setError(e?.message || "Could not convert this spreadsheet.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout title="Excel to PDF" description="Turn Excel or CSV spreadsheets into a clean PDF directly in your browser." category="File Conversion">
      <div className="max-w-3xl mx-auto space-y-6">
        <Dropzone
          state={file ? "file" : "empty"}
          fileName={file?.name}
          fileMeta={file ? "Ready to convert" : undefined}
          onFileSelect={(f) => { setFile(f); setError(null); }}
          onReset={busy ? undefined : () => setFile(null)}
          accept=".xlsx,.xls,.csv"
          label="Drop an Excel or CSV file here, or"
          acceptedTypesLabel="XLSX · XLS · CSV"
          icon={Table}
        />
        {file && (
          <button onClick={convert} disabled={busy} className="w-full min-h-[48px] rounded-xl bg-[#146BFF] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#0A0A0A] disabled:opacity-50">
            <Download className="w-4 h-4" /> {busy ? "Creating PDF..." : "Convert & download PDF"}
          </button>
        )}
        {busy && <ConversionProgress steps={["Creating PDF"]} currentStep={0} detail="Keep this tab open until the file is ready." />}

        {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-[14px]">{error}</div>}
      </div>
    </ToolLayout>
  );
}
