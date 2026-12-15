import { useEffect, useRef } from "react";
import { Printer } from "lucide-react";
import easyCareLogoFull from "@hmo/assets/icon/Frame 121.svg";
import type {
  PaymentHistoryLogRecord,
  TransactionMethod,
} from "../data/mockPaymentHistoryLogRecords";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  record: PaymentHistoryLogRecord;
  onClose: () => void;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatAmount(amount: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

// ─── Print document builder ───────────────────────────────────────────────────

/**
 * Builds a fully self-contained HTML string for the receipt print window.
 * All styles are embedded — no Tailwind dependency, no DOM innerHTML dump.
 * The logo is inlined as an absolute URL so the print window can load it.
 */
function buildPrintDocument(
  rec: PaymentHistoryLogRecord,
  logoUrl: string,
): string {
  const ALL_METHODS: TransactionMethod[] = [
    "Cash",
    "POS",
    "Cheque",
    "Transfer",
  ];

  const txMethodHtml = ALL_METHODS.map((m, i) => {
    const sep =
      i > 0 ? `<span style="margin:0 6px;color:#9ca3af;">|</span>` : "";
    const style =
      m === rec.transactionMethod
        ? `font-weight:700;color:#573FD1;`
        : `font-weight:400;color:#111827;`;
    return `${sep}<span style="${style}">${m}</span>`;
  }).join("");

  const paymentTypeLabel =
    rec.paymentType === "deposit" ? "Deposit" : "Payment";

  const rows: { label: string; valueHtml: string }[] = [
    {
      label: "Payee Details",
      valueHtml: `
        <span style="display:block;text-transform:uppercase;font-weight:600;">${rec.payeeName}</span>
        <span style="display:block;font-size:12px;color:#6b7280;margin-top:2px;">| ${rec.payeePhone}</span>
      `,
    },
    {
      label: "Payer Details",
      valueHtml: `
        <span style="display:block;text-transform:uppercase;font-weight:600;">${rec.payerName}</span>
        <span style="display:block;font-size:12px;color:#6b7280;margin-top:2px;">${rec.payerUniqueId} | ${rec.payerPhone}</span>
      `,
    },
    {
      label: "Description",
      valueHtml: `<span>${rec.description}</span>`,
    },
    {
      label: "Payment Type",
      valueHtml: `<span style="display:inline-flex;align-items:center;">${txMethodHtml}</span>`,
    },
    {
      label: "Transaction Receipt No",
      valueHtml: `<span>${rec.transactionReceiptNo}</span>`,
    },
    {
      label: "Transaction Date | Time",
      valueHtml: `<span>${rec.transactionDateTime}</span>`,
    },
  ];

  const rowsHtml = rows
    .map(
      (row, i) => `
      <div style="
        display:flex;
        justify-content:space-between;
        align-items:flex-start;
        padding:12px 0;
        ${i < rows.length - 1 ? "border-bottom:1px solid #f3f4f6;" : ""}
      ">
        <span style="font-size:13px;color:#6b7280;white-space:nowrap;margin-right:24px;">
          ${row.label}
        </span>
        <div style="font-size:13px;font-weight:500;color:#111827;text-align:right;">
          ${row.valueHtml}
        </div>
      </div>
    `,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Payment Receipt</title>
  <style>
    @media print {
      @page {
        size: A5 portrait;
        margin: 20mm 15mm;
      }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
        "Helvetica Neue", Arial, sans-serif;
      background: #fff;
      color: #111827;
      padding: 32px;
      max-width: 520px;
      margin: 0 auto;
    }

    /* ── Top card ── */
    .top-card {
      background: #EEECFA;
      border-radius: 12px;
      padding: 28px 24px 24px;
      text-align: center;
      margin-bottom: 24px;
    }
    .logo-wrap {
      display: flex;
      justify-content: center;
      margin-bottom: 16px;
    }
    .logo-wrap img {
      height: 32px;
      width: auto;
      object-fit: contain;
    }
    .subtitle {
      font-size: 13px;
      color: #374151;
      margin-bottom: 10px;
      line-height: 1.5;
    }
    .subtitle strong {
      font-weight: 700;
      color: #111827;
      text-transform: uppercase;
    }
    .amount {
      font-size: 30px;
      font-weight: 700;
      color: #111827;
      letter-spacing: -0.5px;
      margin-bottom: 6px;
    }
    .remark {
      font-size: 13px;
      font-weight: 600;
      color: #16a34a;
    }

    /* ── Details section ── */
    .section-title {
      font-size: 14px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 4px;
    }
    .details-block {
      border-top: 1px solid #f3f4f6;
    }
  </style>
</head>
<body>
  <!-- Top card -->
  <div class="top-card">
    <div class="logo-wrap">
      <img src="${logoUrl}" alt="EasyCare" />
    </div>
    <p class="subtitle">
      ${paymentTypeLabel} for <strong>${rec.payerName}</strong> to Available Balance
    </p>
    <p class="amount">${formatAmount(rec.amount)}</p>
    <p class="remark">${rec.remark}</p>
  </div>

  <!-- Transaction details -->
  <p class="section-title">Transaction Details</p>
  <div class="details-block">
    ${rowsHtml}
  </div>
</body>
</html>`;
}

// ─── Transaction Type row (modal UI) ─────────────────────────────────────────

const ALL_METHODS: TransactionMethod[] = ["Cash", "POS", "Cheque", "Transfer"];

const TransactionTypeRow = ({ active }: { active: TransactionMethod }) => (
  <span className="flex items-center">
    {ALL_METHODS.map((method, i) => (
      <span key={method} className="flex items-center">
        {i > 0 && <span className="mx-1 select-none text-gray-400">|</span>}
        <span
          className={
            method === active
              ? "font-semibold text-[#573FD1]"
              : "font-normal text-gray-800"
          }
        >
          {method}
        </span>
      </span>
    ))}
  </span>
);

// ─── Detail row (modal UI) ────────────────────────────────────────────────────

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

const PaymentHistoryReceiptModal = ({ record, onClose }: Props) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on backdrop click
  useEffect(() => {
    function handlePointerDown(e: PointerEvent) {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [onClose]);

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  // ── Print ───────────────────────────────────────────────────────────────────
  const handlePrint = () => {
    // Resolve the logo to an absolute URL so the print window can load it.
    // easyCareLogoFull is a Vite-processed asset path (e.g. "/assets/Frame-121-abc123.svg").
    const logoUrl = new URL(easyCareLogoFull, window.location.origin).href;

    const html = buildPrintDocument(record, logoUrl);

    const win = window.open("", "_blank", "width=640,height=800");
    if (!win) return;

    win.document.open();
    win.document.write(html);
    win.document.close();

    // Wait for the logo image to finish loading before triggering print,
    // so it appears in the printed output rather than as a blank space.
    const img = win.document.querySelector("img");
    if (img && !img.complete) {
      img.addEventListener("load", () => {
        win.focus();
        win.print();
      });
      img.addEventListener("error", () => {
        // Print even if the image fails — receipt data is still present.
        win.focus();
        win.print();
      });
    } else {
      // Image already cached or no image — print immediately.
      win.focus();
      win.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        ref={modalRef}
        className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* ── Visible receipt content ─────────────────────────────────── */}
        <div className="px-6 pb-4 pt-6">
          {/* Top card */}
          <div className="mb-6 rounded-xl bg-[#EEECFA] px-6 py-6 text-center">
            <div className="mb-4 flex justify-center">
              <img
                src={easyCareLogoFull}
                alt="EasyCare"
                className="h-8 w-auto object-contain"
              />
            </div>

            <p className="mb-2 text-sm text-gray-700">
              {record.paymentType === "deposit" ? "Deposit" : "Payment"} for{" "}
              <strong className="font-bold uppercase text-gray-900">
                {record.payerName}
              </strong>{" "}
              to Available Balance
            </p>

            <p className="mb-1 text-3xl font-bold tracking-tight text-gray-900">
              {formatAmount(record.amount)}
            </p>

            <p className="text-sm font-semibold text-green-600">
              {record.remark}
            </p>
          </div>

          {/* Transaction Details */}
          <h3 className="mb-1 text-sm font-bold text-gray-900">
            Transaction Details
          </h3>

          <div className="divide-y divide-gray-100">
            <DetailRow label="Payee Details">
              <span className="block uppercase">{record.payeeName}</span>
              <span className="mt-0.5 block text-xs font-normal text-gray-500">
                | {record.payeePhone}
              </span>
            </DetailRow>

            <DetailRow label="Payer Details">
              <span className="block uppercase">{record.payerName}</span>
              <span className="mt-0.5 block text-xs font-normal text-gray-500">
                {record.payerUniqueId} | {record.payerPhone}
              </span>
            </DetailRow>

            <DetailRow label="Description">{record.description}</DetailRow>

            <DetailRow label="Payment Type">
              <TransactionTypeRow active={record.transactionMethod} />
            </DetailRow>

            <DetailRow label="Transaction Receipt No">
              {record.transactionReceiptNo}
            </DetailRow>

            <DetailRow label="Transaction Date | Time">
              {record.transactionDateTime}
            </DetailRow>
          </div>
        </div>

        {/* ── Footer buttons ──────────────────────────────────────────── */}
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
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#573FD1] py-3 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
          >
            <Printer size={15} />
            Print
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentHistoryReceiptModal;
