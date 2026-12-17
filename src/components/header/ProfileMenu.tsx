import { IS_DEMO } from "@/config/dataSource";
import PreviewComponent from "./ProfileMenu.preview";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Pencil, Send } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";
import { AUTH_SIGNIN_PATH, getActiveModuleRole } from "@/lib/authRoutes";
import EditProfileModal from "./EditProfileModal";
import { formatOrdinalDate } from "@/lib/dateTime";
import { useAuthStore } from "@/store/useAuthStore";
import { sendHelpDeskRequest } from "@/api/staffWorkflows";
import { useCommand } from "@/components/visits/visitWorkspace";
import clientimage from "@/assets/image/haywhy.jpg";

const ProfileMenu = () => {
  const { user, signOut } = useAuth();
  const staff = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [helpdeskMessage, setHelpdeskMessage] = useState("");
  const helpdesk = useCommand((message: string, key) => sendHelpDeskRequest(user!.id!, message, key), () => {
    toast.success("Message sent.");
    setHelpdeskMessage("");
    setOpen(false);
  });
  const menuRef = useRef<HTMLDivElement>(null);

  const roleDisplayNames: Record<string, string> = {
    frontdesk: "Front Desk Personnel",
    doctor: "Doctor",
    nurse: "Nurse",
    admin: "Administrator",
    administrative: "Administrative",
    pharmacist: "Pharmacist",
    pharmacy: "Pharmacist",
    lab: "Lab Technician",
    laboratory: "Lab Technician",
    diagnostics: "Diagnostics Personnel",
    "diagnostics-and-radiologist": "Radiologist / Diagnostics",
    hmo: "HMO Personnel",
    accountant: "Accountant",
  };

  const displayName = staff?.name ?? user?.fullName ?? "Staff member";

  const activeRole = getActiveModuleRole(location.pathname, user?.userRole);
  const roleLabel =
    roleDisplayNames[activeRole.toLowerCase()] ??
    (user?.userRole && user.userRole.length > 0
      ? (roleDisplayNames[user.userRole.toLowerCase()] ??
        user.userRole.charAt(0).toUpperCase() + user.userRole.slice(1))
      : "Staff member");

  const registrationDate = staff?.created_at
    ? formatOrdinalDate(new Date(staff.created_at))
    : "Not recorded";
  const lastLoginDate = staff?.last_login_at
    ? formatOrdinalDate(new Date(staff.last_login_at))
    : "Not recorded";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleEdit = () => {
    setOpen(false);
    setEditProfileOpen(true);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setOpen(false);
      navigate(AUTH_SIGNIN_PATH, { replace: true });
    } catch {
      toast.error("Unable to sign out. Check your connection and try again.");
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-3 rounded-xl px-1 py-1 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#573FD1]/20"
        aria-label="Profile menu"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-gray-200">
          <img
            src={clientimage}
            alt={displayName}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 text-left">
          <p className="truncate text-sm font-semibold text-gray-900">
            {displayName}
          </p>
          <p className="text-xs text-gray-500">{roleLabel}</p>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(100vw-2rem,22rem)] rounded-xl border border-gray-200 bg-white p-4 shadow-xl">
          {/* Account info */}
          <div className="mb-4">
            <div className="relative mb-2 flex items-start justify-between gap-2">
              <p className="text-sm text-gray-800">
                Reg Date: {registrationDate}
              </p>
              <button
                type="button"
                onClick={handleEdit}
                className="flex shrink-0 items-center gap-1 rounded-md border border-[#573FD1] px-2.5 py-1 text-xs font-medium text-[#573FD1] hover:bg-purple-50"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden />
                View profile
              </button>
            </div>
            <p className="mb-2 text-sm text-gray-800">
              Last Login: {lastLoginDate}
            </p>
            <p className="text-sm text-gray-800">
              Account Completion:{" "}
              <span className="font-semibold text-gray-900">Not Completed</span>
            </p>
          </div>

          {/* Help desk */}
          {user?.roles?.includes("doctor") && <div className="mb-4 border-t border-gray-100 pt-4">
            <h4 className="mb-1 text-sm font-semibold text-gray-900">
              Help Desk
            </h4>
            <p className="mb-3 text-xs text-gray-600">
              Do You Have Questions, Reports Or Concerns
            </p>
            <textarea
              placeholder="Enter your text..."
              value={helpdeskMessage}
              onChange={(e) => setHelpdeskMessage(e.target.value)}
              rows={4}
              maxLength={4000}
              disabled={helpdesk.locked}
              className="mb-3 w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-2 focus:ring-[#573FD1]/20"
            />
            <button
              type="button"
              onClick={() => void helpdesk.submit(() => helpdeskMessage.trim())}
              disabled={helpdesk.busy || helpdesk.blocked || (!helpdesk.uncertain && !helpdeskMessage.trim())}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#573FD1] py-2.5 text-sm font-medium text-white hover:bg-[#4a35b8] disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden />
              {helpdesk.busy ? "Sending…" : helpdesk.uncertain ? "Retry message" : "Submit"}
            </button>
            {helpdesk.error && <p role="alert" className="mt-2 text-xs text-red-700">{helpdesk.error}</p>}
            <button type="button" className="mt-2 text-sm text-[#573FD1] underline" onClick={() => {
              setOpen(false);
              navigate("/doctor/account?tab=helpdesk");
            }}>Open Help Desk</button>
          </div>}

          <button type="button" onClick={() => { setOpen(false); navigate("/staff-attendance"); }}
            className="mb-3 w-full rounded-lg border border-[#573FD1] py-2.5 text-sm font-medium text-[#573FD1]">
            My attendance
          </button>
          {["exports.generate", "exports.download"].every((permission) => user?.permissions?.includes(permission)) &&
            <button type="button" onClick={() => { setOpen(false); navigate("/report-exports"); }}
              className="mb-3 w-full rounded-lg border border-[#573FD1] py-2.5 text-sm font-medium text-[#573FD1]">
              Print and export reports
            </button>}

          {user?.permissions?.includes("patients.view") && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/patients");
              }}
              className="mb-3 w-full rounded-lg border border-[#573FD1] py-2.5 text-sm font-medium text-[#573FD1]"
            >
              Patient records
            </button>
          )}

          {user?.permissions?.includes("staff.manage") && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/admin/users");
              }}
              className="mb-3 w-full rounded-lg border border-[#573FD1] py-2.5 text-sm font-medium text-[#573FD1]"
            >
              Staff administration
            </button>
          )}

          {activeRole === "administrative" && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/administrative/user-account");
              }}
              className="mb-3 w-full rounded-lg border border-[#573FD1] py-2.5 text-sm font-medium text-[#573FD1]"
            >
              User Account
            </button>
          )}

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-600 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-5 w-5" aria-hidden />
            Logout
          </button>
        </div>
      )}

      <EditProfileModal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
      />
    </div>
  );
};

export default function MergedComponent() {
  return IS_DEMO ? <PreviewComponent /> : <ProfileMenu />;
}
