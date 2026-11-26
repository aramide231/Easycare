// TODO: Replace with real API data

export interface WardBed {
  wardId: string;
  wardName: string;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  dailyRate: number;
  wardType: "general" | "private" | "icu" | "maternity";
}

export const mockWardBeds: WardBed[] = [
  {
    wardId: "W-01",
    wardName: "General Ward A",
    totalBeds: 20,
    occupiedBeds: 14,
    availableBeds: 6,
    dailyRate: 8000,
    wardType: "general",
  },
  {
    wardId: "W-02",
    wardName: "Private Ward",
    totalBeds: 10,
    occupiedBeds: 7,
    availableBeds: 3,
    dailyRate: 25000,
    wardType: "private",
  },
  {
    wardId: "W-03",
    wardName: "ICU",
    totalBeds: 6,
    occupiedBeds: 5,
    availableBeds: 1,
    dailyRate: 80000,
    wardType: "icu",
  },
  {
    wardId: "W-04",
    wardName: "Maternity Ward",
    totalBeds: 12,
    occupiedBeds: 8,
    availableBeds: 4,
    dailyRate: 15000,
    wardType: "maternity",
  },
];
