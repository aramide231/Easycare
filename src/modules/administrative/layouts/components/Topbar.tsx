import { useLocation, Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import AppGridMenu from "@/components/header/AppGridMenu";
import HeaderPatientSearch from "@/components/header/HeaderPatientSearch";
import ProfileMenu from "@/components/header/ProfileMenu";
import Clock from "./Clock";

const breadcrumbPatterns = [
  // Dashboard sub-pages (from cards)
  /^\/administrative\/active-staffs$/,
  /^\/administrative\/notifications$/,
  // Staff Management
  /^\/administrative\/all-staffs$/,
  /^\/administrative\/attendance$/,
  /^\/administrative\/departments$/,
  /^\/administrative\/permissions$/,
  // Perform Action
  /^\/administrative\/setup-services$/,
  /^\/administrative\/set-reminder$/,
  // User Account
  /^\/administrative\/user-account$/,
  // Reports
  /^\/administrative\/ante-natal-logs$/,
  /^\/administrative\/child-birth-logs$/,
  /^\/administrative\/post-natal-logs$/,
  /^\/administrative\/family-planning-logs$/,
  /^\/administrative\/immunization-logs$/,
  /^\/administrative\/doctor-logs$/,
  /^\/administrative\/report-writing-logs$/,
  /^\/administrative\/requisition-logs$/,
  /^\/administrative\/registration-logs$/,
  /^\/administrative\/ins-registration-logs$/,
  /^\/administrative\/visitation-logs$/,
  /^\/administrative\/admission-logs$/,
  /^\/administrative\/discharge-logs$/,
  /^\/administrative\/investigations-logs$/,
  /^\/administrative\/dispensed-med-logs$/,
  /^\/administrative\/purchase-logs$/,
  /^\/administrative\/inventory$/,
  /^\/administrative\/main-store-logs$/,
  /^\/administrative\/request-logs$/,
  /^\/administrative\/return-logs$/,
];

const pageLabels: Record<string, string> = {
  // Dashboard sub-pages (from cards)
  "active-staffs": "Staffs",
  notifications: "Notifications",
  // Staff Management
  "all-staffs": "All Staffs",
  attendance: "Attendance",
  departments: "Department(s)",
  permissions: "Permission(s)",
  // Perform Action
  "setup-services": "Setup Services",
  "set-reminder": "Set Reminder",
  // User Account
  "user-account": "User Account",
  // Reports
  "ante-natal-logs": "Ante Natal Logs",
  "child-birth-logs": "Child Birth Logs",
  "post-natal-logs": "Post Natal Logs",
  "family-planning-logs": "Family Planning Logs",
  "immunization-logs": "Immunization Logs",
  "doctor-logs": "Doctor Logs",
  "report-writing-logs": "Report Writing Logs",
  "requisition-logs": "Requisition Logs",
  "registration-logs": "Registration Logs",
  "ins-registration-logs": "Ins. Registration Logs",
  "visitation-logs": "Visitation Logs",
  "admission-logs": "Admission Logs",
  "discharge-logs": "Discharge Logs",
  "investigations-logs": "Investigations Logs",
  "dispensed-med-logs": "Dispensed Med. Logs",
  "purchase-logs": "Purchase Logs",
  inventory: "Inventory",
  "main-store-logs": "Main Store Logs",
  "request-logs": "Request Logs",
  "return-logs": "Return Logs",
};

// Which pages belong under a named section in the breadcrumb
const sectionLabel: Record<string, string> = {
  // Staff Management
  "all-staffs": "Staff Management",
  attendance: "Staff Management",
  departments: "Staff Management",
  permissions: "Staff Management",
  // Perform Action
  "setup-services": "Perform Action",
  "set-reminder": "Perform Action",
  // Reports
  "ante-natal-logs": "Reports",
  "child-birth-logs": "Reports",
  "post-natal-logs": "Reports",
  "family-planning-logs": "Reports",
  "immunization-logs": "Reports",
  "doctor-logs": "Reports",
  "report-writing-logs": "Reports",
  "requisition-logs": "Reports",
  "registration-logs": "Reports",
  "ins-registration-logs": "Reports",
  "visitation-logs": "Reports",
  "admission-logs": "Reports",
  "discharge-logs": "Reports",
  "investigations-logs": "Reports",
  "dispensed-med-logs": "Reports",
  "purchase-logs": "Reports",
  inventory: "Reports",
  "main-store-logs": "Reports",
  "request-logs": "Reports",
  "return-logs": "Reports",
};

const hideSearchOn = new Set(["/administrative/set-reminder"]);

const Topbar = () => {
  const location = useLocation();

  const isBreadcrumbPage = breadcrumbPatterns.some((pattern) =>
    pattern.test(location.pathname),
  );

  const isDashboard =
    location.pathname === "/administrative" ||
    location.pathname === "/administrative/dashboard";

  const hideHeaderSearch = hideSearchOn.has(location.pathname);

  const renderBreadcrumbs = () => {
    const segments = location.pathname.split("/").filter(Boolean);
    const segment = segments[1];
    if (!segment) return null;

    const pageLabel = pageLabels[segment];
    if (!pageLabel) return null;

    const section = sectionLabel[segment];

    if (section) {
      return (
        <div className="flex h-10 min-w-0 items-center gap-2 text-sm tracking-[-0.32px]">
          <span className="text-[#A5A5A5] text-sm truncate">{section}</span>
          <span className="text-[#A5A5A5]">&gt;</span>
          <span className="font-normal text-black text-sm">{pageLabel}</span>
        </div>
      );
    }

    return (
      <div className="flex h-10 min-w-0 items-center gap-1 text-sm text-gray-500">
        <Link
          to="/administrative"
          className="flex items-center gap-1 text-gray-500 hover:text-[#573FD1]"
        >
          <ChevronLeft size={16} />
          <span>Dashboard</span>
        </Link>
        <span className="mx-1 shrink-0 text-gray-400">&gt;</span>
        <span className="truncate font-medium text-gray-800">{pageLabel}</span>
      </div>
    );
  };

  return (
    <header className="w-full shrink-0 border-b border-gray-200 bg-white">
      <div
        className={`grid min-h-[80px] w-full items-center gap-4 px-5 py-4 md:gap-6 md:px-8 ${
          isDashboard
            ? "grid-cols-[1fr_auto_auto]"
            : "grid-cols-[minmax(0,60%)_1fr_auto]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3 md:gap-5">
          {isBreadcrumbPage && (
            <div className="max-w-[14rem] shrink-0">{renderBreadcrumbs()}</div>
          )}
          {!hideHeaderSearch && (
            <div
              className={
                isDashboard ? "w-full max-w-md" : "min-w-[16rem] flex-1"
              }
            >
              <HeaderPatientSearch />
            </div>
          )}
        </div>

        <div
          className={`px-2 ${isDashboard ? "flex justify-center" : "justify-self-center"}`}
        >
          <Clock />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-4 md:gap-6">
          <AppGridMenu />
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
