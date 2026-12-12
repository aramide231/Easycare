import type { Visit } from "@/api/visits";

export const card = "w-full space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:p-6";
export const diagnosticLink = "text-sm text-[#573FD1] underline";
export const canViewInvestigations = (grants: string[] = []) => ["patients.view", "encounters.view", "investigations.view"].every((grant) => grants.includes(grant));
export const activeVisit = (visit: Visit) => ["open", "in_progress"].includes(visit.status);
