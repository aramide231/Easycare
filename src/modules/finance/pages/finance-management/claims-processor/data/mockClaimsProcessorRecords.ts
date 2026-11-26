// TODO: Replace with real API data

export interface ClaimsProcessorRecord {
  id: string;
  claimNumber: string;
  patientName: string;
  patientId: string;
  insurer: string;
  submittedDate: string;
  claimedAmount: number;
  approvedAmount: number | null;
  status: "pending" | "approved" | "rejected" | "queried";
}

export const mockClaimsProcessorRecords: ClaimsProcessorRecord[] = [
  {
    id: "CLM-001",
    claimNumber: "CLM-2026-0045",
    patientName: "Taiwo Adeleke",
    patientId: "PAT-10060",
    insurer: "Hygeia HMO",
    submittedDate: "2026-11-18",
    claimedAmount: 95000,
    approvedAmount: 95000,
    status: "approved",
  },
  {
    id: "CLM-002",
    claimNumber: "CLM-2026-0046",
    patientName: "Blessing Nwachukwu",
    patientId: "PAT-10061",
    insurer: "NHIS",
    submittedDate: "2026-11-20",
    claimedAmount: 42000,
    approvedAmount: null,
    status: "pending",
  },
  {
    id: "CLM-003",
    claimNumber: "CLM-2026-0047",
    patientName: "Kelechi Dike",
    patientId: "PAT-10062",
    insurer: "Leadway Health",
    submittedDate: "2026-11-15",
    claimedAmount: 180000,
    approvedAmount: null,
    status: "queried",
  },
];
