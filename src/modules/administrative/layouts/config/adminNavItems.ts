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
  FolderLock,
  History,
  UserCog,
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
    label: "Staff Directory",
    icon: Users,
    link: "/administrative/all-staffs",
  },
  ...(IS_DEMO ? [] : [
    { label: "Staff Accounts", icon: UserCog, link: "/admin/users" },
    { label: "User Account", icon: UserPlus, link: "/administrative/user-account" },
  ]),
  {
    label: "Attendance",
    icon: CalendarCheck,
    link: "/administrative/attendance",
  },
  ...(IS_DEMO ? [] : [{ label: "Help Desk", icon: MessageSquare, link: "/administrative/help-desk" }]),
  {
    label: "Departments",
    icon: Building2,
    link: "/administrative/departments",
  },
  {
    label: "Roles & Permissions",
    icon: ShieldCheck,
    link: "/administrative/permissions",
  },
];

// ── Facilities ────────────────────────────────────────────────────────────────
export const FACILITIES: NavItem[] = IS_DEMO ? [] : [
  { label: "Wards and Beds", icon: BedDouble, link: "/admin/wards" },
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

// ── System ────────────────────────────────────────────────────────────────────
export const SYSTEM: NavItem[] = IS_DEMO ? [] : [
  { label: "Audit History", icon: History, link: "/admin/audit" },
  { label: "My Files", icon: FolderLock, link: "/admin/files" },
];

export const NAV_SECTIONS: { title: string; items: NavItem[]; open: boolean }[] = [
  { title: "Main Menu", items: MAIN_MENU, open: true },
  { title: "Staff Management", items: STAFF_MANAGEMENT, open: true },
  { title: "Facilities", items: FACILITIES, open: true },
  { title: "System", items: SYSTEM, open: true },
  { title: "Perform Action", items: PERFORM_ACTION, open: false },
  { title: "Reports", items: REPORTS, open: false },
];

/** Pages opened from a dashboard card or the profile menu rather than their own section. */
const dashboardPages: Record<string, string> = {
  "/administrative/active-staffs": "Active Staff",
  "/administrative/notifications": "Notifications",
  "/administrative/user-account": "User Account",
};
const trim = (pathname: string) => pathname.replace(/\/+$/, "");

export function isNavActive(link: string, pathname: string): boolean {
  const path = trim(pathname);
  if (link === "/administrative") {
    return [link, link + "/dashboard", link + "/notifications", link + "/active-staffs"].includes(path);
  }
  return path === link || path.startsWith(link + "/");
}

export function adminBreadcrumb(pathname: string): { section: string | null; page: string } | null {
  for (const { title, items } of NAV_SECTIONS) {
    const item = items === MAIN_MENU ? undefined : items.find(({ link }) => isNavActive(link, pathname));
    if (item) return { section: title, page: item.label };
  }
  const page = dashboardPages[trim(pathname)];
  return page ? { section: null, page } : null;
}
