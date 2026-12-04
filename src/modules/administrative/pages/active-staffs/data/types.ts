// ─── Active staff record shape ────────────────────────────────────────────────

export type ActiveStaff = {
  id: number;
  /** Full display name e.g. "Alade Abiodun" */
  name: string;
  /** Phone number e.g. "09060025311" */
  phone: string;
  /** e.g. "12-Feb-2025" */
  loginDate: string;
  /** e.g. "11:15 AM" */
  loginTime: string;
  /** "Male" | "Female" */
  gender: string;
  /** e.g. "Clinical" | "Records" | "Radiology" | "Nursing" */
  department: string;
  /** e.g. "General Practitioner" | "Front-Desk Officer" | "Sonographer" */
  role: string;
};
