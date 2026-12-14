import type { ReactNode } from "react";
import { hospitalTime } from "@/api/visits";
import type { FinancialPage, LedgerRecord } from "@/api/financial";
import { secondary } from "@/components/visits/visitWorkspace";

export const panel = "space-y-4 rounded-xl border border-[#D4D4D4] bg-white p-5 shadow-sm sm:p-6";
export const text = (value: unknown) => (typeof value === "string" && value !== "") || typeof value === "number" ? String(value) : "—";
export function amount(value: unknown) {
  if (typeof value !== "string" || !/^-?\d+(\.\d+)?$/.test(value)) return "—";
  const [whole, fraction = "00"] = value.split(".");
  return "₦" + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + fraction;
}
export function unitPrice(value: unknown) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) return "—";
  const digits = String(value).padStart(7, "0");
  return amount(digits.slice(0, -6) + "." + digits.slice(-6));
}
export const when = (value: unknown) => typeof value === "string" ? hospitalTime(value) : "—";
export const nested = (value: unknown, key: string): unknown =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>)[key] : undefined;
export const displayStatus = (value: unknown) => text(value).replace(/_/g, " ");

export function RecordTable<T>({ rows, columns }: {
  rows: T[];
  columns: { label: string; cell: (row: T) => ReactNode }[];
}) {
  return <div className="overflow-x-auto"><table className="w-full text-left text-sm">
    <thead><tr className="border-b text-xs uppercase tracking-wide text-gray-500">
      {columns.map(({ label }) => <th key={label} scope="col" className="whitespace-nowrap px-4 py-3">{label}</th>)}
    </tr></thead>
    <tbody className="divide-y">
      {rows.map((row, index) => <tr key={index}>{columns.map(({ label, cell }) =>
        <td key={label} className="whitespace-nowrap px-4 py-3 text-gray-700">{cell(row)}</td>)}</tr>)}
      {!rows.length && <tr><td colSpan={columns.length} className="px-4 py-6 text-center text-gray-500">No saved records.</td></tr>}
    </tbody>
  </table></div>;
}

export function FinancialPager({ data, onPage }: { data: FinancialPage<unknown>; onPage: (page: number) => void }) {
  return <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3 text-sm">
    <span>Page {data.current_page} of {data.last_page} · {data.total} records</span>
    <div className="flex gap-2">
      <button type="button" className={secondary} disabled={data.current_page <= 1} onClick={() => onPage(data.current_page - 1)}>Previous</button>
      <button type="button" className={secondary} disabled={data.current_page >= data.last_page} onClick={() => onPage(data.current_page + 1)}>Next</button>
    </div>
  </nav>;
}

export function RecordValues({ row, fields }: { row: LedgerRecord; fields: { label: string; value: ReactNode }[] }) {
  return <div className="space-y-3 rounded-lg border p-4">
    <h3 className="font-semibold">Record #{row.id}</h3>
    <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">{fields.map(({ label, value }) => <div key={label}>
      <dt className="text-gray-500">{label}</dt><dd className="font-medium">{value}</dd>
    </div>)}</dl>
  </div>;
}
