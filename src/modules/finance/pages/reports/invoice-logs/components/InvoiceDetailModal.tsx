import { useEffect, useRef } from "react";
import easyCareLogoFull from "@hmo/assets/icon/Frame 121.svg";
import { ChevronLeft } from "lucide-react";
import type { InvoiceLogRecord } from "../data/mockInvoiceLogRecords";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  record: InvoiceLogRecord;
  onClose: () => void;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatAmount(amount: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function buildPrintDocument(rec: InvoiceLogRecord, logoUrl: string): string {
  const rows: { label: string; value: string }[] = [
    { label: "Patient Name",     value: rec.patientName },
    { label: "Patient ID",       value: rec.patientId   },
    { label: "Phone Number",     value: rec.phoneNumber  },
    { label: "Invoice No",       value: rec.invoiceNo    },
    { label: "Treatment Guide",  value: rec.treatmentGuide },
    { label: "Amount Paid",      value: formatAmount(rec.amountPaid) },
    { label: "Staff",            value: rec.staff },
    {
      label: "Date | Time",
      value: `${new Date(rec.date).toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
      })} ${rec.time}`,
    },
  ];

  const rowsHtml = rows
    .map(
      (row, i) => `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;
        padding:12px 0;${i < rows.length - 1 ? "border-bottom:1px solid #f3f4f6;" : ""}">
        <span style="font-size:13px;color:#6b7280;white-space:nowrap;margin-right:24px;">
          ${row.label}
        </span>
        <span style="font-size:13px;font-weight:500;color:#111827;text-align:right;">
          ${row.value}
        </span>
      </div>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>Invoice — ${rec.invoiceNo}</title>
  <style>
    @media print {
      @page { size: A5 portrait; margin: 20mm 15mm; }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
        "Helvetica Neue", Arial, sans-serif;
      background: #fff; color: #111827;
      padding: 32px; max-width: 520px; margin: 0 auto;
    }
    .top-card {
      background: #EEECFA; border-radius: 12px;
      padding: 28px 24px 24px; text-align: center; margin-bottom: 24px;
    }
    .logo-wrap { display:flex; justify-content:center; margin-bottom:16px; }
    .logo-wrap img { height:32px; width:auto; object-fit:contain; }
    .invoice-no { font-size:13px; color:#6b7280; margin-bottom:6px; }
    .amount { font-size:30px; font-weight:700; color:#111827;
      letter-spacing:-0.5px; margin-bottom:6px; }
    .treatment { font-size:13px; font-weight:600; color:#573FD1; }
    .section-title { font-size:14px; font-weight:700; color:#111827; margin-bottom:4px; }
    .details-block { border-top:1px solid #f3f4f6; }
  </style>
</head>
<body>
  <div class="top-card">
    <div class="logo-wrap"><img src="${logoUrl}" alt="EasyCare"/></div>
    <p class="invoice-no">Invoice No: ${rec.invoiceNo}</p>
    <p class="amount">${formatAmount(rec.amountPaid)}</p>
    <p class="treatment">${rec.treatmentGuide}</p>
  </div>
  <p class="section-title">Invoice Details</p>
  <div class="details-block">${rowsHtml}</div>
</body>
</html>`;
}

// ─── Detail row ───────────────────────────────────────────────────────────────

const DetailRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start justify-between gap-6 border-b border-gray-100 py-3.5 last:border-b-0">
    <span className="shrink-0 text-sm text-gray-500">{label}</span>
    <div className="text-right text-sm font-medium text-gray-900">
      {children}
    </div>
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────

const InvoiceDetailModal = ({ record, onClose }: Props) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePointerDown(e: PointerEvent) {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [onClose]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handlePrint = () => {
    const logoUrl = new URL(easyCareLogoFull, window.location.origin).href;
    const html = buildPrintDocument(record, logoUrl);
    const win = window.open("", "_blank", "width=640,height=800");
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    const img = win.document.querySelector("img");
    if (img && !img.complete) {
      img.addEventListener("load",  () => { win.focus(); win.print(); });
      img.addEventListener("error", () => { win.focus(); win.print(); });
    } else {
      win.focus();
      win.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        ref={modalRef}
        className="flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 pb-2 pt-6">
          {/* Back arrow */}
          <button
            type="button"
            onClick={onClose}
            className="mb-5 flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 text-gray-500 transition hover:bg-gray-50"
            aria-label="Close"
          >
            <ChevronLeft size={16} />
          </button>

          {/* Top card — purple tinted */}
          <div className="mb-6 rounded-xl bg-[#EEECFA] px-6 py-6 text-center">
            <div className="mb-4 flex justify-center">
              <img
                src={easyCareLogoFull}
                alt="EasyCare"
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="mb-1 text-xs text-gray-500">
              Invoice No: {record.invoiceNo}
            </p>
            <p className="mb-1 text-3xl font-bold tracking-tight text-gray-900">
              {formatAmount(record.amountPaid)}
            </p>
            <p className="text-sm font-semibold text-[#573FD1]">
              {record.treatmentGuide}
            </p>
          </div>

          {/* Invoice Details section */}
          <h3 className="mb-1 text-sm font-bold text-gray-900">
            Invoice Details
          </h3>

          <div className="divide-y divide-gray-100">
            <DetailRow label="Patient Name">
              {record.patientName}
            </DetailRow>

            <DetailRow label="Patient ID">
              <span className="block">{record.patientId}</span>
              <span className="block text-xs font-normal text-gray-500">
                {record.phoneNumber}
              </span>
            </DetailRow>

            <DetailRow label="Invoice No">
              {record.invoiceNo}
            </DetailRow>

            <DetailRow label="Treatment Guide">
              {record.treatmentGuide}
            </DetailRow>

            <DetailRow label="Amount Paid">
              {formatAmount(record.amountPaid)}
            </DetailRow>

            <DetailRow label="Staff">
              {record.staff}
            </DetailRow>

            <DetailRow label="Date | Time">
              <span className="block">
                {new Date(record.date).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <span className="block text-xs font-normal text-gray-500">
                {record.time}
              </span>
            </DetailRow>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 pb-6 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-[#573FD1] bg-white py-3 text-sm font-semibold text-[#573FD1] transition hover:bg-[#EEECFA]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 rounded-lg bg-[#573FD1] py-3 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
          >
            Print
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetailModal;
