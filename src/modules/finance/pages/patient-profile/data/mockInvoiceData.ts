// ─── Types ─────────────────────────────────────────────────────────────────

export interface PaymentDescriptionOption {
  label: string;
  /** Default price for this service */
  defaultPrice: number;
}

export interface SelectedPaymentItem {
  id: string;
  label: string;
  price: number;
}

// ─── Payment description options (available in the dropdown) ──────────────────

export const PAYMENT_DESCRIPTION_OPTIONS: PaymentDescriptionOption[] = [
  { label: "FEEDING", defaultPrice: 3000 },
  { label: "PROCEDURE", defaultPrice: 5000 },
  { label: "ULTRA SOUND", defaultPrice: 10000 },
  { label: "INVESTIGATION", defaultPrice: 5000 },
  { label: "CONSULTATION", defaultPrice: 3000 },
  { label: "MEDICATION", defaultPrice: 2000 },
  { label: "LABORATORY", defaultPrice: 4000 },
  { label: "ADMISSION", defaultPrice: 15000 },
  { label: "SURGERY", defaultPrice: 50000 },
  { label: "RADIOLOGY", defaultPrice: 8000 },
  { label: "PHYSIOTHERAPY", defaultPrice: 6000 },
];

// ─── Default seed items for Invoice (pre-selected in the design) ─────────────

export const DEFAULT_SELECTED_ITEMS: SelectedPaymentItem[] = [
  { id: "1", label: "FEEDING", price: 3000 },
  { id: "2", label: "PROCEDURE", price: 5000 },
  { id: "3", label: "ULTRA SOUND", price: 10000 },
];

// ─── Default seed items for Receipt (4 items as shown in the design) ─────────

export const DEFAULT_RECEIPT_ITEMS: SelectedPaymentItem[] = [
  { id: "1", label: "FEEDING", price: 3000 },
  { id: "2", label: "PROCEDURE", price: 5000 },
  { id: "3", label: "ULTRA SOUND", price: 10000 },
  { id: "4", label: "INVESTIGATION", price: 5000 },
];
