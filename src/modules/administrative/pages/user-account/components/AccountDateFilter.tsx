import ReportsDateFilter from "@finance/shared/components/ReportsDateFilter";
export type { ReportsDateRange } from "@finance/shared/components/ReportsDateFilter";
import type { ReportsDateRange } from "@finance/shared/components/ReportsDateFilter";

type Props = {
  value: ReportsDateRange | null;
  onChange: (range: ReportsDateRange | null) => void;
};

/**
 * Thin wrapper around the finance ReportsDateFilter.
 * The `[&_button]:` overrides force the trigger pill to always render
 * with the active purple style regardless of whether a range is selected.
 */
export default function AccountDateFilter({ value, onChange }: Props) {
  return (
    <div className="[&>button]:border-[#573FD1] [&>button]:bg-[#EEECFA] [&>button]:text-[#573FD1] [&>button:hover]:bg-[#e5e0f8]">
      <ReportsDateFilter value={value} onChange={onChange} />
    </div>
  );
}
