import { useEffect, useRef, useState } from "react";
import { X, ChevronDown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import ExpenditurePhoneField from "./ExpenditurePhoneField";
import ExpenditureDateTimePicker from "./ExpenditureDateTimePicker";
import ExpenditureOtpStep from "./ExpenditureOtpStep";
import ExpenditureSuccessModal from "./ExpenditureSuccessModal";

// ─── Constants ────────────────────────────────────────────────────────────────

const PAYMENT_METHODS = ["Cash", "P.O.S", "Online Transfer", "Cheque"] as const;
const AUTHORIZED_BY_OPTIONS = ["Accountant", "Auditor", "HR", "MD"] as const;

// ─── Types ────────────────────────────────────────────────────────────────────

export type NewExpenditureFormValues = {
  payeeFirstName: string;
  payeeLastName: string;
  phoneNumber: string;
  phoneDialIso: string;
  phoneDial: string;
  narration: string;
  amount: string;
  paymentMethod: string;
  authorizedBy: string;
  processedBy: string;
  dateTime: Date | null;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  /**
   * Called with form values + OTP when the user submits.
   * - Call markError() if the OTP is wrong → shows error state.
   * - Call markSuccess() if the OTP is correct → shows success screen.
   */
  onSubmit?: (
    values: NewExpenditureFormValues,
    otp: string,
    markError: () => void,
    markSuccess: () => void,
  ) => void;
};

// ─── Step type ────────────────────────────────────────────────────────────────

type Step = "form" | "otp" | "success";

// ─── Empty state factory ──────────────────────────────────────────────────────

function makeEmpty(processedBy: string): NewExpenditureFormValues {
  return {
    payeeFirstName: "",
    payeeLastName: "",
    phoneNumber: "",
    phoneDialIso: "ng",
    phoneDial: "+234",
    narration: "",
    amount: "",
    paymentMethod: "",
    authorizedBy: "",
    processedBy,
    dateTime: null,
  };
}

// ─── Shared style tokens (match Figma spec / doctor-module formFieldStyles) ───

const INPUT =
  "h-[45px] w-full rounded-[8px] border-[0.5px] border-black bg-[#FAFAFA] px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1] read-only:cursor-default read-only:bg-gray-100 read-only:text-gray-500";

const SELECT =
  "h-[45px] w-full appearance-none rounded-[8px] border-[0.5px] border-black bg-[#FAFAFA] px-3 pr-10 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]";

const LABEL = "mb-1.5 block text-sm font-medium text-gray-700";

// ─── Reusable select wrapper with chevron icon ────────────────────────────────

function SelectField({
  id,
  label,
  value,
  onChange,
  placeholder,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: readonly string[];
}) {
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${SELECT} ${!value ? "text-gray-400" : "text-gray-900"}`}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
          aria-hidden
        />
      </div>
    </div>
  );
}

// ─── Modal component ──────────────────────────────────────────────────────────

const NewExpenditureModal = ({ isOpen, onClose, onSubmit }: Props) => {
  const { user } = useAuth();
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState<NewExpenditureFormValues>(
    makeEmpty(user?.fullName ?? "John Doe"),
  );
  const overlayRef = useRef<HTMLDivElement>(null);

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Reset form + step each time the modal opens fresh
  useEffect(() => {
    if (isOpen) {
      setStep("form");
      setForm(makeEmpty(user?.fullName ?? "John Doe"));
    }
  }, [isOpen, user?.fullName]);

  if (!isOpen) return null;

  // ── Field change helpers ──────────────────────────────────────────────────

  const set = (
    key: keyof NewExpenditureFormValues,
    value: string | Date | null,
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === overlayRef.current) onClose();
  };

  // Form submit → advance to OTP step
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("otp");
  };

  // OTP confirmed → advance to success, or let parent mark error
  const handleOtpConfirm = (otp: string, markError: () => void) => {
    if (onSubmit) {
      onSubmit(form, otp, markError, () => setStep("success"));
    } else {
      setStep("success");
    }
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-10 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-expenditure-title"
    >
      <div className="relative w-full max-w-[680px] rounded-2xl bg-white shadow-2xl">
        {/* ── Close button ─────────────────────────────────────────────── */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 z-10 rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {/* ── Success step ──────────────────────────────────────────────── */}
        {step === "success" && <ExpenditureSuccessModal onClose={onClose} />}

        {/* ── OTP step — own fullscreen overlay above everything ───────── */}
        {step === "otp" && (
          <ExpenditureOtpStep onConfirm={handleOtpConfirm} onClose={onClose} />
        )}

        {/* ── Form step ─────────────────────────────────────────────────── */}
        {step === "form" && (
          <form onSubmit={handleFormSubmit} className="px-8 pb-8 pt-10">
            {/* Row 1 — Payee Name | Last Name */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <label htmlFor="payeeFirstName" className={LABEL}>
                  Payee Name
                </label>
                <input
                  id="payeeFirstName"
                  type="text"
                  required
                  value={form.payeeFirstName}
                  onChange={(e) => set("payeeFirstName", e.target.value)}
                  placeholder="Ayo"
                  className={INPUT}
                />
              </div>

              <div>
                <label htmlFor="payeeLastName" className={LABEL}>
                  Last Name
                </label>
                <input
                  id="payeeLastName"
                  type="text"
                  required
                  value={form.payeeLastName}
                  onChange={(e) => set("payeeLastName", e.target.value)}
                  placeholder="Eg : Doe"
                  className={INPUT}
                />
              </div>

              {/* Row 2 — Phone | Narration */}
              <ExpenditurePhoneField
                label="Phone Number"
                dialIso={form.phoneDialIso}
                value={form.phoneNumber}
                onChange={(num) => set("phoneNumber", num)}
                onDialChange={(iso, dial) =>
                  setForm((prev) => ({
                    ...prev,
                    phoneDialIso: iso,
                    phoneDial: dial,
                  }))
                }
              />

              <div>
                <label htmlFor="narration" className={LABEL}>
                  Narration
                </label>
                <input
                  id="narration"
                  type="text"
                  required
                  value={form.narration}
                  onChange={(e) => set("narration", e.target.value)}
                  placeholder="Eg : Furniture Repair"
                  className={INPUT}
                />
              </div>

              {/* Row 3 — Amount | Payment Method */}
              <div>
                <label htmlFor="amount" className={LABEL}>
                  Amount
                </label>
                <input
                  id="amount"
                  type="text"
                  inputMode="numeric"
                  required
                  value={form.amount}
                  onChange={(e) =>
                    set("amount", e.target.value.replace(/[^0-9.,]/g, ""))
                  }
                  placeholder="NGN 12,500"
                  className={INPUT}
                />
              </div>

              <SelectField
                id="paymentMethod"
                label="Payment Method"
                value={form.paymentMethod}
                onChange={(v) => set("paymentMethod", v)}
                placeholder="Select medium"
                options={PAYMENT_METHODS}
              />

              {/* Row 4 — Authorized By | Processed By */}
              <SelectField
                id="authorizedBy"
                label="Authorized By"
                value={form.authorizedBy}
                onChange={(v) => set("authorizedBy", v)}
                placeholder="Select an option"
                options={AUTHORIZED_BY_OPTIONS}
              />

              <div>
                <label htmlFor="processedBy" className={LABEL}>
                  Processed By
                </label>
                <input
                  id="processedBy"
                  type="text"
                  readOnly
                  value={form.processedBy}
                  className={INPUT}
                  tabIndex={-1}
                />
              </div>
            </div>

            {/* Row 5 — Date & Time (full width) */}
            <div className="mt-5">
              <ExpenditureDateTimePicker
                label="Date & Time"
                value={form.dateTime}
                onChange={(dt) => set("dateTime", dt)}
                placeholder="25-03-2025 / 01:30 PM."
              />
            </div>

            {/* Submit → advances to OTP */}
            <div className="mt-7 flex justify-center">
              <button
                type="submit"
                className="w-[180px] rounded-xl bg-[#573FD1] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4a35b8] focus:outline-none focus:ring-2 focus:ring-[#573FD1]/50"
              >
                Submit
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default NewExpenditureModal;
