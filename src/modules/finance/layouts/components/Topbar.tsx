import { useLocation, Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import AppGridMenu from "@/components/header/AppGridMenu";
import HeaderPatientSearch from "@/components/header/HeaderPatientSearch";
import ProfileMenu from "@/components/header/ProfileMenu";
import Clock from "./Clock";

const breadcrumbPatterns = [
  /^\/finance\/expenditure-chart$/,
  /^\/finance\/account-review$/,
  /^\/finance\/bill-summary$/,
  /^\/finance\/claims-processor$/,
  /^\/finance\/defaulters-list$/,
  /^\/finance\/admission$/,
  /^\/finance\/available-ward$/,
  /^\/finance\/discharge$/,
  /^\/finance\/service-list$/,
  /^\/finance\/reminder$/,
  /^\/finance\/expenditure-logs$/,
  /^\/finance\/invoice-logs$/,
  /^\/finance\/receipt-logs$/,
  /^\/finance\/revenue-logs$/,
  /^\/finance\/payment-history-logs$/,
  /^\/finance\/pre-authorization-logs$/,
  /^\/finance\/patient-profile\/.+/,
];

const pageLabels: Record<string, string> = {
  "expenditure-chart": "Expenditure Chart",
  "account-review": "Account Review",
  "bill-summary": "Bill Summary",
  "claims-processor": "Claims Processor",
  "defaulters-list": "Defaulter's List",
  admission: "Admission",
  "available-ward": "Available Ward",
  discharge: "Discharge",
  "service-list": "Service List",
  reminder: "Set Reminder",
  "expenditure-logs": "Expenditure Logs",
  "invoice-logs": "Invoice Logs",
  "receipt-logs": "Receipt Logs",
  "revenue-logs": "Revenue Logs",
  "payment-history-logs": "Payment History Logs",
  "pre-authorization-logs": "Pre. Authorization Logs",
  "patient-profile": "Patient Profile",
};

// Which pages belong under a named section in the breadcrumb
const sectionLabel: Record<string, string> = {
  "account-review": "Finance Management",
  "bill-summary": "Finance Management",
  "claims-processor": "Finance Management",
  "defaulters-list": "Finance Management",
  admission: "Patient Management",
  "available-ward": "Patient Management",
  discharge: "Patient Management",
  "service-list": "Perform Action",
  reminder: "Perform Action",
  "expenditure-logs": "Reports",
  "invoice-logs": "Reports",
  "receipt-logs": "Reports",
  "revenue-logs": "Reports",
  "payment-history-logs": "Reports",
  "pre-authorization-logs": "Reports",
};

const hideSearchOn = new Set([
  "/finance/admission",
  "/finance/discharge",
  "/finance/reminder",
]);

const Topbar = () => {
  const location = useLocation();

  const isBreadcrumbPage = breadcrumbPatterns.some((pattern) =>
    pattern.test(location.pathname),
  );

  const isDashboard =
    location.pathname === "/finance" ||
    location.pathname === "/finance/revenue-chart";

  const isPatientProfilePage = /^\/finance\/patient-profile\/.+/.test(
    location.pathname,
  );

  const hideHeaderSearch =
    hideSearchOn.has(location.pathname) || isPatientProfilePage;

  const renderBreadcrumbs = () => {
    const segments = location.pathname.split("/").filter(Boolean);
    const segment = segments[1];
    if (!segment) return null;

    const pageLabel =
      segment === "patient-profile"
        ? pageLabels["patient-profile"]
        : pageLabels[segment];
    if (!pageLabel) return null;

    const section = sectionLabel[segment];

    if (section) {
      return (
        <div className="flex h-10 min-w-0 items-center gap-2 text-base tracking-[-0.32px]">
          <span className="text-[#A5A5A5]">{section}</span>
          <span className="text-[#A5A5A5]">&gt;</span>
          <span className="font-normal text-black">{pageLabel}</span>
        </div>
      );
    }

    return (
      <div className="flex h-10 min-w-0 items-center gap-1 text-sm text-gray-500">
        <Link
          to="/finance"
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

        <div className={`px-2 ${isDashboard ? "flex justify-center" : "justify-self-center"}`}>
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
