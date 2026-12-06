// ─── Types ────────────────────────────────────────────────────────────────────

export type RolePermissionRecord = {
  id: string;
  staffName: string;
  department: string;
  role: string;
  tel: string;
  email: string;
};

export type AccountDeletionRecord = {
  id: string;
  name: string;
  phoneNumber: string;
  department: string;
  role: string;
  reqDate: string;
  deleteRequest: string;
};

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_ROLE_PERMISSION_RECORDS: RolePermissionRecord[] = [
  {
    id: "1",
    staffName: "Alade Abiodun",
    department: "Clinical",
    role: "Dental",
    tel: "0906025311",
    email: "example@gmail.com",
  },
  {
    id: "2",
    staffName: "Bola Oriyomi",
    department: "Finance",
    role: "Cashier",
    tel: "0707825322",
    email: "example@gmail.com",
  },
  {
    id: "3",
    staffName: "Kemi Bankole",
    department: "Diagnostics",
    role: "Phlebotomist",
    tel: "08160655311",
    email: "example@gmail.com",
  },
  {
    id: "4",
    staffName: "Yemisi Ayuba",
    department: "Radiology",
    role: "Radiologist",
    tel: "07060655345",
    email: "example@gmail.com",
  },
  {
    id: "5",
    staffName: "Chinwe Eze",
    department: "Nursing",
    role: "Matron",
    tel: "07034567890",
    email: "example@gmail.com",
  },
  {
    id: "6",
    staffName: "Adeola Abimbola",
    department: "HMO",
    role: "HMO Officer",
    tel: "08023456789",
    email: "example@gmail.com",
  },
  {
    id: "7",
    staffName: "Abiola Adebayo A.",
    department: "Administrative",
    role: "HRM",
    tel: "09045678901",
    email: "example@gmail.com",
  },
  {
    id: "8",
    staffName: "Abiola Adebayo A.",
    department: "Information Tech.",
    role: "IT",
    tel: "09045678901",
    email: "example@gmail.com",
  },
  {
    id: "9",
    staffName: "Abiola Adebayo A.",
    department: "Pharmacy",
    role: "Pharm Keeper",
    tel: "09045678901",
    email: "example@gmail.com",
  },
];

export const MOCK_ACCOUNT_DELETION_RECORDS: AccountDeletionRecord[] = [
  {
    id: "1",
    name: "Alade Abiodun",
    phoneNumber: "0906025311",
    department: "Clinical",
    role: "Dental",
    reqDate: "12-Feb-2025",
    deleteRequest: "12-Feb-2025",
  },
  {
    id: "2",
    name: "Bola Oriyomi",
    phoneNumber: "0707825322",
    department: "Finance",
    role: "Cashier",
    reqDate: "12-Feb-2025",
    deleteRequest: "12-Feb-2025",
  },
  {
    id: "3",
    name: "Kemi Bankole",
    phoneNumber: "08160655311",
    department: "Diagnostics",
    role: "Phlebotomist",
    reqDate: "12-Feb-2025",
    deleteRequest: "12-Feb-2025",
  },
  {
    id: "4",
    name: "Yemisi Ayuba",
    phoneNumber: "07060655345",
    department: "Radiology",
    role: "Radiologist",
    reqDate: "12-Feb-2025",
    deleteRequest: "12-Feb-2025",
  },
  {
    id: "5",
    name: "Chinwe Eze",
    phoneNumber: "07034567890",
    department: "Nursing",
    role: "Matron",
    reqDate: "12-Feb-2025",
    deleteRequest: "12-Feb-2025",
  },
  {
    id: "6",
    name: "Adeola Abimbola",
    phoneNumber: "08023456789",
    department: "HMO",
    role: "HMO Officer",
    reqDate: "12-Feb-2025",
    deleteRequest: "12-Feb-2025",
  },
  {
    id: "7",
    name: "Abiola Adebayo A.",
    phoneNumber: "09045678901",
    department: "Administrative",
    role: "HRM",
    reqDate: "12-Feb-2025",
    deleteRequest: "12-Feb-2025",
  },
  {
    id: "8",
    name: "Abiola Adebayo A.",
    phoneNumber: "09045678901",
    department: "Information Tech.",
    role: "IT",
    reqDate: "12-Feb-2025",
    deleteRequest: "12-Feb-2025",
  },
  {
    id: "9",
    name: "Abiola Adebayo A.",
    phoneNumber: "09045678901",
    department: "Pharmacy",
    role: "Pharm Keeper",
    reqDate: "12-Feb-2025",
    deleteRequest: "12-Feb-2025",
  },
];
