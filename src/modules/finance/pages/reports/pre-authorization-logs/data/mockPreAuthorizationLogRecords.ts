// TODO: Replace with real API data

export interface PreAuthorizationLogRecord {
  id: string;
  authNumber: string;
  patientName: string;
  patientId: string;
  insurer: string;
  requestedDate: string;
  requestedAmount: number;
  authorizedAmount: number | null;
  validFrom: string | null;
  validTo: string | null;
  status: "pending" | "approved" | "rejected" | "expired";
  requestedBy: string;
}

export const mockPreAuthorizationLogRecords: PreAuthorizationLogRecord[] = [
  {
    id: "PAUTH-001",
    authNumber: "AUTH-2026-0012",
    patientName: "Taiwo Adeleke",
    patientId: "PAT-10060",
    insurer: "Hygeia HMO",
    requestedDate: "2026-11-18",
    requestedAmount: 285000,
    authorizedAmount: 285000,
    validFrom: "2026-11-19",
    validTo: "2026-12-19",
    status: "approved",
    requestedBy: "Dr. Adeyemi",
  },
  {
    id: "PAUTH-002",
    authNumber: "AUTH-2026-0013",
    patientName: "Blessing Nwachukwu",
    patientId: "PAT-10061",
    insurer: "NHIS",
    requestedDate: "2026-11-22",
    requestedAmount: 95000,
    authorizedAmount: null,
    validFrom: null,
    validTo: null,
    status: "pending",
    requestedBy: "Dr. Okafor",
  },
  {
    id: "PAUTH-003",
    authNumber: "AUTH-2026-0010",
    patientName: "Kelechi Dike",
    patientId: "PAT-10062",
    insurer: "Leadway Health",
    requestedDate: "2026-10-05",
    requestedAmount: 180000,
    authorizedAmount: null,
    validFrom: null,
    validTo: null,
    status: "expired",
    requestedBy: "Dr. Musa",
  },
];
