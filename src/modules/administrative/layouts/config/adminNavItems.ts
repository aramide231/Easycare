import type { ElementType } from "react";
import { IS_DEMO } from "@/config/dataSource";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Building2,
  ShieldCheck,
  Settings,
  BellPlus,
  Baby,
  HeartPulse,
  Stethoscope,
  Syringe,
  FileText,
  ClipboardList,
  MessageSquare,
  UserPlus,
  IdCard,
  Eye,
  BedDouble,
  LogOut,
  FlaskConical,
  Pill,
  ShoppingCart,
  Package,
  Warehouse,
  ArrowDownToLine,
  ArrowUpFromLine,
} from "lucide-react";
import { FaBaby, FaLeaf } from "react-icons/fa";

export type NavItem = {
  label: string;
  icon: ElementType<{ className?: string; strokeWidth?: string | number }>;
  link: string;
};

// ── Main Menu ─────────────────────────────────────────────────────────────────
export const MAIN_MENU: NavItem[] = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    link: "/administrative",
  },
];

// ── Staff Management ──────────────────────────────────────────────────────────
export const STAFF_MANAGEMENT: NavItem[] = [
  {
    label: "All Staffs",
    icon: Users,
    link: "/administrative/all-staffs",
  },
  {
    label: "Attendance",
    icon: CalendarCheck,
    link: "/administrative/attendance",
  },
  ...(IS_DEMO ? [] : [{ label: "Help Desk", icon: MessageSquare, link: "/administrative/help-desk" }]),
  {
    label: "Department(s)",
    icon: Building2,
    link: "/administrative/departments",
  },
  {
    label: "Permission(s)",
    icon: ShieldCheck,
    link: "/administrative/permissions",
  },
];

// ── Perform Action ────────────────────────────────────────────────────────────
export const PERFORM_ACTION: NavItem[] = [
  {
    label: "Setup Services",
    icon: Settings,
    link: "/administrative/setup-services",
  },
  {
    label: "Set Reminder",
    icon: BellPlus,
    link: "/administrative/set-reminder",
  },
];

// ── Reports ───────────────────────────────────────────────────────────────────
export const REPORTS: NavItem[] = [
  {
    label: "Ante Natal Logs",
    icon: HeartPulse,
    link: "/administrative/ante-natal-logs",
  },
  {
    label: "Child Birth Logs",
    icon: Baby,
    link: "/administrative/child-birth-logs",
  },
  {
    label: "Post Natal Logs",
    icon: FaBaby,
    link: "/administrative/post-natal-logs",
  },
  {
    label: "Family Planning Logs",
    icon: FaLeaf,
    link: "/administrative/family-planning-logs",
  },
  {
    label: "Immunization Logs",
    icon: Syringe,
    link: "/administrative/immunization-logs",
  },
  {
    label: "Doctor Logs",
    icon: Stethoscope,
    link: "/administrative/doctor-logs",
  },
  {
    label: "Report Writing Logs",
    icon: FileText,
    link: "/administrative/report-writing-logs",
  },
  {
    label: "Requisition Logs",
    icon: ClipboardList,
    link: "/administrative/requisition-logs",
  },
  {
    label: "Registration Logs",
    icon: UserPlus,
    link: "/administrative/registration-logs",
  },
  {
    label: "Ins. Registration Logs",
    icon: IdCard,
    link: "/administrative/ins-registration-logs",
  },
  {
    label: "Visitation Logs",
    icon: Eye,
    link: "/administrative/visitation-logs",
  },
  {
    label: "Admission Logs",
    icon: BedDouble,
    link: "/administrative/admission-logs",
  },
  {
    label: "Discharge Logs",
    icon: LogOut,
    link: "/administrative/discharge-logs",
  },
  {
    label: "Investigations Logs",
    icon: FlaskConical,
    link: "/administrative/investigations-logs",
  },
  {
    label: "Dispensed Med. Logs",
    icon: Pill,
    link: "/administrative/dispensed-med-logs",
  },
  {
    label: "Purchase Logs",
    icon: ShoppingCart,
    link: "/administrative/purchase-logs",
  },
  {
    label: "Inventory",
    icon: Package,
    link: "/administrative/inventory",
  },
  {
    label: "Main Store Logs",
    icon: Warehouse,
    link: "/administrative/main-store-logs",
  },
  {
    label: "Request Logs",
    icon: ArrowDownToLine,
    link: "/administrative/request-logs",
  },
  {
    label: "Return Logs",
    icon: ArrowUpFromLine,
    link: "/administrative/return-logs",
  },
];
