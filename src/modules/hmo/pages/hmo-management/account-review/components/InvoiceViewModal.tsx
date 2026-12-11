import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import easyCareLogoFull from "@hmo/assets/icon/Frame 121.svg";
import {
  formatAccountAmount,
  type AccountReviewRecord,
} from "../data/mockAccountReviewRecords";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  record: AccountReviewRecord;
  onClose: () => void;
};

// ─── Invoice line items ───────────────────────────────────────────────────────

const LINE_ITEM_LABELS = [
  "CONSULTATION",
  "ACCOMMODATION",
  "MEDICATION",
  "INVESTIGATION",
] as const;

/**
 * Deterministically breaks the accumulated bill into POS-style line items.
 * The last item absorbs the remainder so the total always reconciles.
 */
export function buildInvoiceLineItems(record: AccountReviewRecord) {
  const total = record.accumulatedTotal;
  const count = LINE_ITEM_LABELS.length;
  const base = Math.floor(total / count / 100) * 100;

  const items = LINE_ITEM_LABELS.map((label, index) => ({
    label,
    amount: index === count - 1 ? total - base * (count - 1) : base,
  }));

  return items.filter((item) => item.amount > 0);
}

function formatNaira(amount: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

// ─── Print document builder (POS paper, 80mm roll) ─────────────────────────────

function buildPrintDocument(
  rec: AccountReviewRecord,
  items: { label: string; amount: number }[],
  invoiceNo: string,
  logoUrl: string,
): string {
  const itemsHtml = items
    .map(
      (item) => `
      <div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;">
        <span style="color:#374151;">${item.label}</span>
        <span style="font-weight:600;color:#111827;">${formatNaira(item.amount)}</span>
      </div>
    `,
    )
    .join("");

  const row = (label: string, value: string) => `
    <div style="display:flex;justify-content:space-between;padding:3px 0;font-size:12px;">
      <span style="color:#6b7280;">${label}</span>
      <span style="font-weight:600;color:#111827;text-align:right;">${value}</span>
    </div>
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${invoiceNo}</title>
  <style>
    @media print {
      @page { size: 80mm auto; margin: 4mm; }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #111827;
      max-width: 302px;
      margin: 0 auto;
      padding: 16px 12px;
      background: #fff;
    }
    .header { text-align: center; margin-bottom: 10px; }
    .header img { height: 28px; width: auto; object-fit: contain; }
    .doc-title {
      font-size: 14px; font-weight: 700; letter-spacing: 2px;
      border-top: 1px dashed #9ca3af; border-bottom: 1px dashed #9ca3af;
      padding: 6px 0; margin: 10px 0; text-align: center;
    }
    .totals { border-top: 1px dashed #9ca3af; margin-top: 8px; padding-top: 8px; }
    .grand { font-size: 14px; font-weight: 700; }
    .footer {
      margin-top: 14px; text-align: center; font-size: 11px; color: #6b7280;
    }
  </style>
</head>
<body>
  <div class="header">
    <img src="${logoUrl}" alt="EasyCare" />
  </div>

  <div class="doc-title">INVOICE</div>

  ${row("Invoice No", invoiceNo)}
  ${row("Date | Time", `${rec.date} | ${rec.time}`)}
  ${row("Patient", rec.name.toUpperCase())}
  ${row("Patient ID | Phone", `${rec.patientId} | ${rec.phoneNumber}`)}
  ${row("Biller", rec.senderName)}

  <div class="totals">
    ${itemsHtml}
  </div>

  <div class="totals" style="border-top:1px solid #111827;">
    ${row("Accumulated Bill", formatNaira(rec.accumulatedTotal))}
    ${row("Amount Paid", formatNaira(rec.amountPaid))}
    ${row("Outstanding", formatNaira(rec.outstanding))}
    <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:14px;font-weight:700;">
      <span>TOTAL DUE</span>
      <span>${formatNaira(rec.outstanding)}</span>
    </div>
  </div>

  <div class="footer">
    Thank you for choosing EasyCare.<br/>
    This is a system-generated invoice.
  </div>
</body>
</html>`;
}

// ─── Detail row (modal UI) ────────────────────────────────────────────────────

const DetailRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start justify-between gap-6 border-b border-dashed border-gray-200 py-2.5 last:border-b-0">
    <span className="shrink-0 text-xs text-gray-500">{label}</span>
    <div className="text-right text-xs font-medium text-gray-900">
      {children}
    </div>
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────

const InvoiceViewModal = ({ record, onClose }: Props) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const items = buildInvoiceLineItems(record);
  const invoiceNo = `INV-${record.patientId.replace("P-", "")}-${String(record.id).padStart(3, "0")}`;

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
    const html = buildPrintDocument(record, items, invoiceNo, logoUrl);

    const win = window.open("", "_blank", "width=380,height=700");
    if (!win) return;

    win.document.open();
    win.document.write(html);
    win.document.close();

    const img = win.document.querySelector("img");
    if (img && !img.complete) {
      img.addEventListener("load", () => {
        win.focus();
        win.print();
      });
      img.addEventListener("error", () => {
        win.focus();
        win.print();
      });
    } else {
      win.focus();
      win.print();
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        ref={modalRef}
        className="relative max-h-[90vh] w-full max-w-[380px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        {/* ── Close button on the top-right edge ────────────────────────── */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 rounded-full bg-white p-1.5 text-gray-500 shadow-sm transition hover:bg-[#EEECFA] hover:text-[#573FD1]"
          aria-label="Close invoice"
        >
          <X size={16} />
        </button>
        {/* ── POS-paper invoice ──────────────────────────────────────── */}
        <div className="mx-auto max-w-[302px] px-4 pb-5 pt-6">
          {/* Header card (finance modal design context) */}
          <div className="mb-4 rounded-xl bg-[#EEECFA] px-4 py-4 text-center">
            <div className="mb-2 flex justify-center">
              <img
                src={easyCareLogoFull}
                alt="EasyCare"
                className="h-7 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-gray-700">
              Invoice for{" "}
              <strong className="font-bold uppercase text-gray-900">
                {record.name}
              </strong>
            </p>
            <p className="mt-1 text-xl font-bold tracking-tight text-gray-900">
              {formatNaira(record.outstanding)}
            </p>
            <p className="text-xs font-semibold text-[#FC3131]">
              Outstanding balance
            </p>
          </div>

          {/* Invoice header */}
          <div className="border-y border-dashed border-gray-300 py-2 text-center text-sm font-bold tracking-[0.25em] text-gray-900">
            INVOICE
          </div>

          {/* Details */}
          <div className="mt-2">
            <DetailRow label="Invoice No">{invoiceNo}</DetailRow>
            <DetailRow label="Date | Time">
              {record.date} | {record.time}
            </DetailRow>
            <DetailRow label="Patient">
              <span className="block uppercase">{record.name}</span>
            </DetailRow>
            <DetailRow label="Patient ID | Phone">
              {record.patientId} | {record.phoneNumber}
            </DetailRow>
            <DetailRow label="Biller">{record.senderName}</DetailRow>
          </div>

          {/* Line items */}
          <div className="mt-3 border-t border-dashed border-gray-300 pt-3">
            {items.map((item) => (
              <div
                key={item.label}
                className="flex justify-between py-1 text-xs"
              >
                <span className="text-gray-600">{item.label}</span>
                <span className="font-semibold text-gray-900">
                  {formatAccountAmount(item.amount)}
                </span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="mt-3 space-y-1 border-t border-solid border-gray-800 pt-3">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Accumulated Bill</span>
              <span className="font-medium text-gray-900">
                {formatAccountAmount(record.accumulatedTotal)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Amount Paid</span>
              <span className="font-medium text-gray-900">
                {formatAccountAmount(record.amountPaid)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Outstanding</span>
              <span className="font-medium text-gray-900">
                {formatAccountAmount(record.outstanding)}
              </span>
            </div>
            <div className="flex justify-between border-t border-dashed border-gray-300 pt-2 text-sm font-bold text-gray-900">
              <span>TOTAL DUE</span>
              <span>{formatAccountAmount(record.outstanding)}</span>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] leading-relaxed text-gray-500">
            Thank you for choosing EasyCare.
            <br />
            This is a system-generated invoice.
          </p>
        </div>

        {/* ── Footer buttons (finance modal pattern) ──────────────────── */}
        <div className="flex gap-3 border-t border-gray-100 px-6 pb-6 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-[#573FD1] bg-white py-3 text-sm font-semibold text-[#573FD1] transition hover:bg-[#EEECFA]"
          >
            Update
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
    </div>,
    document.body,
  );
};

export default InvoiceViewModal;
