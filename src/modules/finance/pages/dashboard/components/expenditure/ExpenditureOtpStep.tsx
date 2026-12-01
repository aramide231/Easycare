import { useEffect, useRef, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  /**
   * Called when the user submits a 6-digit OTP.
   * The parent calls `markError()` (passed as argument) if the OTP is wrong.
   */
  onConfirm: (otp: string, markError: () => void) => void;
  /** Dismiss the entire flow by clicking the dark overlay */
  onClose: () => void;
};

const OTP_LENGTH = 6;

// ─── Component ────────────────────────────────────────────────────────────────

const ExpenditureOtpStep = ({ onConfirm, onClose }: Props) => {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [hasError, setHasError] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>(
    Array(OTP_LENGTH).fill(null),
  );
  const overlayRef = useRef<HTMLDivElement>(null);

  // Auto-focus first box on mount
  useEffect(() => {
    const t = setTimeout(() => inputRefs.current[0]?.focus(), 60);
    return () => clearTimeout(t);
  }, []);

  // Clicking the dark backdrop dismisses
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === overlayRef.current) onClose();
  };

  // Keyboard navigation

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    idx: number,
  ) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[idx] !== "") {
        const next = [...digits];
        next[idx] = "";
        setDigits(next);
        setHasError(false);
      } else if (idx > 0) {
        const next = [...digits];
        next[idx - 1] = "";
        setDigits(next);
        setHasError(false);
        inputRefs.current[idx - 1]?.focus();
      }
      return;
    }
    if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      inputRefs.current[idx - 1]?.focus();
      return;
    }
    if (e.key === "ArrowRight" && idx < OTP_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: number,
  ) => {
    // Any new input clears the error state
    setHasError(false);

    const raw = e.target.value.replace(/\D/g, "");
    if (!raw) return;

    if (raw.length > 1) {
      const chars = raw.slice(0, OTP_LENGTH - idx).split("");
      const next = [...digits];
      chars.forEach((ch, offset) => {
        if (idx + offset < OTP_LENGTH) next[idx + offset] = ch;
      });
      setDigits(next);
      inputRefs.current[Math.min(idx + chars.length, OTP_LENGTH - 1)]?.focus();
      return;
    }

    const next = [...digits];
    next[idx] = raw;
    setDigits(next);
    if (idx < OTP_LENGTH - 1) inputRefs.current[idx + 1]?.focus();
  };

  const handlePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    idx: number,
  ) => {
    e.preventDefault();
    setHasError(false);
    const raw = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!raw) return;
    const chars = raw.slice(0, OTP_LENGTH - idx).split("");
    const next = [...digits];
    chars.forEach((ch, offset) => {
      if (idx + offset < OTP_LENGTH) next[idx + offset] = ch;
    });
    setDigits(next);
    inputRefs.current[Math.min(idx + chars.length, OTP_LENGTH - 1)]?.focus();
  };

  // ── Submit ─────────────────────────────────────────────────────────────────

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const otp = digits.join("");
    if (otp.length < OTP_LENGTH) return;
    // Parent receives the OTP and a callback to trigger the error state
    onConfirm(otp, () => {
      setHasError(true);
      // Clear all digits so user can re-enter
      setDigits(Array(OTP_LENGTH).fill(""));
      setTimeout(() => inputRefs.current[0]?.focus(), 30);
    });
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  // Box border and dash colour switches between normal and error
  const boxBorderClass = hasError
    ? "border-red-500"
    : "border-gray-300 hover:border-gray-400 focus:border-gray-400";
  const dashColorClass = hasError ? "bg-red-500" : "bg-gray-400";

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Enter OTP"
    >
      {/* White card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col items-center rounded-2xl bg-white px-16 py-14 shadow-2xl"
      >
        {/* ── Error state: icon + heading + body ─────────────────────────── */}
        {hasError && (
          <div className="mb-6 flex flex-col items-center text-center">
            {/* Red circle with exclamation mark */}
            <div className="mb-5 flex h-[72px] w-[72px] items-center justify-center rounded-full border-[3px] border-red-500">
              <span className="text-3xl font-bold leading-none text-red-500">
                !
              </span>
            </div>

            {/* "Incorrect OTP Entry" */}
            <p className="mb-2 text-base font-bold text-gray-900">
              Incorrect OTP Entry
            </p>

            {/* Body text — two lines as shown in the design */}
            <p className="max-w-[340px] text-sm leading-snug text-gray-600">
              The 6 digit One-Time-Password you have entered seems incorrect.
              <br />
              Re-confirm from your Facility Administrator and re-enter.
            </p>
          </div>
        )}

        {/* ── "Enter OTP" title — always present ─────────────────────────── */}
        <h2 className="mb-10 text-xl font-bold text-gray-900">Enter OTP</h2>

        {/* ── Form ───────────────────────────────────────────────────────── */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Six OTP boxes */}
          <div className="flex items-center gap-4">
            {digits.map((digit, idx) => (
              <div key={idx} className="relative">
                <input
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  autoComplete="one-time-code"
                  aria-label={`OTP digit ${idx + 1}`}
                  aria-invalid={hasError}
                  onChange={(e) => handleChange(e, idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  onPaste={(e) => handlePaste(e, idx)}
                  onFocus={(e) => e.target.select()}
                  className={`block h-[76px] w-[76px] rounded-xl border bg-[#F8F8F8] text-center text-2xl font-semibold text-gray-900 caret-transparent outline-none transition-colors duration-150 ${boxBorderClass}`}
                />

                {/* Dash — shown when box is empty; colour reflects error state */}
                {digit === "" && (
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute bottom-5 left-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full ${dashColorClass}`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Make Payment button */}
          <div className="mt-8 flex justify-center">
            <button
              type="submit"
              className="rounded-lg bg-[#573FD1] px-14 py-3.5 text-sm font-semibold text-white transition hover:bg-[#4a35b8]"
            >
              Make Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenditureOtpStep;
