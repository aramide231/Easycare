import {
  ClipboardList,
  BedDouble,
  Wrench,
  FileText,
  Receipt,
  History,
  FileCheck,
} from "lucide-react";
import type { FinancialCategory } from "../../data/patientProfileTypes";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  selected: FinancialCategory;
  onSelect: (category: FinancialCategory) => void;
};

// ─── Category card config ─────────────────────────────────────────────────────

const CATEGORIES: {
  key: FinancialCategory;
  label: string;
  Icon: React.ElementType;
}[] = [
  { key: "account-review",   label: "Account Review",   Icon: ClipboardList },
  { key: "admission-bill",   label: "Admission Bill",   Icon: BedDouble     },
  { key: "service-fee",      label: "Service Fee",      Icon: Wrench        },
  { key: "claims-processor", label: "Claims Processor", Icon: FileText      },
  { key: "receipt",          label: "Receipt",          Icon: Receipt       },
  { key: "payment-history",  label: "Payment History",  Icon: History       },
  { key: "invoice",          label: "Invoice",          Icon: FileCheck     },
];

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Step 1 — Select Category
 *
 * Design spec:
 *   Selected card: bg-[#573FD1], white icon + text
 *   Unselected card: white bg, border border-[#D4D4D4], gray icon + text,
 *                    hover border-[#573FD1]
 *   Grid: 4 columns row 1 (Account Review, Admission Bill, Service Fee,
 *         Claims Processor), 3 columns row 2 (Receipt, Payment History,
 *         Invoice)
 */
const CategorySelector = ({ selected, onSelect }: Props) => {
  return (
    <div className="mb-6">
      <p className="mb-1 text-xs font-medium text-gray-500">Step 1</p>
      <h3 className="mb-4 text-sm font-semibold text-gray-900">
        Select Category
      </h3>

      <div className="grid grid-cols-4 gap-3">
        {CATEGORIES.map(({ key, label, Icon }) => {
          const isSelected = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              className={`flex flex-col items-center gap-2 rounded-xl border px-4 py-4 text-xs font-medium transition ${
                isSelected
                  ? "border-[#573FD1] bg-[#573FD1] text-white shadow-sm"
                  : "border-[#D4D4D4] bg-white text-gray-600 hover:border-[#573FD1] hover:text-[#573FD1]"
              }`}
            >
              <Icon
                size={22}
                className={isSelected ? "text-white" : "text-gray-500"}
              />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategorySelector;
