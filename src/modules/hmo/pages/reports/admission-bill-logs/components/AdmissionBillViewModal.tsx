import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import easyCareLogoFull from "@hmo/assets/icon/Frame 121.svg";
import {
  formatBillAmount,
  type HmoAdmissionBillLogRecord,
} from "../data/mockHmoAdmissionBillLogRecords";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  record: HmoAdmissionBillLogRecord;
  onClose: () => void;
};

// ─── Facility constants ───────────────────────────────────────────────────────

const FACILITY_NAME = "St James Hospital";
const FACILITY_PHONE = "+234 012 3456 789";
const FACILITY_ADDRESS = "202, Lagos, Nigeria";
const FACILITY_EMAIL = "stjames@gmail.com";

// ─── Design helpers (AdmissionPreviewPanel pattern) ──────────────────────────

function SectionTab({ title }: { title: string }) {
  return (
    <div className="relative mb-4 border-b-2 border-[#573FD1]">
      <span className="inline-block rounded-t-md bg-[#573FD1] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
        {title}
      </span>
    </div>
  );
}

function FieldRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#D4D4D4] py-3 text-sm">
      <span className="shrink-0 text-gray-500">{label}</span>
      <span className="max-w-[55%] text-right font-medium text-gray-900">
        {value}
      </span>
    </div>
  );
}

function TwoColumnFields({
  fields,
}: {
  fields: { label: string; value: string }[];
}) {
  const midpoint = Math.ceil(fields.length / 2);
  const left = fields.slice(0, midpoint);
  const right = fields.slice(midpoint);

  return (
    <div className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
      <div>
        {left.map((f) => (
          <FieldRow key={f.label} label={f.label} value={f.value} />
        ))}
      </div>
      <div>
        {right.map((f) => (
          <FieldRow key={f.label} label={f.label} value={f.value} />
        ))}
      </div>
    </div>
  );
}

// ─── Bill line items ──────────────────────────────────────────────────────────

const LINE_ITEM_LABELS = [
  "CONSULTATION",
  "ACCOMMODATION",
  "MEDICATION",
  "INVESTIGATION",
] as const;

function buildLineItems(record: HmoAdmissionBillLogRecord) {
  const total = record.totalBill;
  const count = LINE_ITEM_LABELS.length;
  const base = Math.floor(total / count / 100) * 100;
  return LINE_ITEM_LABELS.map((label, i) => ({
    label,
    amount: i === count - 1 ? total - base * (count - 1) : base,
  }));
}

// ─── Print document (A4 portrait) ────────────────────────────────────────────

function buildPrintDocument(
  rec: HmoAdmissionBillLogRecord,
  logoUrl: string,
): string {
  const items = buildLineItems(rec);

  const row = (label: string, value: string) => `
    <div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px solid #f3f4f6;">
      <span style="color:#6b7280;">${label}</span>
      <span style="font-weight:600;color:#111827;text-align:right;">${value}</span>
    </div>`;

  const itemsHtml = items
    .map(
      (item, i) => `
      <tr>
        <td style="padding:7px 6px;border:1px solid #e5e7eb;font-size:12px;">${i + 1}</td>
        <td style="padding:7px 6px;border:1px solid #e5e7eb;font-size:12px;">${item.label}</td>
        <td style="padding:7px 6px;border:1px solid #e5e7eb;font-size:12px;text-align:right;">N ${item.amount.toLocaleString("en-NG", { minimumFractionDigits: 2 })}</td>
      </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>Admission Bill — ${rec.name}</title>
  <style>
    @media print{@page{size:A4 portrait;margin:14mm;}body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
    *{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#111827;padding:24px;max-width:780px;margin:0 auto;}
    h1{font-size:18px;letter-spacing:2px;text-align:center;margin-bottom:20px;}
    .section-label{font-size:13px;font-weight:700;color:#573FD1;border-bottom:2px solid #573FD1;padding-bottom:3px;margin:18px 0 6px;}
    table{width:100%;border-collapse:collapse;margin-top:4px;}
    th{background:#EEECFA;color:#374151;font-size:11px;text-transform:uppercase;padding:7px 6px;border:1px solid #e5e7eb;text-align:left;}
    .totals{margin-top:12px;}
    .total-row{display:flex;justify-content:space-between;padding:4px 0;font-size:12px;}
    .grand{font-size:14px;font-weight:700;border-top:1px solid #111827;padding-top:6px;margin-top:4px;}
    .footer{margin-top:32px;font-size:11px;text-align:center;color:#6b7280;}
  </style>
</head>
<body>
  <h1>ADMISSION BILL</h1>

  <p class="section-label">HEALTHCARE FACILITY DETAILS</p>
  ${row("Facility Name", FACILITY_NAME)}
  ${row("Phone Number", FACILITY_PHONE)}
  ${row("Address", FACILITY_ADDRESS)}
  ${row("Email Address", FACILITY_EMAIL)}

  <p class="section-label">PATIENT'S DETAILS</p>
  ${row("Patient Name", rec.name.toUpperCase())}
  ${row("Patient ID | Phone", `${rec.patientId} | ${rec.phoneNumber}`)}
  ${row("Gender", rec.gender)}
  ${row("Age", String(rec.age))}
  ${row("Patient Type", rec.patientType)}

  <p class="section-label">ADMISSION RECORDS</p>
  ${row("Admission Date | Time", `${rec.admissionDate} | ${rec.time}`)}
  ${row("Ward", rec.ward)}
  ${row("No. of Days", rec.noOfDays)}
  ${row("Admitted By", rec.admittedBy)}
  ${row("Discharged By", rec.dischargedBy)}

  <p class="section-label">BILL BREAKDOWN</p>
  <table>
    <thead>
      <tr>
        <th style="width:40px;">S/N</th>
        <th>Service Description</th>
        <th style="width:130px;text-align:right;">Amount (N)</th>
      </tr>
    </thead>
    <tbody>${itemsHtml}</tbody>
  </table>

  <div class="totals">
    <div class="total-row"><span style="color:#6b7280;">Total Bill</span><span style="font-weight:600;">N ${rec.totalBill.toLocaleString("en-NG", { minimumFractionDigits: 2 })}</span></div>
    <div class="total-row"><span style="color:#6b7280;">Amount Paid</span><span style="font-weight:600;">N ${rec.amountPaid.toLocaleString("en-NG", { minimumFractionDigits: 2 })}</span></div>
    <div class="total-row grand"><span>OUTSTANDING BALANCE</span><span>N ${rec.outstanding.toLocaleString("en-NG", { minimumFractionDigits: 2 })}</span></div>
  </div>

  <p class="footer">This is a system-generated admission bill document.</p>
</body>
</html>`;
}

// ─── Component ────────────────────────────────────────────────────────────────

const AdmissionBillViewModal = ({ record, onClose }: Props) => {
  const items = buildLineItems(record);

  const handlePrint = () => {
    const logoUrl = new URL(easyCareLogoFull, window.location.origin).href;
    const html = buildPrintDocument(record, logoUrl);
    const win = window.open("", "_blank", "width=800,height=1050");
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close"
        onClick={onClose}
      />

      {/* Side panel */}
      <aside
        className="relative flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-300"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admission-bill-view-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2
            id="admission-bill-view-title"
            className="text-lg font-bold text-gray-900"
          >
            Admission Bill
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:bg-gray-50"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* ── 1. Healthcare Facility Details ──────────────────────────── */}
          <div>
            <SectionTab title="HEALTHCARE FACILITY DETAILS" />
            <TwoColumnFields
              fields={[
                { label: "Facility Name", value: FACILITY_NAME },
                { label: "Phone Number", value: FACILITY_PHONE },
                { label: "Address", value: FACILITY_ADDRESS },
                { label: "Email Address", value: FACILITY_EMAIL },
              ]}
            />
          </div>

          {/* ── 2. Patient's Details ────────────────────────────────────── */}
          <div className="mt-7">
            <SectionTab title="PATIENT'S DETAILS" />
            <TwoColumnFields
              fields={[
                { label: "Patient Name", value: record.name },
                {
                  label: "Patient ID | Phone",
                  value: `${record.patientId} | ${record.phoneNumber}`,
                },
                { label: "Gender", value: record.gender },
                { label: "Age", value: String(record.age) },
                { label: "Patient Type", value: record.patientType },
              ]}
            />
          </div>

          {/* ── 3. Admission Records (uneditable) ───────────────────────── */}
          <div className="mt-7">
            <SectionTab title="ADMISSION RECORDS" />
            <TwoColumnFields
              fields={[
                {
                  label: "Admission Date | Time",
                  value: `${record.admissionDate} · ${record.time}`,
                },
                { label: "Ward", value: record.ward },
                { label: "No. of Days", value: record.noOfDays },
                { label: "Admitted By", value: record.admittedBy },
                { label: "Discharged By", value: record.dischargedBy },
              ]}
            />
          </div>

          {/* ── 4. Bill Breakdown ───────────────────────────────────────── */}
          <div className="mt-7">
            <SectionTab title="BILL BREAKDOWN" />
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-[#EEECFA] text-left text-[11px] uppercase tracking-wide text-gray-600">
                    <th className="border border-gray-200 px-3 py-2">S/N</th>
                    <th className="border border-gray-200 px-3 py-2">
                      Service Description
                    </th>
                    <th className="border border-gray-200 px-3 py-2 text-right">
                      Amount (N)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={item.label}>
                      <td className="border border-gray-200 px-3 py-2 text-xs text-gray-800">
                        {i + 1}
                      </td>
                      <td className="border border-gray-200 px-3 py-2 text-xs text-gray-800">
                        {item.label}
                      </td>
                      <td className="border border-gray-200 px-3 py-2 text-right text-xs font-medium text-gray-900">
                        {formatBillAmount(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="mt-4 ml-auto w-full max-w-xs space-y-1 text-xs sm:w-72">
              <div className="flex justify-between py-1">
                <span className="text-gray-500">Total Bill</span>
                <span className="font-medium text-gray-900">
                  {formatBillAmount(record.totalBill)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-500">Amount Paid</span>
                <span className="font-medium text-gray-900">
                  {formatBillAmount(record.amountPaid)}
                </span>
              </div>
              <div className="flex justify-between border-t border-solid border-gray-800 pt-2 text-sm font-bold text-gray-900">
                <span>OUTSTANDING BALANCE</span>
                <span>{formatBillAmount(record.outstanding)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 bg-white px-8 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-[#573FD1] px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4a35b0]"
          >
            <Printer size={16} />
            Print
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
};

export default AdmissionBillViewModal;
