"use client";

import { useMemo, useState } from "react";
import { ToolLayout } from "../components/ToolLayout";
import { Copy, Printer } from "lucide-react";

type Mode = "receipt" | "quotation" | "letterhead" | "meeting-minutes" | "email-signature";

const titles: Record<Mode, string> = {
  receipt: "Receipt Generator",
  quotation: "Quotation Generator",
  letterhead: "Letterhead Generator",
  "meeting-minutes": "Meeting Minutes Generator",
  "email-signature": "Email Signature Generator",
};

const descriptions: Record<Mode, string> = {
  receipt: "Create a clean receipt and print or save it as PDF.",
  quotation: "Build a professional quotation or estimate and save it as PDF.",
  letterhead: "Create a reusable business letterhead and print or save it as PDF.",
  "meeting-minutes": "Turn meeting notes into a clean minutes document ready to share.",
  "email-signature": "Create a professional email signature and copy the generated HTML.",
};

export function OfficeTemplateTool({ mode }: { mode: Mode }) {
  const [business, setBusiness] = useState("Company Name");
  const [contact, setContact] = useState("email@company.com · +234 000 000 0000");
  const [client, setClient] = useState("Client Name");
  const [amount, setAmount] = useState("0.00");
  const [currency, setCurrency] = useState("₦");
  const [description, setDescription] = useState("Professional services");
  const [notes, setNotes] = useState("Thank you for your business.");
  const [meetingTitle, setMeetingTitle] = useState("Weekly Team Meeting");
  const [attendees, setAttendees] = useState("Name 1, Name 2, Name 3");
  const [agenda, setAgenda] = useState("1. Updates\n2. Decisions\n3. Next steps");
  const [minutes, setMinutes] = useState("Key discussion points and decisions...");
  const [role, setRole] = useState("Role / Position");
  const [website, setWebsite] = useState("company.com");
  const [copied, setCopied] = useState(false);

  const signatureHtml = useMemo(() => {
    const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return '<table cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;color:#111827"><tr><td style="padding-right:16px;border-right:3px solid #146BFF"><strong style="font-size:16px">' + esc(business) + '</strong><br><span style="font-size:13px;color:#6B7280">' + esc(role) + '</span></td><td style="padding-left:16px;font-size:13px;line-height:1.6"><div>' + esc(contact) + '</div><div style="color:#146BFF">' + esc(website) + '</div></td></tr></table>';
  }, [business, role, contact, website]);

  const copySignature = async () => {
    await navigator.clipboard.writeText(signatureHtml);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  if (mode === "email-signature") {
    return (
      <ToolLayout title={titles[mode]} description={descriptions[mode]} category="Business">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#DCE5F0] bg-white/85 p-5 space-y-4">
            {[
              ["Name / company", business, setBusiness],
              ["Role", role, setRole],
              ["Contact", contact, setContact],
              ["Website", website, setWebsite],
            ].map(([label, value, setter]: any) => (
              <label key={label} className="block">
                <span className="block mb-2 text-[14px] font-semibold">{label}</span>
                <input value={value} onChange={(e) => setter(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3 bg-white" />
              </label>
            ))}
          </div>
          <div className="rounded-2xl border border-[#DCE5F0] bg-white p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="text-[13px] uppercase tracking-[0.08em] text-[#7A8999] mb-5">Preview</div>
              <div className="border border-[#E5E7EB] rounded-xl p-5" dangerouslySetInnerHTML={{ __html: signatureHtml }} />
            </div>
            <button onClick={copySignature} className="w-full min-h-[46px] rounded-xl bg-[#146BFF] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#0A0A0A]">
              <Copy className="w-4 h-4" /> {copied ? "HTML copied" : "Copy signature HTML"}
            </button>
          </div>
        </div>
      </ToolLayout>
    );
  }

  const isMeeting = mode === "meeting-minutes";
  const isLetterhead = mode === "letterhead";

  return (
    <ToolLayout title={titles[mode]} description={descriptions[mode]} category="Business">
      <div className="max-w-5xl mx-auto">
        <div className="print:hidden rounded-2xl border border-[#DCE5F0] bg-white/85 p-5 mb-6 grid sm:grid-cols-2 gap-4">
          <label>
            <span className="block mb-2 text-[14px] font-semibold">Company / organisation</span>
            <input value={business} onChange={(e) => setBusiness(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3" />
          </label>
          <label>
            <span className="block mb-2 text-[14px] font-semibold">Contact details</span>
            <input value={contact} onChange={(e) => setContact(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3" />
          </label>

          {isMeeting ? (
            <>
              <label>
                <span className="block mb-2 text-[14px] font-semibold">Meeting title</span>
                <input value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3" />
              </label>
              <label>
                <span className="block mb-2 text-[14px] font-semibold">Attendees</span>
                <input value={attendees} onChange={(e) => setAttendees(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3" />
              </label>
              <label className="sm:col-span-2">
                <span className="block mb-2 text-[14px] font-semibold">Agenda</span>
                <textarea value={agenda} onChange={(e) => setAgenda(e.target.value)} rows={4} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3 resize-y" />
              </label>
              <label className="sm:col-span-2">
                <span className="block mb-2 text-[14px] font-semibold">Minutes / decisions</span>
                <textarea value={minutes} onChange={(e) => setMinutes(e.target.value)} rows={6} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3 resize-y" />
              </label>
            </>
          ) : !isLetterhead ? (
            <>
              <label>
                <span className="block mb-2 text-[14px] font-semibold">{mode === "quotation" ? "Prepared for" : "Received from"}</span>
                <input value={client} onChange={(e) => setClient(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3" />
              </label>
              <label>
                <span className="block mb-2 text-[14px] font-semibold">Amount</span>
                <div className="flex gap-2">
                  <input value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-20 rounded-xl border border-[#D8E2ED] px-3 py-3" />
                  <input value={amount} onChange={(e) => setAmount(e.target.value)} className="flex-1 rounded-xl border border-[#D8E2ED] px-4 py-3" />
                </div>
              </label>
              <label className="sm:col-span-2">
                <span className="block mb-2 text-[14px] font-semibold">Description</span>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3 resize-y" />
              </label>
            </>
          ) : (
            <label className="sm:col-span-2">
              <span className="block mb-2 text-[14px] font-semibold">Footer / tagline</span>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-[#D8E2ED] px-4 py-3" />
            </label>
          )}
        </div>

        <div className="bg-white border border-[#DCE3ED] rounded-[24px] p-7 sm:p-10 md:p-12 min-h-[620px] print:border-none print:rounded-none">
          <div className="flex justify-between gap-6 border-b border-[#DCE3ED] pb-6">
            <div>
              <div className="text-[24px] font-bold tracking-[-0.03em]">{business}</div>
              <div className="mt-2 text-[13px] text-[#6B7280]">{contact}</div>
            </div>
            {!isLetterhead && <div className="text-[22px] font-bold text-[#146BFF] uppercase">{isMeeting ? "Minutes" : mode}</div>}
          </div>

          {isMeeting ? (
            <div className="mt-9 space-y-8">
              <div>
                <h2 className="text-[28px] font-bold tracking-[-0.03em]">{meetingTitle}</h2>
                <p className="text-[14px] text-[#6B7280]">Attendees: {attendees}</p>
              </div>
              <section>
                <h3 className="text-[14px] uppercase tracking-[0.08em] text-[#6B7280]">Agenda</h3>
                <p className="whitespace-pre-wrap leading-[1.8]">{agenda}</p>
              </section>
              <section>
                <h3 className="text-[14px] uppercase tracking-[0.08em] text-[#6B7280]">Discussion & decisions</h3>
                <p className="whitespace-pre-wrap leading-[1.8]">{minutes}</p>
              </section>
            </div>
          ) : isLetterhead ? (
            <div className="mt-12 text-[#8A98A8] leading-[1.9]">
              <p>Date: ____________________</p>
              <p className="mt-10">Dear ____________________,</p>
              <p className="mt-8">Start typing your letter after printing or save this page as a PDF template.</p>
              <div className="mt-[260px] border-t border-[#E5E7EB] pt-4 text-[13px]">{notes}</div>
            </div>
          ) : (
            <div className="mt-10">
              <div className="rounded-2xl bg-[#F6F9FD] p-6">
                <div className="text-[13px] text-[#6B7280]">{mode === "quotation" ? "Prepared for" : "Received from"}</div>
                <div className="mt-1 text-[19px] font-semibold">{client}</div>
              </div>
              <div className="mt-8 flex justify-between gap-8 border-b border-[#E5E7EB] pb-5">
                <div>
                  <div className="text-[13px] text-[#6B7280]">Description</div>
                  <div className="mt-2 whitespace-pre-wrap">{description}</div>
                </div>
                <div className="text-right">
                  <div className="text-[13px] text-[#6B7280]">Amount</div>
                  <div className="mt-2 text-[28px] font-bold text-[#146BFF]">{currency}{amount}</div>
                </div>
              </div>
              <p className="mt-8 text-[14px] text-[#6B7280]">{notes}</p>
            </div>
          )}
        </div>

        <button onClick={() => window.print()} className="print:hidden mt-5 w-full min-h-[48px] rounded-xl bg-[#146BFF] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#0A0A0A]">
          <Printer className="w-4 h-4" /> Print / Save PDF
        </button>
      </div>
    </ToolLayout>
  );
}
