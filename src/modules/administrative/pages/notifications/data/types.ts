// ─── Notification record shape ────────────────────────────────────────────────

export type Notification = {
  id: number;
  /** Role badge: "CASHIER" | "CLINICIAN" | "SONOGRAPHER" | "NURSE" | "FRONT DESK OFFICER" */
  incoming: string;
  /** Full display name e.g. "Alade Abiodun" */
  name: string;
  /** Phone number e.g. "09060025311" */
  phone: string;
  /** Request type badge: "SIGN-UP" | "DELETE REQUEST" | "REPORT DOWN" | "PAYMENT" */
  requestType: string;
  /** e.g. "12-Feb-2025" */
  date: string;
  /** e.g. "11:15 AM" */
  time: string;
  /** OTP code e.g. "STRELA" */
  otp: string;
};
