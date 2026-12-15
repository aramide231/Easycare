import { useState, useMemo, useEffect, useRef } from "react";
import { X, ChevronDown, Printer } from "lucide-react";
import {
  PAYMENT_DESCRIPTION_OPTIONS,
  DEFAULT_RECEIPT_ITEMS,
  type SelectedPaymentItem,
} from "../../../data/mockInvoiceData";
import { MOCK_PATIENT_PROFILE } from "../../../data/patientProfileTypes";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatN(n: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)}`;
}

/** Live clock — "Mon 01 June, 2026 | 08:40 AM" */
function buildDateTime(): string {
  const now = new Date();
  const dayName = now.toLocaleDateString("en-GB", { weekday: "short" });
  const day = String(now.getDate()).padStart(2, "0");
  const month = now.toLocaleDateString("en-GB", { month: "long" });
  const year = now.getFullYear();
  const timeStr = now
    .toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .toUpperCase();
  return `${dayName} ${day} ${month}, ${year} | ${timeStr}`;
}

/**
 * Generate a sequential reference number.
 * Format: PREFIX-YYYYMMDD-NN  e.g. INV-20260512-01 / RCT-20260512-01
 * The sequence counter is stored in sessionStorage so it persists across
 * re-renders but resets on a new browser session.
 */
function generateRef(prefix: "INV" | "RCT"): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const storageKey = `${prefix}_SEQ_${datePart}`;
  const current = Number(sessionStorage.getItem(storageKey) ?? "0") + 1;
  sessionStorage.setItem(storageKey, String(current));
  return `${prefix}-${datePart}-${String(current).padStart(2, "0")}`;
}

// ─── Shared input styles ──────────────────────────────────────────────────────

const INPUT_CLS =
  "w-full rounded-lg border border-[#D4D4D4] bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]";

const READ_ONLY_CLS =
  "w-full rounded-lg border border-[#D4D4D4] bg-gray-50 px-3 py-2.5 text-sm text-gray-700 cursor-default select-none";

// ─── Payment method options ───────────────────────────────────────────────────

const PAYMENT_METHODS = ["Bank Transfer", "Cash", "Cheque", "POS"] as const;
type PaymentMethod = (typeof PAYMENT_METHODS)[number] | "";

// ─── Form row ─────────────────────────────────────────────────────────────────

const FormRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start gap-6">
    <span className="w-44 shrink-0 pt-2.5 text-sm font-medium text-gray-700">
      {label}
    </span>
    <div className="min-w-0 flex-1">{children}</div>
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────

type Props = {
  patientName?: string;
  patientId?: string;
};

const ReceiptForm = ({
  patientName = MOCK_PATIENT_PROFILE.displayName,
  patientId = MOCK_PATIENT_PROFILE.patientId,
}: Props) => {
  // ── Pre-filled patient fields (locked) ─────────────────────────────────────
  const nameParts = patientName.trim().split(/\s+/);
  const surname = nameParts[0] ?? "";
  const otherNames = nameParts.slice(1).join(" ");

  // ── Static locked fields ────────────────────────────────────────────────────
  const [surnameVal] = useState(surname);
  const [otherNamesVal] = useState(otherNames);
  const [mobile] = useState("+234  0123 456 789");
  const [codeId] = useState("LDW");

  // ── Live clock ──────────────────────────────────────────────────────────────
  const [dateTime, setDateTime] = useState(buildDateTime);
  useEffect(() => {
    const timer = setInterval(() => setDateTime(buildDateTime()), 1000);
    return () => clearInterval(timer);
  }, []);

  // ── Generated references (created once on mount) ────────────────────────────
  const invoiceNo = useRef(generateRef("INV")).current;
  const receiptNo = useRef(generateRef("RCT")).current;

  // ── Editable state ──────────────────────────────────────────────────────────
  const [amountPaid, setAmountPaid] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("");
  const [cashierName, setCashierName] = useState("");
  const [resubmitName, setResubmitName] = useState("");

  // ── Payment description state ───────────────────────────────────────────────
  const [savedItems, setSavedItems] = useState<SelectedPaymentItem[]>(
    DEFAULT_RECEIPT_ITEMS,
  );
  // The pending "new entry" row (dropdown + price)
  const [pendingLabel, setPendingLabel] = useState("");
  const [pendingPrice, setPendingPrice] = useState("");
  // Track editable prices for already-saved items
  const [itemPrices, setItemPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      DEFAULT_RECEIPT_ITEMS.map((i) => [i.id, String(i.price)]),
    ),
  );

  const [nextId, setNextId] = useState(DEFAULT_RECEIPT_ITEMS.length + 1);

  // Save is enabled only when both description and price are filled
  const canSave =
    pendingLabel.trim() !== "" &&
    pendingPrice.trim() !== "" &&
    Number(pendingPrice) > 0;

  // ── Derived values ──────────────────────────────────────────────────────────
  const totalAmount = useMemo(
    () =>
      savedItems.reduce((sum, item) => {
        const p = Number(itemPrices[item.id] ?? item.price);
        return sum + (Number.isFinite(p) ? p : 0);
      }, 0),
    [savedItems, itemPrices],
  );

  const outstandingBalance = Math.max(0, totalAmount - amountPaid);
  const creditBalance = Math.max(0, amountPaid - totalAmount);

  // ── Cashier display ─────────────────────────────────────────────────────────
  const cashierDisplay = useMemo(() => {
    if (!cashierName.trim()) return "";
    if (resubmitName.trim())
      return `${cashierName.trim()} (${resubmitName.trim()})`;
    return cashierName.trim();
  }, [cashierName, resubmitName]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleSave = () => {
    if (!canSave) return;
    const id = String(nextId);
    const price = Number(pendingPrice);
    setSavedItems((prev) => [...prev, { id, label: pendingLabel, price }]);
    setItemPrices((prev) => ({ ...prev, [id]: String(price) }));
    setNextId((n) => n + 1);
    setPendingLabel("");
    setPendingPrice("");
  };

  const handleRemoveItem = (id: string) => {
    setSavedItems((prev) => prev.filter((i) => i.id !== id));
    setItemPrices((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleItemPriceChange = (id: string, val: string) => {
    setItemPrices((prev) => ({ ...prev, [id]: val }));
  };

  return (
    <div>
      <p className="mb-1 text-xs font-medium text-gray-500">Step 2</p>
      <h3 className="mb-5 text-sm font-semibold text-gray-900">Receipt</h3>

      <div className="space-y-4 rounded-md border border-gray-200 p-4">
        {/* ── UNIQUE ID — locked ───────────────────────────────────────── */}
        <FormRow label="UNIQUE ID">
          <input
            type="text"
            value={patientId}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* ── SURNAME — locked ─────────────────────────────────────────── */}
        <FormRow label="SURNAME">
          <input
            type="text"
            value={surnameVal}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* ── OTHER NAMES — locked ─────────────────────────────────────── */}
        <FormRow label="OTHER NAMES">
          <input
            type="text"
            value={otherNamesVal}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* ── MOBILE NO. — locked ──────────────────────────────────────── */}
        <FormRow label="MOBILE NO.">
          <input
            type="text"
            value={mobile}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* ── CODE ID (was GROUP ID) — locked ──────────────────────────── */}
        <FormRow label="CODE ID">
          <input
            type="text"
            value={codeId}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* ── DATE | TIME — live clock, locked ─────────────────────────── */}
        <FormRow label="DATE | TIME">
          <input
            type="text"
            value={dateTime}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* ── PAYMENT DESCRIPTION(S) ───────────────────────────────────── */}
        <FormRow label="PAYMENT DESCRIPTION(S)">
          <div className="space-y-3">
            {/* ── Pending new-entry row ──────────────────────────────── */}
            <div className="flex items-center gap-2">
              {/* Dropdown — reduced width */}
              <div className="relative w-52">
                <select
                  value={pendingLabel}
                  onChange={(e) => {
                    setPendingLabel(e.target.value);
                    const opt = PAYMENT_DESCRIPTION_OPTIONS.find(
                      (o) => o.label === e.target.value,
                    );
                    if (opt) setPendingPrice(String(opt.defaultPrice));
                    else setPendingPrice("");
                  }}
                  className="w-full appearance-none rounded-lg border border-[#D4D4D4] bg-white px-3 py-2.5 pr-8 text-sm text-gray-700 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                >
                  <option value="">Select description</option>
                  {PAYMENT_DESCRIPTION_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.label}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>

              {/* Price input for the pending row */}
              <input
                type="number"
                value={pendingPrice}
                min={0}
                onChange={(e) => setPendingPrice(e.target.value)}
                placeholder="Amount"
                className="w-28 rounded-lg border border-[#D4D4D4] px-3 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
              />

              {/* Save — enabled only when both fields are filled */}
              <button
                type="button"
                onClick={handleSave}
                disabled={!canSave}
                className={`rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition ${
                  canSave
                    ? "bg-[#573FD1] hover:bg-[#4730b8]"
                    : "cursor-not-allowed bg-[#573FD1]/40"
                }`}
              >
                Save
              </button>
            </div>

            {/* ── Saved items — each displayed as its own row ────────── */}
            {savedItems.length > 0 && (
              <div className="space-y-2">
                {savedItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-2">
                    {/* Description label — same width as dropdown above */}
                    <div className="flex w-52 shrink-0 items-center rounded-lg border border-[#573FD1] bg-[#EEECFA] px-3 py-2 text-xs font-semibold text-[#573FD1]">
                      <span className="flex-1 truncate">{item.label}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="ml-1 shrink-0 text-[#573FD1]/60 transition hover:text-red-500"
                        aria-label={`Remove ${item.label}`}
                      >
                        <X size={11} />
                      </button>
                    </div>

                    {/* Editable price — same width as price input above */}
                    <input
                      type="number"
                      min={0}
                      value={itemPrices[item.id] ?? String(item.price)}
                      onChange={(e) =>
                        handleItemPriceChange(item.id, e.target.value)
                      }
                      className="w-28 rounded-lg border border-[#D4D4D4] px-3 py-2 text-sm text-gray-800 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </FormRow>

        {/* ── DESCRIPTION(S) — read-only, one per saved item ───────────── */}
        <FormRow label="DESCRIPTION(S)">
          <div className="space-y-1">
            {savedItems.length > 0 ? (
              savedItems.map((item) => (
                <input
                  key={item.id}
                  type="text"
                  value={item.label}
                  readOnly
                  className={READ_ONLY_CLS}
                />
              ))
            ) : (
              <input
                type="text"
                value=""
                readOnly
                placeholder="No items added"
                className={READ_ONLY_CLS}
              />
            )}
          </div>
        </FormRow>

        {/* ── TOTAL AMOUNT — running sum ────────────────────────────────── */}
        <FormRow label="TOTAL AMOUNT">
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={formatN(totalAmount)}
              readOnly
              className="flex-1 rounded-lg border border-[#D4D4D4] bg-gray-50 px-3 py-2.5 text-sm text-gray-700 cursor-default select-none"
            />
            <span className="shrink-0 text-xs font-semibold text-[#FA7401] whitespace-nowrap">
              Outstanding Balance: {formatN(outstandingBalance)} | Credit
              Balance: {formatN(creditBalance)}
            </span>
          </div>
        </FormRow>

        {/* ── AMOUNT PAID ───────────────────────────────────────────────── */}
        <FormRow label="AMOUNT PAID">
          <input
            type="number"
            min={0}
            value={amountPaid === 0 ? "" : amountPaid}
            onChange={(e) => setAmountPaid(Number(e.target.value) || 0)}
            placeholder="0.00"
            className={INPUT_CLS}
          />
        </FormRow>

        {/* ── PAYMENT METHOD ────────────────────────────────────────────── */}
        <FormRow label="PAYMENT METHOD">
          <div className="relative">
            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as PaymentMethod)
              }
              className="w-full appearance-none rounded-lg border border-[#D4D4D4] bg-white px-3 py-2.5 pr-8 text-sm text-gray-700 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
            >
              <option value="">Select payment method</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </FormRow>

        {/* ── INVOICE NO — auto-generated, read-only ────────────────────── */}
        <FormRow label="INVOICE NO">
          <input
            type="text"
            value={invoiceNo}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* ── RECEIPT NO — auto-generated, read-only ────────────────────── */}
        <FormRow label="RECEIPT NO">
          <input
            type="text"
            value={receiptNo}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* ── CASHIER NAME ─────────────────────────────────────────────── */}
        <FormRow label="CASHIER NAME">
          <div className="space-y-2">
            <input
              type="text"
              value={cashierName}
              onChange={(e) => setCashierName(e.target.value)}
              placeholder="Enter cashier's full name"
              className={INPUT_CLS}
            />
            {/* Optional: re-submitted by another staff */}
            <input
              type="text"
              value={resubmitName}
              onChange={(e) => setResubmitName(e.target.value)}
              placeholder="Re-submitted by (another staff name)"
              className={INPUT_CLS}
            />
            {/* Preview of the combined cashier display */}
            {cashierDisplay && (
              <p className="text-xs text-gray-500">
                Recorded as:{" "}
                <span className="font-semibold text-gray-800">
                  {cashierDisplay}
                </span>
              </p>
            )}
          </div>
        </FormRow>
      </div>

      {/* ── Bottom action row: Confirm (left) | Save & Print (right) ──── */}
      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          className="rounded-lg bg-[#573FD1] px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
        >
          Confirm
        </button>

        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[#573FD1] bg-white px-8 py-2.5 text-sm font-semibold text-[#573FD1] transition hover:bg-[#EEECFA]"
        >
          <Printer size={15} />
          Save &amp; Print
        </button>
      </div>
    </div>
  );
};

export default ReceiptForm;
