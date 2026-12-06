import { CircleCheck } from "lucide-react";

type Props = {
  fullName: string;
  onCreateAnother: () => void;
  onViewAccounts: () => void;
};

export default function AccountCreatedModal({
  fullName,
  onCreateAnother,
  onViewAccounts,
}: Props) {
  return (
    /* Backdrop */
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500/60">
      {/* Modal card */}
      <div className="w-full max-w-sm rounded-2xl bg-white px-7 py-7 shadow-lg">

        {/* Green check icon */}
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
          <CircleCheck className="h-5 w-5 text-green-500" aria-hidden />
        </div>

        {/* Title */}
        <h2 className="mb-2 text-lg font-bold text-gray-900">
          Account Created
        </h2>

        {/* Body */}
        <p className="mb-6 text-sm text-gray-500">
          {fullName}'s account is ready. They have been given the default
          password Easy2025 and must change it within 24 hours.
        </p>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCreateAnother}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Create Another
          </button>
          <button
            type="button"
            onClick={onViewAccounts}
            className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            View Accounts
          </button>
        </div>

      </div>
    </div>
  );
}
