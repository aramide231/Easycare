import successPopper from "@/assets/auth/succes-popper.png";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  /** Called when the user clicks "Back to Dashboard" or the dark overlay */
  onClose: () => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

const ExpenditureSuccessModal = ({ onClose }: Props) => {
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      onClick={handleOverlayClick}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Expenditure added successfully"
    >
      {/* White card */}
      <div className="flex w-[340px] flex-col items-center rounded-2xl bg-white px-8 py-10">

        {/* Party popper image */}
        <img
          src={successPopper}
          alt=""
          aria-hidden
          className="mb-6 h-[110px] w-auto object-contain"
        />

        {/* Success text — two lines, centered */}
        <p className="mb-6 text-center text-base text-gray-900">
          You have successfully
          <br />
          Added this Expenditure
        </p>

        {/* Back to Dashboard button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-[#573FD1] py-3.5 text-sm font-semibold text-white transition hover:bg-[#4a35b8]"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default ExpenditureSuccessModal;
