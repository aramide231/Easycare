// ─── Shared patient record shape used across the admin dashboard ─────────────

export type DashboardPatient = {
  id: number;
  /** Full display name e.g. "Alade Abiodun" */
  name: string;
  firstName: string;
  lastName: string;
  /** e.g. "MSH/1088 | 09060025311" */
  regNo: string;
  patientId: string;
  phoneNumber: string;
  /** e.g. "12-Feb-2025" */
  lastSeen: string;
  /** e.g. "11:15 AM" */
  time: string;
  /** "Male" | "Female" */
  gender: string;
  age: number;
  /** "PRIVATE" | "HMO" | "COMPANY" | "STAFF" */
  patientType: string;
  /** "GEN. CONSULT" | "ANTE. NATAL" | "POST NATAL" | "PROCEDURE" */
  visitType: string;
  staffName: string;
  bloodPressure: string;
  flagged: boolean;
};
