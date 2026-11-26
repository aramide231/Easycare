import type { ElementType } from "react";
import {
  Home,
  Hospital,
  CalendarDays,
  TrendingUp,
  TrendingDown,
  ClipboardList,
  Receipt,
  FileText,
  CreditCard,
  ShieldAlert,
  UserX,
} from "lucide-react";
import {
  AddAlertIcon,
  DashboardLayoutIcon,
  GridMenuIcon,
  ReceiptIcon,
} from "@finance/svgs/svg";

export type NavItem = {
  label: string;
  icon: ElementType<{ className?: string; strokeWidth?: string | number }>;
  link: string;
};

// ── Charts ────────────────────────────────────────────────────────────────────
export const CHARTS: NavItem[] = [
  { label: "Revenue Chart", icon: TrendingUp, link: "/finance" },
  {
    label: "Expenditure Chart",
    icon: TrendingDown,
    link: "/finance/expenditure-chart",
  },
];

// ── Finance Management ────────────────────────────────────────────────────────
export const FINANCE_MANAGEMENT: NavItem[] = [
  {
    label: "Account Review",
    icon: ClipboardList,
    link: "/finance/account-review",
  },
  {
    label: "Bill Summary",
    icon: ReceiptIcon,
    link: "/finance/bill-summary",
  },
  {
    label: "Claims Processor",
    icon: FileText,
    link: "/finance/claims-processor",
  },
  {
    label: "Defaulter's List",
    icon: UserX,
    link: "/finance/defaulters-list",
  },
];

// ── Patient Management ────────────────────────────────────────────────────────
export const PATIENT_MANAGEMENT: NavItem[] = [
  { label: "Admission", icon: Hospital, link: "/finance/admission" },
  {
    label: "Available Ward",
    icon: GridMenuIcon,
    link: "/finance/available-ward",
  },
  { label: "Discharge", icon: Home, link: "/finance/discharge" },
];

// ── Perform Action ────────────────────────────────────────────────────────────
export const PERFORM_ACTION: NavItem[] = [
  {
    label: "Service List",
    icon: CalendarDays,
    link: "/finance/service-list",
  },
  {
    label: "Set Reminder",
    icon: AddAlertIcon,
    link: "/finance/reminder",
  },
];

// ── Reports ───────────────────────────────────────────────────────────────────
export const REPORTS: NavItem[] = [
  {
    label: "Expenditure Logs",
    icon: TrendingDown,
    link: "/finance/expenditure-logs",
  },
  {
    label: "Invoice Logs",
    icon: DashboardLayoutIcon,
    link: "/finance/invoice-logs",
  },
  {
    label: "Receipt Logs",
    icon: Receipt,
    link: "/finance/receipt-logs",
  },
  {
    label: "Revenue Logs",
    icon: TrendingUp,
    link: "/finance/revenue-logs",
  },
  {
    label: "Payment History Logs",
    icon: CreditCard,
    link: "/finance/payment-history-logs",
  },
  {
    label: "Pre. Authorization Logs",
    icon: ShieldAlert,
    link: "/finance/pre-authorization-logs",
  },
];
