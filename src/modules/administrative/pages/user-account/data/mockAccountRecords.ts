// ─── Types ────────────────────────────────────────────────────────────────────

export type AccountRecord = {
  id: string;
  date: string;      // e.g. "24-Feb-2025"
  time: string;      // e.g. "08:52 AM"
  surname: string;   // bold — displayed on first line of NAME cell
  firstName: string; // gray — displayed on second line of NAME cell
  email: string;
  gender: "Male" | "Female" | "";
  department: string; // bold — first line of DEPT / ROLE cell
  role: string;       // gray — second line of DEPT / ROLE cell
  state: string;      // bold — first line of STATE / COUNTRY cell
  country: string;    // gray — second line
  phone: string;
  username: string;
};

// ─── Mock Data ────────────────────────────────────────────────────────────────
// Row data matches the design images exactly (order, names, emails, values).

export const MOCK_ACCOUNT_RECORDS: AccountRecord[] = [
  {
    id: "1",
    date: "24-Feb-2025",
    time: "08:52 AM",
    surname: "Doe",
    firstName: "John Chris",
    email: "john.doe@mail.com",
    gender: "Male",
    department: "Finance",
    role: "Accountant",
    state: "Kano",
    country: "Nigeria",
    phone: "08012345678",
    username: "j.doe",
  },
  {
    id: "2",
    date: "24-Feb-2025",
    time: "08:10 AM",
    surname: "Alade",
    firstName: "Abiodun",
    email: "a.alade@mail.com",
    gender: "Male",
    department: "Clinical",
    role: "Dental",
    state: "Lagos",
    country: "Nigeria",
    phone: "09060253110",
    username: "a.alade",
  },
  {
    id: "3",
    date: "23-Feb-2025",
    time: "04:35 PM",
    surname: "Oriyomi",
    firstName: "Bola",
    email: "b.oriyomi@mail.com",
    gender: "Female",
    department: "Finance",
    role: "Cashier",
    state: "Lagos",
    country: "Nigeria",
    phone: "07078253220",
    username: "b.oriyomi",
  },
  {
    id: "4",
    date: "22-Feb-2025",
    time: "11:20 AM",
    surname: "Bankole",
    firstName: "Kemi",
    email: "k.bankole@mail.com",
    gender: "Female",
    department: "Diagnostics",
    role: "Phlebotomist",
    state: "Ogun",
    country: "Nigeria",
    phone: "08160655311",
    username: "k.bankole",
  },
  {
    id: "5",
    date: "21-Feb-2025",
    time: "09:05 AM",
    surname: "Ayuba",
    firstName: "Yemisi",
    email: "y.ayuba@mail.com",
    gender: "Female",
    department: "Radiology",
    role: "Radiologist",
    state: "Kogi",
    country: "Nigeria",
    phone: "07060655345",
    username: "y.ayuba",
  },
  {
    id: "6",
    date: "20-Feb-2025",
    time: "02:48 PM",
    surname: "Eze",
    firstName: "Chinwa",
    email: "c.eze@mail.com",
    gender: "Female",
    department: "Nursing",
    role: "Matron",
    state: "Enugu",
    country: "Nigeria",
    phone: "07034567890",
    username: "c.eze",
  },
  {
    id: "7",
    date: "19-Feb-2025",
    time: "10:15 AM",
    surname: "Abimbola",
    firstName: "Adeola",
    email: "a.abimbola@mail.com",
    gender: "Male",
    department: "HMO",
    role: "HMO Officer",
    state: "Oyo",
    country: "Nigeria",
    phone: "08023456789",
    username: "a.abimbola",
  },
  {
    id: "8",
    date: "18-Feb-2025",
    time: "03:30 PM",
    surname: "Adebayo",
    firstName: "Abiola A.",
    email: "a.adebayo@mail.com",
    gender: "Male",
    department: "Pharmacy",
    role: "Pharm Keeper",
    state: "Edo",
    country: "Nigeria",
    phone: "09045678901",
    username: "a.adebayo",
  },
  {
    id: "9",
    date: "17-Feb-2025",
    time: "08:58 AM",
    surname: "Musa",
    firstName: "Ibrahim",
    email: "i.musa@mail.com",
    gender: "Male",
    department: "Front Desk",
    role: "Receptionist",
    state: "Kano",
    country: "Nigeria",
    phone: "08134567812",
    username: "i.musa",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** All unique department names from the records, for filtering. */
export const ACCOUNT_DEPARTMENTS = [
  "All Departments",
  "Front Desk",
  "Clinical",
  "Nursing",
  "Diagnostics",
  "Radiology",
  "HMO",
  "Pharmacy",
  "Finance",
  "Administrative",
  "Information Tech.",
];
