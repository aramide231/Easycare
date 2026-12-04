// ─── Types ────────────────────────────────────────────────────────────────────

export type StaffRecord = {
  id: string;
  dp: string; // Display Picture URL
  name: string;
  department: string;
  role: string;
  tel: string;
  email: string;
};

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_STAFF_RECORDS: StaffRecord[] = [
  {
    id: "1",
    dp: "/avatars/avatar1.jpg",
    name: "Alade Abiodun",
    department: "Clinical",
    role: "Dental",
    tel: "0906025311",
    email: "example@gmail.com",
  },
  {
    id: "2",
    dp: "/avatars/avatar2.jpg",
    name: "Bola Oriyomi",
    department: "Finance",
    role: "Cashier",
    tel: "0707825322",
    email: "example@gmail.com",
  },
  {
    id: "3",
    dp: "/avatars/avatar3.jpg",
    name: "Kemi Bankole",
    department: "Diagnostics",
    role: "Phlebotomist",
    tel: "08160655311",
    email: "example@gmail.com",
  },
  {
    id: "4",
    dp: "/avatars/avatar4.jpg",
    name: "Yemisi Ayuba",
    department: "Radiology",
    role: "Radiologist",
    tel: "07060655345",
    email: "example@gmail.com",
  },
  {
    id: "5",
    dp: "/avatars/avatar5.jpg",
    name: "Chinwe Eze",
    department: "Nursing",
    role: "Matron",
    tel: "07034567890",
    email: "example@gmail.com",
  },
  {
    id: "6",
    dp: "/avatars/avatar6.jpg",
    name: "Adeola Abimbola",
    department: "HMO",
    role: "HMO Officer",
    tel: "08023456789",
    email: "example@gmail.com",
  },
  {
    id: "7",
    dp: "/avatars/avatar7.jpg",
    name: "Abiola Adebayo A.",
    department: "Administrative",
    role: "HRM",
    tel: "09045678901",
    email: "example@gmail.com",
  },
  {
    id: "8",
    dp: "/avatars/avatar8.jpg",
    name: "Abiola Adebayo A.",
    department: "Information Tech.",
    role: "IT",
    tel: "09045678901",
    email: "example@gmail.com",
  },
  {
    id: "9",
    dp: "/avatars/avatar9.jpg",
    name: "Abiola Adebayo A.",
    department: "Pharmacy",
    role: "Pharm Keeper",
    tel: "09045678901",
    email: "example@gmail.com",
  },
];
