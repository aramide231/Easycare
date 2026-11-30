import { createContext } from "react";
export const NursingContext = createContext(false);
export const NursingPatientStatusContext = createContext<string | null>(null);

export function withNursingStatus<T extends Record<string, unknown>>(
  data: T,
  status: string | null,
): T {
  if (!status) return data;
  const patientTypeStr = typeof data.patientType === "string" ? data.patientType : "";
  const booking =
    patientTypeStr &&
    /^(un)?booked$/i.test(patientTypeStr);
  return {
    ...data,
    ...(booking ? { bookingStatus: patientTypeStr } : {}),
    ...(!booking && patientTypeStr && !/^(in|out)-patient$/i.test(patientTypeStr)
      ? { patientCategory: patientTypeStr } : {}),
    patientType: status,
  };
}
