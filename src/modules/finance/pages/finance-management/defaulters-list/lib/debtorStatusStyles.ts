import type { DebtorStatus } from "../data/mockDefaultersRecords";

/**
 * Returns Tailwind badge classes for each debtor payment status.
 */
export function getDebtorStatusBadgeClass(status: DebtorStatus): string {
  switch (status) {
    case "Partially Paid":
      return "bg-[#FFF4E5] text-[#FA7401] border border-[#FA7401]";
    case "Unpaid":
      return "bg-[#FFF0F0] text-[#D32F2F] border border-[#D32F2F]";
    case "Overdue":
      return "bg-[#FFE8E8] text-[#B71C1C] border border-[#B71C1C]";
    case "Pending":
      return "bg-[#F0F4FF] text-[#573FD1] border border-[#573FD1]";
    default:
      return "bg-gray-100 text-gray-600 border border-gray-300";
  }
}

/**
 * Returns Tailwind badge classes for debtor category.
 */
export function getDebtorCategoryBadgeClass(
  category: string,
): string {
  switch (category) {
    case "HMO":
      return "border border-[#FA7401] text-[#FA7401] bg-white";
    case "PRIVATE":
      return "border border-[#573FD1] text-[#573FD1] bg-white";
    case "NHIS":
      return "border border-green-600 text-green-700 bg-white";
    case "COMPANY":
      return "border border-[#573FD1] text-[#573FD1] bg-white";
    case "STAFF":
      return "border border-gray-400 text-gray-600 bg-white";
    default:
      return "border border-gray-300 text-gray-600 bg-white";
  }
}
