import { useState, useMemo } from "react";
import { X, ChevronDown } from "lucide-react";
import {
  PAYMENT_DESCRIPTION_OPTIONS,
  DEFAULT_SELECTED_ITEMS,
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

function getCurrentDateTime(): string {
  const now = new Date();
  return now.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// ─── Shared input style ───────────────────────────────────────────────────────

const INPUT_CLS =
  "w-full rounded-lg border border-[#D4D4D4] bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]";

const READ_ONLY_CLS =
  "w-full rounded-lg border border-[#D4D4D4] bg-gray-50 px-3 py-2.5 text-sm text-gray-900";

// ─── Form row ─────────────────────────────────────────────────────────────────

const FormRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start gap-6">
    {/* Label column — fixed width matching the design */}
    <span className="w-40 shrink-0 pt-2.5 text-sm font-medium text-gray-700">
      {label}
    </span>
    {/* Input column */}
    <div className="min-w-0 flex-1">{children}</div>
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────

type Props = {
  patientName?: string;
  patientId?: string;
};

/**
 * Invoice Step 2 form.
 *
 * Fields:
 *   UNIQUE ID · SURNAME · OTHER NAMES · MOBILE NO. · GROUP ID ·
 *   DATE | TIME · PAYMENT DESCRIPTION(S) (dropdown + price + Save + tags) ·
 *   DESCRIPTION(S) (read-only, derived) · AMOUNT (read-only, sum) ·
 *   DISCOUNT · TOTAL AMOUNT (read-only + Outstanding Balance) ·
 *   INVOICE NO · CASHIER NAME
 *
 *   Confirm button — full-width purple
 */
const InvoiceForm = ({
  patientName = MOCK_PATIENT_PROFILE.displayName,
  patientId = MOCK_PATIENT_PROFILE.patientId,
}: Props) => {
  // ── Pre-filled patient fields ───────────────────────────────────────────────
  const nameParts = patientName.trim().split(/\s+/);
  const surname = nameParts[0] ?? "";
  const otherNames = nameParts.slice(1).join(" ");

  // ── Form state ──────────────────────────────────────────────────────────────
  const [uniqueId, setUniqueId] = useState(patientId);
  const [surnameVal, setSurnameVal] = useState(surname);
  const [otherNames_, setOtherNames_] = useState(otherNames);
  const [mobile, setMobile] = useState("+234  0123 456 789");
  const [groupId, setGroupId] = useState("LDW");
  const [dateTime, setDateTime] = useState(getCurrentDateTime());
  const [discount, setDiscount] = useState(500);
  const [invoiceNo, setInvoiceNo] = useState("");
  const [cashierName, setCashierName] = useState("");

  // ── Payment description state ───────────────────────────────────────────────
  const [selectedItems, setSelectedItems] = useState<SelectedPaymentItem[]>(
    DEFAULT_SELECTED_ITEMS,
  );
  const [selectedLabel, setSelectedLabel] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [nextId, setNextId] = useState(DEFAULT_SELECTED_ITEMS.length + 1);

  // ── Derived values ──────────────────────────────────────────────────────────
  const amount = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.price, 0),
    [selectedItems],
  );
  const totalAmount = amount - discount;
  const descriptions = selectedItems.map((i) => i.label).join("  ");

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleSave = () => {
    if (!selectedLabel) return;
    const option = PAYMENT_DESCRIPTION_OPTIONS.find(
      (o) => o.label === selectedLabel,
    );
    const price = Number(priceInput) || option?.defaultPrice || 0;
    setSelectedItems((prev) => [
      ...prev,
      { id: String(nextId), label: selectedLabel, price },
    ]);
    setNextId((n) => n + 1);
    setSelectedLabel("");
    setPriceInput("");
  };

  const handleRemoveItem = (id: string) => {
    setSelectedItems((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <div>
      <p className="mb-1 text-xs font-medium text-gray-500">Step 2</p>
      <h3 className="mb-5 text-sm font-semibold text-gray-900">Invoice</h3>

      <div className="space-y-4 border border-gray-200 p-4 rounded-md">
        {/* UNIQUE ID */}
        <FormRow label="UNIQUE ID">
          <input
            type="text"
            value={uniqueId}
            onChange={(e) => setUniqueId(e.target.value)}
            className={INPUT_CLS}
          />
        </FormRow>

        {/* SURNAME */}
        <FormRow label="SURNAME">
          <input
            type="text"
            value={surnameVal}
            onChange={(e) => setSurnameVal(e.target.value)}
            className={INPUT_CLS}
          />
        </FormRow>

        {/* OTHER NAMES */}
        <FormRow label="OTHER NAMES">
          <input
            type="text"
            value={otherNames_}
            onChange={(e) => setOtherNames_(e.target.value)}
            className={INPUT_CLS}
          />
        </FormRow>

        {/* MOBILE NO. */}
        <FormRow label="MOBILE NO.">
          <input
            type="text"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className={INPUT_CLS}
          />
        </FormRow>

        {/* GROUP ID */}
        <FormRow label="GROUP ID">
          <input
            type="text"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className={INPUT_CLS}
          />
        </FormRow>

        {/* DATE | TIME */}
        <FormRow label="DATE | TIME">
          <input
            type="text"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            placeholder="capture current date / time"
            className={INPUT_CLS}
          />
        </FormRow>

        {/* PAYMENT DESCRIPTION(S) */}
        <FormRow label="PAYMENT DESCRIPTION(S)">
          <div className="space-y-2">
            {/* Dropdown + price input + Save button */}
            <div className="flex items-center gap-2">
              {/* Dropdown */}
              <div className="relative flex-1">
                <select
                  value={selectedLabel}
                  onChange={(e) => {
                    setSelectedLabel(e.target.value);
                    const opt = PAYMENT_DESCRIPTION_OPTIONS.find(
                      (o) => o.label === e.target.value,
                    );
                    if (opt) setPriceInput(String(opt.defaultPrice));
                  }}
                  className="w-full appearance-none rounded-lg border border-[#D4D4D4] bg-white px-3 py-2.5 pr-8 text-sm text-gray-700 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                >
                  <option value="">select payment description(s)</option>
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

              {/* Price input */}
              <input
                type="number"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                placeholder="Price here"
                className="w-28 rounded-lg border border-[#D4D4D4] px-3 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
              />

              {/* Save button */}
              <button
                type="button"
                onClick={handleSave}
                className="rounded-lg bg-[#573FD1] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
              >
                Save
              </button>
            </div>

            {/* Selected tags */}
            {selectedItems.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedItems.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-2 rounded-md border border-[#573FD1] px-2.5 py-1 text-xs font-semibold text-[#573FD1]"
                  >
                    {item.label}
                    <span className="text-gray-500">
                      N {new Intl.NumberFormat("en-NG").format(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="ml-0.5 text-gray-400 transition hover:text-red-500"
                      aria-label={`Remove ${item.label}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </FormRow>

        {/* DESCRIPTION(S) — read-only, derived from selected items */}
        <FormRow label="DESCRIPTION(S)">
          <input
            type="text"
            value={descriptions}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* AMOUNT — read-only, sum of selected prices */}
        <FormRow label="AMOUNT">
          <input
            type="text"
            value={formatN(amount)}
            readOnly
            className={READ_ONLY_CLS}
          />
        </FormRow>

        {/* DISCOUNT */}
        <FormRow label="DISCOUNT">
          <input
            type="number"
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value) || 0)}
            className={INPUT_CLS}
          />
        </FormRow>

        {/* TOTAL AMOUNT — read-only input + Outstanding Balance */}
        <FormRow label="TOTAL AMOUNT">
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={formatN(totalAmount)}
              readOnly
              className="flex-1 rounded-lg border border-[#D4D4D4] bg-gray-50 px-3 py-2.5 text-sm text-gray-900"
            />
            {/* Outstanding Balance — orange text, design spec */}
            <span className="shrink-0 text-xs font-semibold text-[#FA7401]">
              Outstanding Balance: N 0.00 | N 0.00
            </span>
          </div>
        </FormRow>

        {/* INVOICE NO */}
        <FormRow label="INVOICE NO">
          <input
            type="text"
            value={invoiceNo}
            onChange={(e) => setInvoiceNo(e.target.value)}
            placeholder="auto-generate next invoice number"
            className={INPUT_CLS}
          />
        </FormRow>

        {/* CASHIER NAME */}
        <FormRow label="CASHIER NAME">
          <input
            type="text"
            value={cashierName}
            onChange={(e) => setCashierName(e.target.value)}
            placeholder="captures cashier username"
            className={INPUT_CLS}
          />
        </FormRow>
      </div>

      {/* ── Confirm button ───────────────────────────────────────────── */}
      <button
        type="button"
        className="mt-6 w-full rounded-lg bg-[#573FD1] py-3 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
      >
        Confirm
      </button>
    </div>
  );
};

export default InvoiceForm;
