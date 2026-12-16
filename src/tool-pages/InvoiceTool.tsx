import { useState } from "react";
import { TopNav } from "../components/TopNav";
import { Footer } from "../components/Footer";
import { FileText, Printer, Plus, Trash2, ImagePlus, X } from "lucide-react";

interface LineItem {
  desc: string;
  qty: number;
  price: number;
}

export function InvoiceTool() {
  const [invoiceNum, setInvoiceNum] = useState("INV-001");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [from, setFrom] = useState("My Company\n123 Business Rd\nCity, State 12345");
  const [to, setTo] = useState("Client Name\n456 Client St\nCity, State 67890");
  const [currency, setCurrency] = useState("$");
  const [taxRate, setTaxRate] = useState(0);
  const [notes, setNotes] = useState("Thank you for your business.");
  const [logo, setLogo] = useState<string | null>(null);

  const [items, setItems] = useState<LineItem[]>([
    { desc: "Professional services", qty: 1, price: 1500 },
    { desc: "Hosting", qty: 1, price: 120 },
  ]);

  const handleAddItem = () => setItems([...items, { desc: "", qty: 1, price: 0 }]);
  const handleRemoveItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const updateItem = (index: number, field: keyof LineItem, val: string | number) => {
    const next = [...items];
    (next[index] as any)[field] = val;
    setItems(next);
  };

  const handleLogoUpload = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setLogo(reader.result as string);
    reader.readAsDataURL(file);
  };

  const subtotal = items.reduce((acc, item) => acc + item.qty * item.price, 0);
  const tax = taxRate >= 0 ? subtotal * (taxRate / 100) : 0;
  const total = subtotal + tax;

  return (
    <div className="w-full min-h-screen bg-[#F5F8FC] text-[#0A0A0A] font-sans flex flex-col print:bg-white">
      <div className="print:hidden">
        <TopNav />
      </div>

      <section className="bg-[linear-gradient(135deg,#0B5CFF_0%,#3B82F6_45%,#EAF2FF_100%)] text-white print:hidden">
        <div className="max-w-6xl mx-auto px-5 py-9 md:py-12 flex flex-col lg:flex-row lg:items-end gap-7 justify-between">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-4 text-white/75 text-[14px] font-medium">
              <FileText className="w-5 h-5" />
              Business tools
            </div>
            <h1 className="m-0 text-[36px] md:text-[44px] font-bold tracking-[-0.04em] leading-none">
              Invoice Generator
            </h1>
            <p className="mt-4 mb-0 max-w-[58ch] text-[17px] leading-[1.7] text-white/78">
              Create a clean professional invoice, edit it in place, then print or save it as a PDF.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 items-end">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-white/70">Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="min-w-[130px] bg-white text-[#0A0A0A] border-0 rounded-xl px-3.5 py-2.5 font-semibold"
              >
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
                <option value="¥">JPY (¥)</option>
                <option value="₹">INR (₹)</option>
                <option value="A$">AUD (A$)</option>
                <option value="C$">CAD (C$)</option>
                <option value="₦">NGN (₦)</option>
                <option value="R">ZAR (R)</option>
                <option value="">None</option>
              </select>
            </label>

            <button
              onClick={() => window.print()}
              className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 bg-[#0A0A0A] text-white rounded-xl font-semibold hover:bg-white hover:text-[#0A0A0A] transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-6xl mx-auto w-full px-5 py-8 md:py-12 print:p-0 print:max-w-none">
        <div className="bg-white border border-[#DCE3ED] rounded-[24px] overflow-hidden print:border-none print:rounded-none">
          <div className="p-6 sm:p-9 md:p-12 flex flex-col gap-10">
            <div className="flex flex-col md:flex-row justify-between gap-8">
              <div className="max-w-[440px] flex-1">
                <div className="mb-6">
                  {logo ? (
                    <div className="inline-flex items-start gap-3">
                      <div className="max-w-[180px] max-h-[84px] flex items-center">
                        <img src={logo} alt="Company logo" className="max-h-[84px] max-w-[180px] object-contain" />
                      </div>
                      <button
                        onClick={() => setLogo(null)}
                        className="print:hidden w-9 h-9 min-h-0 rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:text-red-600 hover:bg-red-50"
                        aria-label="Remove logo"
                      >
                        <X className="w-4 h-4 mx-auto" />
                      </button>
                    </div>
                  ) : (
                    <label className="print:hidden inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#B8CBE5] bg-[#F8FBFF] text-[#0B5CFF] font-semibold cursor-pointer hover:bg-[#EEF5FF] transition-colors">
                      <ImagePlus className="w-4 h-4" />
                      Add company logo
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="hidden"
                        onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                      />
                    </label>
                  )}
                </div>
                <div className="text-[13px] uppercase tracking-[0.08em] font-semibold text-[#6B7280] mb-2">
                  From
                </div>
                <textarea
                  className="w-full rounded-xl border border-transparent hover:border-[#DCE3ED] focus:border-[#146BFF] focus:bg-[#F8FBFF] outline-none resize-none p-3 -ml-3 font-medium leading-[1.7]"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="md:text-right md:min-w-[240px]">
                <div className="text-[#0B5CFF] font-bold text-[34px] tracking-[-0.04em] mb-5">INVOICE</div>
                <div className="grid grid-cols-[auto_1fr] md:grid-cols-[auto_130px] gap-x-4 gap-y-3 items-center text-[14px]">
                  <span className="text-[#6B7280] font-medium">Invoice no.</span>
                  <input
                    value={invoiceNum}
                    onChange={(e) => setInvoiceNum(e.target.value)}
                    className="md:text-right rounded-lg border border-[#E5E7EB] px-2.5 py-2 font-semibold"
                  />
                  <span className="text-[#6B7280] font-medium">Date</span>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="md:text-right rounded-lg border border-[#E5E7EB] px-2.5 py-2 font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#EEF5FF] p-5 md:p-6">
              <div className="text-[13px] uppercase tracking-[0.08em] font-semibold text-[#0B5CFF] mb-2">
                Bill to
              </div>
              <textarea
                className="w-full bg-transparent outline-none resize-none font-medium leading-[1.7]"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                rows={4}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[660px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DCE3ED] text-[13px] uppercase tracking-[0.06em] text-[#6B7280]">
                    <th className="py-3 pr-4 font-semibold">Description</th>
                    <th className="py-3 px-3 font-semibold text-right w-24">Qty</th>
                    <th className="py-3 px-3 font-semibold text-right w-36">Price</th>
                    <th className="py-3 px-3 font-semibold text-right w-36">Total</th>
                    <th className="py-3 pl-2 w-10 print:hidden"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={i} className="border-b border-[#EDF1F5] group">
                      <td className="py-3 pr-4">
                        <input
                          value={item.desc}
                          onChange={(e) => updateItem(i, "desc", e.target.value)}
                          placeholder="Item description"
                          className="w-full rounded-lg border border-transparent hover:border-[#E5E7EB] focus:border-[#146BFF] px-2.5 py-2 outline-none font-medium"
                        />
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="number"
                          value={item.qty}
                          onChange={(e) => updateItem(i, "qty", parseFloat(e.target.value) || 0)}
                          className="w-full text-right rounded-lg border border-[#E5E7EB] px-2.5 py-2 outline-none"
                        />
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-end gap-1">
                          <span className="text-[#6B7280]">{currency}</span>
                          <input
                            type="number"
                            value={item.price}
                            onChange={(e) => updateItem(i, "price", parseFloat(e.target.value) || 0)}
                            className="w-24 text-right rounded-lg border border-[#E5E7EB] px-2.5 py-2 outline-none"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold">
                        {currency}{(item.qty * item.price).toFixed(2)}
                      </td>
                      <td className="py-3 pl-2 print:hidden">
                        <button
                          onClick={() => handleRemoveItem(i)}
                          aria-label="Remove item"
                          className="w-10 h-10 min-h-0 rounded-lg text-[#9CA3AF] hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4 mx-auto" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <button
                onClick={handleAddItem}
                className="print:hidden mt-4 inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#EEF5FF] text-[#0B5CFF] font-semibold hover:bg-[#DCEAFF] transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add item
              </button>
            </div>

            <div className="grid gap-8 md:grid-cols-[1fr_340px] items-start">
              <div>
                <div className="text-[13px] uppercase tracking-[0.08em] font-semibold text-[#6B7280] mb-2">
                  Notes
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-[#E5E7EB] p-3.5 outline-none focus:border-[#146BFF] resize-none text-[14px] leading-[1.7]"
                />
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB] p-5">
                <div className="flex justify-between py-2 text-[15px]">
                  <span className="text-[#6B7280]">Subtotal</span>
                  <strong>{currency}{subtotal.toFixed(2)}</strong>
                </div>

                <div className="flex justify-between items-center py-2 text-[15px]">
                  <span className="text-[#6B7280] flex items-center gap-2">
                    Tax / VAT
                    <input
                      type="number"
                      value={taxRate}
                      onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                      className="print:hidden w-16 rounded-lg border border-[#DCE3ED] px-2 py-1.5 text-center text-[#0A0A0A]"
                    />
                    <span className="print:hidden">%</span>
                  </span>
                  <strong>{currency}{tax.toFixed(2)}</strong>
                </div>

                <div className="mt-3 pt-4 border-t border-[#DCE3ED] flex justify-between items-end gap-5">
                  <span className="font-semibold text-[16px]">Total due</span>
                  <span className="font-bold text-[28px] tracking-[-0.03em] text-[#0B5CFF]">
                    {currency}{total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}
