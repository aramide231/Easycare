import type { ClaimsPatientType } from "../data/mockClaimsProcessorRecords";

/**
 * Returns the exact Tailwind badge classes for each patient type,
 * matching the design: outlined badges with white background.
 */
export function getClaimsPatientTypeBadgeClass(type: ClaimsPatientType): string {
  switch (type) {
    case "PRIVATE":
      return "border border-[#573FD1] text-[#573FD1] bg-white";
    case "STAFF":
      return "border border-gray-400 text-gray-600 bg-white";
    case "HMO":
      return "border border-[#FA7401] text-[#FA7401] bg-white";
    case "COMPANY":
      return "border border-[#573FD1] text-[#573FD1] bg-white";
    case "NHIS":
      return "border border-green-600 text-green-700 bg-white";
    default:
      return "border border-gray-300 text-gray-600 bg-white";
  }
}
