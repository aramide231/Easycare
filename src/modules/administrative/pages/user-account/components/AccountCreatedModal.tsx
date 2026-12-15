import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { issueResetCode, type ManagedStaff } from "@/api/staff";
import { useAuth } from "@/context/AuthContext";
import { useCommand } from "@/components/visits/visitWorkspace";
import { IS_DEMO } from "@/config/dataSource";

type Props = {
  staff: ManagedStaff;
  onCreateAnother: () => void;
  onViewAccounts: () => void;
};

export default function AccountCreatedModal({
  staff,
  onCreateAnother,
  onViewAccounts,
}: Props) {
  const { user } = useAuth();
  const canIssue = !!user?.permissions?.includes("staff.reset_password");
  const [verified, setVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState<{ value: string; expires: string } | null>(null);
  const setup = useCommand(
    (currentPassword: string, key) => issueResetCode(staff, currentPassword, key),
    ({ data }) => { setCode({ value: data.reset_code, expires: data.expires_at }); setPassword(""); },
  );
  return (
    /* Backdrop */
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500/60">
      {/* Modal card */}
      <div role="dialog" aria-modal="true" aria-labelledby="account-created-heading" className="w-full max-w-sm rounded-2xl bg-white px-7 py-7 shadow-lg">

        {/* Green check icon */}
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
          <CircleCheck className="h-5 w-5 text-green-500" aria-hidden />
        </div>

        {/* Title */}
        <h2 id="account-created-heading" className="mb-2 text-lg font-bold text-gray-900">
          Account Created
        </h2>

        {/* Body */}
        <p className="mb-6 text-sm text-gray-500">
          {staff.name}’s account was created. Username: <strong>{staff.username}</strong>.
        </p>

        {canIssue ? code ? <div className="mb-6 space-y-2 text-sm text-gray-700" role="status">
          <p>Share this code privately. They enter it under <Link to="/forgot-password" className="text-primary underline">Forgot password</Link>.</p>
          <code className="block break-all rounded-md bg-gray-100 p-2 select-all">{code.value}</code>
          <p>Expires at {new Date(code.expires).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })} (Lagos).</p>
        </div> : <form className="mb-6 space-y-3 text-sm" onSubmit={(event) => {
          event.preventDefault();
          if (verified && (setup.uncertain || password && (!IS_DEMO || password === "demo-only"))) {
            void setup.submit(() => password);
            setPassword("");
          }
        }}>
          <fieldset disabled={setup.locked} className="space-y-3">
            <label className="flex items-center gap-2"><input type="checkbox" checked={verified} onChange={(event) => setVerified(event.target.checked)} />I verified their identity.</label>
            <label className="block">Your current password<input type="password" autoComplete="current-password" maxLength={1024} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-md border border-gray-300 px-4 py-2" /></label>
            {IS_DEMO && <p>Use demo-only.</p>}
          </fieldset>
          {setup.error && <p role="alert" className="text-red-700">{setup.error}</p>}
          {setup.uncertain && <p role="status">Code issuance is unconfirmed. Retry the same request.</p>}
          {setup.blocked ? <Link to="/admin/users" className="text-primary underline">Open staff accounts</Link> :
            <button type="submit" disabled={setup.busy || !verified || (!setup.uncertain && (!password || IS_DEMO && password !== "demo-only"))} className="rounded-lg bg-primary px-5 py-2 font-medium text-white disabled:opacity-50">{setup.busy ? "Issuing…" : setup.uncertain ? "Retry same request" : "Issue setup code"}</button>}
        </form> : <p className="mb-6 text-sm text-gray-500">Ask an authorized administrator to issue a setup code.</p>}

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCreateAnother}
            disabled={setup.busy}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Create Another
          </button>
          <button
            type="button"
            onClick={onViewAccounts}
            disabled={setup.busy}
            className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            View Accounts
          </button>
        </div>

      </div>
    </div>
  );
}
