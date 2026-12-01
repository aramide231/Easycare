import { useNavigate } from "react-router-dom";
import clientImage from "@hmo/assets/image/haywhy.jpg";
import { formatNaira } from "../../lib/formatCurrency";
import type { ExpenditureEntry, ExpenditureHistoryItem, ExpenditureMode } from "../../data/mockExpenditures";
import { AYO_BALOGUN_HISTORY } from "../../data/mockExpenditures";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  entry: ExpenditureEntry;
};

// ─── Mode badge ───────────────────────────────────────────────────────────────

function ModeBadge({ mode }: { mode: ExpenditureMode }) {
  const styles =
    mode === "CASH"
      ? "border border-green-600 bg-green-50 text-green-700"
      : "border border-[#573FD1] bg-[#F3F0FD] text-[#573FD1]";

  return (
    <span
      className={`ml-auto shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${styles}`}
    >
      {mode}
    </span>
  );
}

// ─── History item row ─────────────────────────────────────────────────────────

function HistoryRow({ item }: { item: ExpenditureHistoryItem }) {
  return (
    <div className="flex items-center justify-between gap-2 py-2">
      <div>
        <p className="text-sm font-semibold text-gray-900">
          {formatNaira(item.amount)}
        </p>
        <p className="text-[11px] text-gray-500">{item.date}</p>
      </div>
      <ModeBadge mode={item.mode} />
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

const ExpenditureProfileCard = ({ entry }: Props) => {
  const navigate = useNavigate();

  // Use seeded history for the first entry (Ayo Balogun), otherwise derive
  // a minimal history from the entry itself.
  const history: ExpenditureHistoryItem[] =
    entry.id === 1
      ? AYO_BALOGUN_HISTORY
      : [
          {
            amount: entry.amountPaid,
            date: entry.date,
            mode: entry.mode,
          },
        ];

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[15px] border border-[#D4D4D4] bg-white">
      {/* Profile header */}
      <div className="p-4">
        <div className="flex items-center gap-2.5">
          <img
            src={clientImage}
            alt={entry.recipientName}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              {entry.recipientName}
            </p>
            <p className="truncate text-xs text-gray-500">
              {entry.recipientPhone}
            </p>
          </div>
        </div>

        {/* View Full Expenses button */}
        <button
          type="button"
          onClick={() =>
            navigate("/finance/expenditure-logs", {
              state: { recipientId: entry.recipientId },
            })
          }
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#573FD1] px-3 py-2 text-xs font-medium text-[#573FD1] transition hover:bg-[#F3F0FD]"
        >
          {/* Grid icon */}
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <rect x="1" y="1" width="5" height="5" rx="1" fill="currentColor" />
            <rect x="8" y="1" width="5" height="5" rx="1" fill="currentColor" />
            <rect x="1" y="8" width="5" height="5" rx="1" fill="currentColor" />
            <rect x="8" y="8" width="5" height="5" rx="1" fill="currentColor" />
          </svg>
          View Full Expenses
        </button>
      </div>

      {/* Expenses history */}
      <div className="border-t border-[#D4D4D4] px-4 pb-3 pt-3">
        <p className="mb-1 text-xs font-semibold text-[#573FD1]">
          Expenses History :
        </p>
        <div className="divide-y divide-[#F0F0F0]">
          {history.map((item, idx) => (
            <HistoryRow key={idx} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ExpenditureProfileCard;
