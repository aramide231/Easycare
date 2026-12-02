import type { AdmissionBillData } from "../../../data/mockAdmissionBillData";
import { MOCK_ADMISSION_BILL } from "../../../data/mockAdmissionBillData";
import AdmissionBillSection from "./AdmissionBillSection";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  data?: AdmissionBillData;
};

// ─── Formatter ────────────────────────────────────────────────────────────────

function formatN(n: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n)}.00`;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Step 2 — Admission Details (shown when "Admission Bill" category is selected)
 *
 * Layout from design:
 *   - "Pending Payment" banner: orange bg, label left + total right
 *   - Per-section collapsible tables (AdmissionBillSection)
 *   - Summary box:
 *       Total Admission Bill    N xxx
 *       Deposit                 N 0.00
 *       Discount                -N x,xxx.00
 *       Amount To Pay row  ←  orange bg fill, bold orange text both sides
 */
const AdmissionBillView = ({ data = MOCK_ADMISSION_BILL }: Props) => {
  const { sections, summary } = data;

  const amountToPay =
    summary.totalAdmissionBill + summary.deposit - summary.discount;

  return (
    <div>
      <p className="mb-1 text-xs font-medium text-gray-500">Step 2</p>
      <h3 className="mb-4 text-sm font-semibold text-gray-900">
        Admission Details
      </h3>

      <div className="rounded-xl border border-[#D4D4D4] bg-white">
        {/* ── Pending Payment banner ─────────────────────────────────── */}
        <div className="mx-4 my-2 flex items-center justify-between rounded-xl bg-orange-50 px-4 py-3 italic">
          <span className="text-sm font-semibold text-[#FA7401]">
            Pending Payment
          </span>
          <span className="text-sm font-bold text-[#FA7401]">
            {formatN(amountToPay)}
          </span>
        </div>

        {/* ── Service sections ───────────────────────────────────────── */}
        <div className="px-4 pb-2 pt-2">
          {sections.map((sec) => (
            <div className="mb-6">
              <AdmissionBillSection
                key={sec.label}
                label={sec.label}
                lines={sec.lines}
              />
            </div>
          ))}
        </div>

        {/* ── Summary box ────────────────────────────────────────────── */}
        <div className="bg-gray-100 mx-4 mb-4 overflow-hidden rounded-md py-2 px-3">
          {/* Total Admission Bill */}
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-semibold text-gray-700">
              Total Admission Bill
            </span>
            <span className="text-sm font-semibold text-gray-900">
              {formatN(summary.totalAdmissionBill)}
            </span>
          </div>

          {/* Deposit */}
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-semibold text-gray-700">Deposit</span>
            <span className="text-sm font-semibold text-gray-900">
              {formatN(summary.deposit)}
            </span>
          </div>

          {/* Discount */}
          <div className="flex items-center justify-between border-[#D4D4D4] py-2">
            <span className="text-sm font-semibold text-gray-700">
              Discount
            </span>
            <span className="text-sm font-semibold text-gray-900">
              -{formatN(summary.discount)}
            </span>
          </div>

          {/* Amount To Pay — orange filled row */}
          <div className="mx-4 rounded-lg flex items-center justify-between bg-orange-50 px-4 py-3 italic">
            <span className="text-sm font-bold text-[#FA7401]">
              Amount To Pay
            </span>
            <span className="text-sm font-bold text-[#FA7401]">
              {formatN(amountToPay)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdmissionBillView;
