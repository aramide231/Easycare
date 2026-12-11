import { useState } from "react";
import { formatNaira } from "@finance/pages/dashboard/lib/formatCurrency";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PatientAccountRecord {
  id: number;
  /** ISO date string e.g. "2025-03-12" */
  date: string;
  /** e.g. "11:15 AM" */
  time: string;
  accumulatedTotalBill: number;
  amountPaid: number;
  outstandingBalance: number;
  staff: string;
}

// ─── Mock data factory ────────────────────────────────────────────────────────

export function getMockPatientAccountRecords(
  _patientId: string,
): PatientAccountRecord[] {
  return [
    {
      id: 1,
      date: "2025-03-12",
      time: "11:15 AM",
      accumulatedTotalBill: 100000,
      amountPaid: 80000,
      outstandingBalance: 20000,
      staff: "Bolaji Hassan",
    },
    {
      id: 2,
      date: "2025-04-22",
      time: "9:30 AM",
      accumulatedTotalBill: 200000,
      amountPaid: 150000,
      outstandingBalance: 50000,
      staff: "Sandra Benita",
    },
    {
      id: 3,
      date: "2025-06-05",
      time: "3:00 PM",
      accumulatedTotalBill: 300000,
      amountPaid: 300000,
      outstandingBalance: 0,
      staff: "Ademoye Batife",
    },
  ];
}

// ─── VIEW badge ───────────────────────────────────────────────────────────────

const ViewBadge = () => (
  <button
    type="button"
    className="rounded border border-green-500 px-3 py-0.5 text-xs font-semibold text-green-600 transition hover:bg-green-50"
  >
    VIEW
  </button>
);

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  patientId: string;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Step 2 — Account Review (shown when "Account Review" category is selected)
 *
 * Uses the same table format as the Account Review page but scoped to a single
 * patient — the Name column is omitted (redundant on a patient profile) and
 * the Delete action is omitted (not applicable in this context).
 */
const AccountReviewView = ({ patientId }: Props) => {
  const [records] = useState<PatientAccountRecord[]>(() =>
    getMockPatientAccountRecords(patientId),
  );

  return (
    <div>
      <p className="mb-1 text-xs font-medium text-gray-500">Step 2</p>
      <h3 className="mb-4 text-sm font-semibold text-gray-900">
        Account Review
      </h3>

      <div className="rounded-xl border border-[#D4D4D4] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            {/* ── Header ──────────────────────────────────────────────── */}
            <thead>
              <tr className="border-b border-[#D4D4D4]">
                <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  SN
                </th>
                <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Date &amp; Time
                </th>
                <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Accumulated Total Bill (₦)
                </th>
                <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Amount Paid (₦)
                </th>
                <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Invoices
                </th>
                <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Claims Processor
                </th>
                <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Outstanding Balance
                </th>
                <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Staff
                </th>
              </tr>
            </thead>

            {/* ── Body ────────────────────────────────────────────────── */}
            <tbody>
              {records.length > 0 ? (
                records.map((rec, index) => {
                  const isFirst = index === 0;

                  return (
                    <tr
                      key={rec.id}
                      className={`border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                        isFirst ? "bg-gray-50" : "bg-white"
                      }`}
                    >
                      {/* SN */}
                      <td className="px-3 py-3.5 font-medium text-gray-900">
                        {index + 1}
                      </td>

                      {/* Date & Time */}
                      <td className="px-3 py-3.5">
                        <div className="text-gray-900">
                          {new Date(rec.date).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                        <div className="mt-0.5 text-xs text-gray-500">
                          {rec.time}
                        </div>
                      </td>

                      {/* Accumulated Total Bill */}
                      <td className="px-3 py-3.5 font-medium text-gray-900">
                        {formatNaira(rec.accumulatedTotalBill)}
                      </td>

                      {/* Amount Paid */}
                      <td className="px-3 py-3.5 font-medium text-gray-900">
                        {formatNaira(rec.amountPaid)}
                      </td>

                      {/* Invoices VIEW */}
                      <td className="px-3 py-3.5">
                        <ViewBadge />
                      </td>

                      {/* Claims Processor VIEW */}
                      <td className="px-3 py-3.5">
                        <ViewBadge />
                      </td>

                      {/* Outstanding Balance */}
                      <td className="px-3 py-3.5">
                        <span
                          className={`font-medium ${
                            rec.outstandingBalance === 0
                              ? "text-green-600"
                              : "text-red-500"
                          }`}
                        >
                          {formatNaira(rec.outstandingBalance)}
                        </span>
                      </td>

                      {/* Staff */}
                      <td className="px-3 py-3.5 text-gray-800">
                        {rec.staff}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="py-16 text-center text-sm text-gray-400"
                  >
                    No account records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AccountReviewView;
