import type { Visit } from "@/api/visits";
import type { Department } from "@/api/investigations";

export type DiagnosticsModule = "diagnostics" | "diagnostics-and-radiologist";
export const departmentFilter = (value: string | null): Department | "" =>
  value === "laboratory" || value === "radiology" ? value : "";
export const diagnosticsModule = (pathname: string): DiagnosticsModule | null => {
  const module = pathname.split("/")[1];
  return module === "diagnostics" || module === "diagnostics-and-radiologist" ? module : null;
};
export function diagnosticItemPath(module: DiagnosticsModule | null, orderId: number, itemId: number, resultId?: number) {
  const query = new URLSearchParams();
  if (module) query.set("order", String(orderId));
  if (resultId) query.set("result", String(resultId));
  const path = module ? `/${module}/investigation-profile/${itemId}` : `/investigations/orders/${orderId}/items/${itemId}`;
  const search = query.toString();
  return search ? path + "?" + search : path;
}

export const card = "w-full space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:p-6";
export const diagnosticLink = "text-sm text-[#573FD1] underline";
export const canViewInvestigations = (grants: string[] = []) => ["patients.view", "encounters.view", "investigations.view"].every((grant) => grants.includes(grant));
export const activeVisit = (visit: Visit) => ["open", "in_progress"].includes(visit.status);
/** The kind of test a staff department may work on; imaging staff share the radiology tests. */
export const handledDepartment = (staffDepartment: string | null | undefined): Department | null =>
  staffDepartment === "laboratory" ? "laboratory" : staffDepartment === "radiology" || staffDepartment === "medical-imaging" ? "radiology" : null;
