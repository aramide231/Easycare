import type { ClaimsRowStatus, ClaimsRowAction } from "../data/mockClaimsProcessorFormData";

/**
 * Returns Tailwind classes for the STATUS action button.
 *
 * From the design:
 *   ACCEPT   → bg-[#22C55E]  text-white  (solid green)
 *   DECLINED → bg-[#EF4444]  text-white  (solid red)
 *   PARTIAL  → bg-[#F97316]  text-white  (solid orange)
 */
export function getStatusButtonClass(status: ClaimsRowStatus): string {
  switch (status) {
    case "ACCEPT":
      return "bg-[#22C55E] text-white";
    case "DECLINED":
      return "bg-[#EF4444] text-white";
    case "PARTIAL":
      return "bg-[#F97316] text-white";
    default:
      return "bg-gray-300 text-gray-700";
  }
}

/**
 * Derives the status from the selected action dropdown value.
 */
export function statusFromAction(action: ClaimsRowAction): ClaimsRowStatus {
  switch (action) {
    case "Accept":
      return "ACCEPT";
    case "Decline":
      return "DECLINED";
    case "Partial":
      return "PARTIAL";
  }
}
