import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import easyCareLogoFull from "@hmo/assets/icon/Frame 121.svg";
import {
  formatBillAmount,
  type HmoAdmissionBillLogRecord,
} from "../data/mockHmoAdmissionBillLogRecords";

type Props = {
  record: HmoAdmissionBillLogRecord;
  onClose: () => void;
};

function formatNaira(amount: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function receiptNumber(record: HmoAdmissionBillLogRecord): string {
  return `RCPT-${record.patientId.replace("P-", "")}-${String(record.id).padStart(3, "0")}`;
}

function buildPrintDocument(rec: HmoAdmissionBillLogRecord, logoUrl: string): string {
  const row = (label: string, value: string) => `
    <div style="display:flex;justify-content:space-between;padding:3px 0;font-size:12px;">
      <span style="color:#6b7280;">${label}</span>
      <span style="font-weight:600;color:#111827;text-align:right;">${value}</span>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"/>
<title>Receipt ${receiptNumber(rec)}</title>
<style>
@media print{@page{size:80mm auto;margin:4mm;}body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#111827;max-width:302px;margin:0 auto;padding:16px 12px;background:#fff;}
.header{text-align:center;margin-bottom:10px;}.header img{height:28px;width:auto;}
.doc-title{font-size:14px;font-weight:700;letter-spacing:2px;border-top:1px dashed #9ca3af;border-bottom:1px dashed #9ca3af;padding:6px 0;margin:10px 0;text-align:center;}
.paid{text-align:center;font-size:16px;font-weight:700;color:#16a34a;border:1px dashed #16a34a;border-radius:8px;padding:6px 0;margin:8px 0;}
.totals{border-top:1px solid #111827;margin-top:8px;padding-top:8px;}
.footer{margin-top:14px;text-align:center;font-size:11px;color:#6b7280;}
</style></head>
<body>
<div class="header"><img src="${logoUrl}" alt="EasyCare"/></div>
<div class="doc-title">RECEIPT</div>
${row("Receipt No", receiptNumber(rec))}
${row("Admission Date | Time", `${rec.admissionDate} | ${rec.time}`)}
${row("Patient", rec.name.toUpperCase())}
${row("Patient ID | Phone", `${rec.patientId} | ${rec.phoneNumber}`)}
${row("Discharged By", rec.dischargedBy)}
<div class="paid">PAID: ${formatNaira(rec.amountPaid)}</div>
<div class="totals">
${row("Total Bill", formatNaira(rec.totalBill))}
${row("Amount Paid", formatNaira(rec.amountPaid))}
${row("Outstanding", formatNaira(rec.outstanding))}
<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:14px;font-weight:700;"><span>BALANCE DUE</span><span>${formatNaira(rec.outstanding)}</span></div>
</div>
<div class="footer">Thank you for choosing EasyCare.<br/>System-generated receipt.</div>
</body></html>`;
}

const DetailRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start justify-between gap-6 border-b border-dashed border-gray-200 py-2.5 last:border-b-0">
    <span className="shrink-0 text-xs text-gray-500">{label}</span>
    <div className="text-right text-xs font-medium text-gray-900">{children}</div>
  </div>
);

const AdmissionBillReceiptModal = ({ record, onClose }: Props) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fn = (e: PointerEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", fn);
    return () => document.removeEventListener("pointerdown", fn);
  }, [onClose]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [onClose]);

  const handlePrint = () => {
    const logoUrl = new URL(easyCareLogoFull, window.location.origin).href;
    const html = buildPrintDocument(record, logoUrl);
    const win = window.open("", "_blank", "width=380,height=700");
    if (!win) return;
    win.document.open(); win.document.write(html); win.document.close();
    const img = win.document.querySelector("img");
    const print = () => { win.focus(); win.print(); };
    if (img && !img.complete) {
      img.addEventListener("load", print); img.addEventListener("error", print);
    } else { print(); }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div ref={modalRef} className="relative max-h-[90vh] w-full max-w-[380px] overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <button type="button" onClick={onClose}
          className="absolute top-3 right-3 z-10 rounded-full bg-white p-1.5 text-gray-500 shadow-sm transition hover:bg-[#EEECFA] hover:text-[#573FD1]"
          aria-label="Close receipt"
        >
          <X size={16} />
        </button>

        <div className="mx-auto max-w-[302px] px-4 pb-5 pt-6">
          <div className="mb-4 rounded-xl bg-[#EEECFA] px-4 py-4 text-center">
            <div className="mb-2 flex justify-center">
              <img src={easyCareLogoFull} alt="EasyCare" className="h-7 w-auto object-contain" />
            </div>
            <p className="text-xs text-gray-700">
              Receipt for <strong className="font-bold uppercase text-gray-900">{record.name}</strong>
            </p>
            <p className="mt-1 text-xl font-bold tracking-tight text-gray-900">{formatNaira(record.amountPaid)}</p>
            <p className="text-xs font-semibold text-green-600">Amount paid</p>
          </div>

          <div className="border-y border-dashed border-gray-300 py-2 text-center text-sm font-bold tracking-[0.25em] text-gray-900">RECEIPT</div>

          <div className="mt-2">
            <DetailRow label="Receipt No">{receiptNumber(record)}</DetailRow>
            <DetailRow label="Admission Date | Time">{record.admissionDate} | {record.time}</DetailRow>
            <DetailRow label="Patient"><span className="block uppercase">{record.name}</span></DetailRow>
            <DetailRow label="Patient ID | Phone">{record.patientId} | {record.phoneNumber}</DetailRow>
            <DetailRow label="Discharged By">{record.dischargedBy}</DetailRow>
          </div>

          <div className="my-3 rounded-lg border border-dashed border-green-600 py-1.5 text-center text-base font-bold text-green-600">
            PAID: {formatBillAmount(record.amountPaid)}
          </div>

          <div className="space-y-1 border-t border-solid border-gray-800 pt-3">
            <div className="flex justify-between text-xs"><span className="text-gray-500">Total Bill</span><span className="font-medium">{formatBillAmount(record.totalBill)}</span></div>
            <div className="flex justify-between text-xs"><span className="text-gray-500">Amount Paid</span><span className="font-medium">{formatBillAmount(record.amountPaid)}</span></div>
            <div className="flex justify-between text-xs"><span className="text-gray-500">Outstanding</span><span className="font-medium">{formatBillAmount(record.outstanding)}</span></div>
            <div className="flex justify-between border-t border-dashed border-gray-300 pt-2 text-sm font-bold text-gray-900">
              <span>BALANCE DUE</span><span>{formatBillAmount(record.outstanding)}</span>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] leading-relaxed text-gray-500">
            Thank you for choosing EasyCare.<br/>This is a system-generated receipt.
          </p>
        </div>

        <div className="flex gap-3 border-t border-gray-100 px-6 pb-6 pt-4">
          <button type="button" onClick={onClose}
            className="flex-1 rounded-lg border border-[#573FD1] bg-white py-3 text-sm font-semibold text-[#573FD1] transition hover:bg-[#EEECFA]"
          >Update</button>
          <button type="button" onClick={handlePrint}
            className="flex-1 rounded-lg bg-[#573FD1] py-3 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
          >Print</button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default AdmissionBillReceiptModal;
