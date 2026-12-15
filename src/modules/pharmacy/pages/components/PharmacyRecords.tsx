import type { ReactNode } from "react";
import { CommandState } from "@/components/visits/visitWorkspace";

export const field = "w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm focus:border-[#573FD1] focus:outline-none";
export const actionButton = "rounded-lg bg-[#573FD1] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50";
export function PharmacyCard({ title, children }: { title: string; children: ReactNode }) {
  return <section className="w-full space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm md:p-8">
    <h2 className="text-base font-bold uppercase tracking-wide text-gray-900">{title}</h2>{children}
  </section>;
}
export function PharmacyTable({ columns, children }: { columns: string[]; children: ReactNode }) {
  return <div className="overflow-x-auto"><table className="min-w-full text-left text-sm">
    <thead className="border-b border-[#D4D4D4] text-xs uppercase text-gray-500"><tr>
      {columns.map((label) => <th key={label} className="whitespace-nowrap px-3 py-2 font-medium">{label}</th>)}
    </tr></thead><tbody>{children ?? <tr><td colSpan={columns.length} className="px-3 py-4">No saved records.</td></tr>}</tbody>
  </table></div>;
}
export const tableCell = "whitespace-nowrap border-b border-[#D4D4D4] px-3 py-3";
export function PharmacyLoad({ loading, error, reload }: { loading: boolean; error: string; reload: () => void }) {
  if (loading) return <p role="status">Loading records…</p>;
  if (!error) return null;
  return <p role="alert">{error} <button type="button" className="text-[#573FD1] underline" onClick={reload}>Try again</button></p>;
}
export { CommandState };
