import { useEffect } from "react";
import { CheckCircle, X } from "lucide-react";

type ToastType = "deleted" | "blocked";

type Props = {
  isVisible: boolean;
  type: ToastType;
  userName: string;
  onClose: () => void;
  duration?: number;
};

const AccountActionToast = ({
  isVisible,
  type,
  userName,
  onClose,
  duration = 5000,
}: Props) => {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  if (!isVisible) return null;

  const title =
    type === "deleted" ? "Deleted Permanently" : "Blocked Temporarily";
  const message =
    type === "deleted"
      ? `${userName}, AY account has been deleted`
      : `${userName}, AY account has been blocked`;

  return (
    <div className="fixed right-6 top-6 z-50 animate-in slide-in-from-right-5 fade-in duration-300">
      <div className="flex w-96 items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-lg">
        {/* Green Circle Icon */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100">
          <CheckCircle size={24} className="text-green-600" strokeWidth={2.5} />
        </div>

        {/* Content */}
        <div className="flex-1">
          <h3 className="mb-1 text-lg font-bold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-500">{message}</p>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="shrink-0 text-gray-400 transition hover:text-gray-600"
          aria-label="Close notification"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

export default AccountActionToast;
