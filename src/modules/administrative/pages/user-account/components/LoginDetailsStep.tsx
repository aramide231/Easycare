import { Info } from "lucide-react";

export type LoginDetailsData = {
  username: string;
  currentPassword: string;
};

type Props = {
  formData: LoginDetailsData;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  demo: boolean;
};

export default function LoginDetailsStep({ formData, onUsernameChange, onPasswordChange, demo }: Props) {
  return (
    <div className="flex flex-col gap-6">
      {/* Step label — left-aligned */}
      <div>
        <p className="text-sm text-[#A5A5A5]">Step 3</p>
        <h2 className="font-semibold text-gray-900">Login Details</h2>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 rounded-lg bg-[#FFF7ED] px-4 py-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" aria-hidden />
        <p className="text-sm text-orange-400">
          The staff member sets their password with a one-time code.
        </p>
      </div>

      {/* Fields */}
      <div className="grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">

        {/* Username — full width */}
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="onboarding-username" className="text-sm font-medium text-gray-900">Username</label>
          <input
            type="text"
            name="username"
            id="onboarding-username"
            maxLength={64}
            value={formData.username}
            onChange={(e) => onUsernameChange(e.target.value)}
            className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 placeholder:text-[#A5A5A5] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <p className="text-xs text-[#A5A5A5]">Generated from the name. You can edit it.</p>
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1">
          <label htmlFor="onboarding-password" className="text-sm font-medium text-gray-900">Your current password</label>
          <input
            type="password"
            name="current_password"
            id="onboarding-password"
            autoComplete="current-password"
            maxLength={1024}
            value={formData.currentPassword}
            onChange={(e) => onPasswordChange(e.target.value)}
            className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <p className="text-xs text-[#A5A5A5]">{demo ? "Use demo-only." : "Confirms that you’re creating this account."}</p>
        </div>

        {/* Confirm Password */}
        <div className="flex flex-col gap-1">
          <label htmlFor="onboarding-setup" className="text-sm font-medium text-gray-900">Password setup</label>
          <input
            id="onboarding-setup"
            value="One-time setup code"
            readOnly
            className="w-full rounded-md border border-gray-300 bg-gray-100 px-4 py-2 text-sm text-gray-900 focus:outline-none"
          />
          <p className="text-xs text-[#A5A5A5]">Issue after verifying identity.</p>
        </div>

      </div>
    </div>
  );
}
