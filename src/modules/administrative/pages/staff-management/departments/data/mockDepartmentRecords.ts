// ─── Types ────────────────────────────────────────────────────────────────────

export type DepartmentRecord = {
  id: string;
  department: string;
  date: string;
  time: string;
  male: number;
  female: number;
  total: number;
};

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_DEPARTMENT_RECORDS: DepartmentRecord[] = [
  {
    id: "1",
    department: "Administrative",
    date: "12-Feb-2025",
    time: "11:15 AM",
    male: 2,
    female: 3,
    total: 5,
  },
  {
    id: "2",
    department: "Finance",
    date: "12-Feb-2025",
    time: "11:15 AM",
    male: 5,
    female: 2,
    total: 7,
  },
  {
    id: "3",
    department: "HMO/Insurance",
    date: "12-Feb-2025",
    time: "11:15 AM",
    male: 6,
    female: 4,
    total: 10,
  },
  {
    id: "4",
    department: "Information Technology",
    date: "12-Feb-2025",
    time: "11:15 AM",
    male: 9,
    female: 1,
    total: 10,
  },
  {
    id: "5",
    department: "Laboratory Department",
    date: "12-Feb-2025",
    time: "11:15 AM",
    male: 2,
    female: 0,
    total: 2,
  },
  {
    id: "6",
    department: "Clinical Department",
    date: "12-Feb-2025",
    time: "11:15 AM",
    male: 5,
    female: 5,
    total: 10,
  },
  {
    id: "7",
    department: "Nursing Department",
    date: "12-Feb-2025",
    time: "11:15 AM",
    male: 20,
    female: 3,
    total: 23,
  },
  {
    id: "8",
    department: "Pharmacy Department",
    date: "12-Feb-2025",
    time: "11:15 AM",
    male: 2,
    female: 4,
    total: 6,
  },
  {
    id: "9",
    department: "Radiology Department",
    date: "12-Feb-2025",
    time: "11:15 AM",
    male: 2,
    female: 1,
    total: 3,
  },
];
