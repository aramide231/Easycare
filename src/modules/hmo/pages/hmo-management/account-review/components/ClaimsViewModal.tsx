import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { toast } from "react-toastify";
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

function formatNaira(amount: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function claimsReference(record: AccountReviewRecord): string {
  return `CLM-${record.patientId.replace("P-", "")}-${String(record.id).padStart(3, "0")}`;
}

// ─── Claims line items ─────────────────────────────────────────────────────────

const CLAIM_ITEM_LABELS = [
  "CONSULTATION",
  "ACCOMMODATION",
  "MEDICATION",
  "INVESTIGATION",
] as const;

export function buildClaimItems(record: AccountReviewRecord) {
  const total = record.accumulatedTotal;
  const count = CLAIM_ITEM_LABELS.length;
  const base = Math.floor(total / count / 100) * 100;

  return CLAIM_ITEM_LABELS.map((label, index) => ({
    label,
    quantity: 1,
    unitAmount: index === count - 1 ? total - base * (count - 1) : base,
  })).filter((item) => item.unitAmount > 0);
}

// ─── Print document builder (A4 landscape) ─────────────────────────────────────

function buildPrintDocument(
  rec: AccountReviewRecord,
  items: { label: string; quantity: number; unitAmount: number }[],
  logoUrl: string,
): string {
  const itemsHtml = items
    .map(
      (item, i) => `
      <tr>
        <td style="padding:8px 6px;border:1px solid #e5e7eb;font-size:12px;">${i + 1}</td>
        <td style="padding:8px 6px;border:1px solid #e5e7eb;font-size:12px;">${item.label}</td>
        <td style="padding:8px 6px;border:1px solid #e5e7eb;font-size:12px;text-align:center;">${item.quantity}</td>
        <td style="padding:8px 6px;border:1px solid #e5e7eb;font-size:12px;text-align:right;">${formatNaira(item.unitAmount)}</td>
        <td style="padding:8px 6px;border:1px solid #e5e7eb;font-size:12px;text-align:right;">${formatNaira(item.unitAmount * item.quantity)}</td>
      </tr>
    `,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Claims ${claimsReference(rec)}</title>
  <style>
    @media print {
      @page { size: A4 landscape; margin: 12mm; }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #111827;
      padding: 24px;
    }
    .head {
      display: flex; align-items: center; justify-content: space-between;
      border-bottom: 2px solid #573FD1; padding-bottom: 12px; margin-bottom: 16px;
    }
    .head img { height: 36px; }
    .head h1 { font-size: 20px; letter-spacing: 2px; }
    .meta {
      display: grid; grid-template-columns: 1fr 1fr; gap: 4px 40px; margin-bottom: 16px;
      font-size: 12px;
    }
    .meta div { display: flex; justify-content: space-between; }
    .meta span:first-child { color: #6b7280; }
    table { width: 100%; border-collapse: collapse; }
    th {
      background: #EEECFA; color: #374151; font-size: 11px; text-transform: uppercase;
      padding: 8px 6px; border: 1px solid #e5e7eb; text-align: left;
    }
    .totals { margin-top: 16px; margin-left: auto; width: 320px; font-size: 12px; }
    .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { font-size: 14px; font-weight: 700; border-top: 1px solid #111827; padding-top: 6px; }
    .stamp {
      margin-top: 24px; display: flex; justify-content: space-between; font-size: 12px;
    }
    .sign { border-top: 1px solid #9ca3af; padding-top: 6px; width: 220px; text-align: center; color: #374151; }
  </style>
</head>
<body>
  <div class="head">
    <img src="${logoUrl}" alt="EasyCare" />
    <h1>PATIENT CLAIMS DETAILS</h1>
  </div>

  <div class="meta">
    <div><span>Claims Ref</span><span style="font-weight:600;">${claimsReference(rec)}</span></div>
    <div><span>Patient</span><span style="font-weight:600;">${rec.name.toUpperCase()}</span></div>
    <div><span>Date | Time</span><span style="font-weight:600;">${rec.date} | ${rec.time}</span></div>
    <div><span>Patient ID | Phone</span><span style="font-weight:600;">${rec.patientId} | ${rec.phoneNumber}</span></div>
    <div><span>Biller</span><span style="font-weight:600;">${rec.senderName}</span></div>
    <div><span>Status</span><span style="font-weight:600;">PENDING CONFIRMATION</span></div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:40px;">S/N</th>
        <th>Service Description</th>
        <th style="width:70px;text-align:center;">Qty</th>
        <th style="width:120px;text-align:right;">Unit Amount</th>
        <th style="width:130px;text-align:right;">Total (N)</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
  </table>

  <div class="totals">
    <div><span>Accumulated Bill</span><span>${formatNaira(rec.accumulatedTotal)}</span></div>
    <div><span>Amount Paid</span><span>${formatNaira(rec.amountPaid)}</span></div>
    <div><span>Outstanding</span><span>${formatNaira(rec.outstanding)}</span></div>
    <div class="grand"><span>CLAIM TOTAL</span><span>${formatNaira(rec.accumulatedTotal)}</span></div>
  </div>

  <div class="stamp">
    <div class="sign">Biller's Signature</div>
    <div class="sign">HMO Representative</div>
  </div>
</body>
</html>`;
}

// ─── Component ────────────────────────────────────────────────────────────────

const ClaimsViewModal = ({ record, onClose }: Props) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const items = buildClaimItems(record);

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

  const handleConfirm = () => {
    toast.success(`Claims ${claimsReference(record)} confirmed.`);
    onClose();
  };

  const handleConfirmAndPrint = () => {
    const logoUrl = new URL(easyCareLogoFull, window.location.origin).href;
    const html = buildPrintDocument(record, items, logoUrl);

    const win = window.open("", "_blank", "width=1000,height=720");
    if (!win) return;

    win.document.open();
    win.document.write(html);
    win.document.close();

    const print = () => {
      win.focus();
      win.print();
    };

    const img = win.document.querySelector("img");
    if (img && !img.complete) {
      img.addEventListener("load", print);
      img.addEventListener("error", print);
    } else {
      print();
    }

    toast.success(`Claims ${claimsReference(record)} confirmed.`);
    onClose();
  };

  const claimTotal = record.accumulatedTotal;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      {/* A4 landscape sheet: 297 x 210 aspect */}
      <div
        ref={modalRef}
        className="relative max-h-[92vh] w-full max-w-[1000px] overflow-y-auto rounded-lg bg-white shadow-2xl"
      >
        {/* Exit at the edge */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 rounded-full bg-white p-1.5 text-gray-500 shadow-sm transition hover:bg-[#EEECFA] hover:text-[#573FD1]"
          aria-label="Exit claims view"
        >
          <X size={16} />
        </button>

        {/* ── A4 sheet content ─────────────────────────────────────────── */}
        <div className="px-8 pb-6 pt-8">
          {/* Header */}
          <div className="mb-5 flex items-center justify-between border-b-2 border-[#573FD1] pb-3">
            <img
              src={easyCareLogoFull}
              alt="EasyCare"
              className="h-9 w-auto object-contain"
            />
            <h2 className="text-lg font-bold tracking-[0.2em] text-gray-900">
              PATIENT CLAIMS DETAILS
            </h2>
            <div className="w-24" />
          </div>

          {/* Meta grid */}
          <div className="mb-5 grid grid-cols-1 gap-x-10 gap-y-1 text-xs sm:grid-cols-2">
            <div className="flex justify-between border-b border-dashed border-gray-200 py-1.5">
              <span className="text-gray-500">Claims Ref</span>
              <span className="font-semibold text-gray-900">
                {claimsReference(record)}
              </span>
            </div>
            <div className="flex justify-between border-b border-dashed border-gray-200 py-1.5">
              <span className="text-gray-500">Patient</span>
              <span className="font-semibold uppercase text-gray-900">
                {record.name}
              </span>
            </div>
            <div className="flex justify-between border-b border-dashed border-gray-200 py-1.5">
              <span className="text-gray-500">Date | Time</span>
              <span className="font-semibold text-gray-900">
                {record.date} | {record.time}
              </span>
            </div>
            <div className="flex justify-between border-b border-dashed border-gray-200 py-1.5">
              <span className="text-gray-500">Patient ID | Phone</span>
              <span className="font-semibold text-gray-900">
                {record.patientId} | {record.phoneNumber}
              </span>
            </div>
            <div className="flex justify-between border-b border-dashed border-gray-200 py-1.5">
              <span className="text-gray-500">Biller</span>
              <span className="font-semibold text-gray-900">
                {record.senderName}
              </span>
            </div>
            <div className="flex justify-between border-b border-dashed border-gray-200 py-1.5">
              <span className="text-gray-500">Status</span>
              <span className="font-semibold text-amber-600">
                PENDING CONFIRMATION
              </span>
            </div>
          </div>

          {/* Items table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-[#EEECFA] text-left text-[11px] uppercase tracking-wide text-gray-600">
                  <th className="border border-gray-200 px-2 py-2">S/N</th>
                  <th className="border border-gray-200 px-2 py-2">
                    Service Description
                  </th>
                  <th className="border border-gray-200 px-2 py-2 text-center">
                    Qty
                  </th>
                  <th className="border border-gray-200 px-2 py-2 text-right">
                    Unit Amount
                  </th>
                  <th className="border border-gray-200 px-2 py-2 text-right">
                    Total (N)
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={item.label}>
                    <td className="border border-gray-200 px-2 py-2 text-xs">
                      {index + 1}
                    </td>
                    <td className="border border-gray-200 px-2 py-2 text-xs">
                      {item.label}
                    </td>
                    <td className="border border-gray-200 px-2 py-2 text-center text-xs">
                      {item.quantity}
                    </td>
                    <td className="border border-gray-200 px-2 py-2 text-right text-xs">
                      {formatAccountAmount(item.unitAmount)}
                    </td>
                    <td className="border border-gray-200 px-2 py-2 text-right text-xs font-medium">
                      {formatAccountAmount(item.unitAmount * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-5 ml-auto w-full max-w-xs space-y-1 text-xs sm:w-80">
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Accumulated Bill</span>
              <span className="font-medium text-gray-900">
                {formatAccountAmount(record.accumulatedTotal)}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Amount Paid</span>
              <span className="font-medium text-gray-900">
                {formatAccountAmount(record.amountPaid)}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Outstanding</span>
              <span className="font-medium text-gray-900">
                {formatAccountAmount(record.outstanding)}
              </span>
            </div>
            <div className="flex justify-between border-t border-solid border-gray-800 pt-2 text-sm font-bold text-gray-900">
              <span>CLAIM TOTAL</span>
              <span>{formatAccountAmount(claimTotal)}</span>
            </div>
          </div>

          {/* Signature strip */}
          <div className="mt-10 flex items-start justify-between text-xs text-gray-600">
            <div className="w-52 border-t border-gray-400 pt-2 text-center">
              Biller&apos;s Signature
            </div>
            <div className="w-52 border-t border-gray-400 pt-2 text-center">
              HMO Representative
            </div>
          </div>
        </div>

        {/* ── Footer: Confirm | Confirm & Print ────────────────────────── */}
        <div className="flex justify-end gap-3 border-t border-gray-100 px-8 pb-6 pt-4">
          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-lg border border-[#573FD1] bg-white px-6 py-3 text-sm font-semibold text-[#573FD1] transition hover:bg-[#EEECFA]"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={handleConfirmAndPrint}
            className="rounded-lg bg-[#573FD1] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
          >
            Confirm &amp; Print
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ClaimsViewModal;
