export const ROLE_HOME_PATHS: Record<string, string> = {
  frontdesk: "/frontdesk",
  nurse: "/nurse/dashboard",
  doctor: "/doctor",
  admin: "/admin",
  hmo: "/hmo/dashboard",
  finance: "/finance",
  administrative: "/administrative",
  pharmacy: "/pharmacy",
  diagnostics: "/diagnostics",
  laboratory: "/diagnostics",
  "diagnostics-and-radiologist": "/diagnostics-and-radiologist",
};

export function getRoleHomePath(role: string): string {
  return ROLE_HOME_PATHS[role] ?? "/access-pending";
}

export const AUTH_SIGNIN_PATH = "/auth?tab=signin";

/** Finance and HMO staff open patient accounts through the basic view, without access to the patient record. */
export const canBillPatients = (permissions: readonly string[]) =>
  permissions.includes("billing.view") && (permissions.includes("patients.view") || permissions.includes("billing.patients.view"));

export const canBillVisits = (permissions: readonly string[]) => permissions.includes("encounters.view") || permissions.includes("billing.patients.view");

export const hasFinanceWorkspace = (permissions: readonly string[]) => permissions.includes("billing.catalog.view") || canBillPatients(permissions);

export const hasHmoWorkspace = (permissions: readonly string[]) =>
  permissions.includes("hmo.catalog.view") || (permissions.includes("hmo.view") && hasFinanceWorkspace(permissions));

const visitRead = ["patients.view", "encounters.view"];
const careRead = [...visitRead, "care.view"];
const admissionRead = [...visitRead, "admissions.view"];
const medicationRead = [...visitRead, "prescriptions.view", "medications.view"];
const stockRead = ["stock.view"];
const administrativeReports = new Map<string, readonly string[]>([
  ["setup-services", ["billing.catalog.view"]],
  ["ante-natal-logs", careRead],
  ["child-birth-logs", careRead],
  ["post-natal-logs", careRead],
  ["family-planning-logs", careRead],
  ["immunization-logs", careRead],
  ["doctor-logs", visitRead],
  ["report-writing-logs", [...visitRead, "clinical.view"]],
  ["requisition-logs", stockRead],
  ["admission-logs", admissionRead],
  ["discharge-logs", admissionRead],
  ["investigations-logs", [...visitRead, "investigations.view"]],
  ["dispensed-med-logs", medicationRead],
  ["purchase-logs", stockRead],
  ["inventory", stockRead],
  ["main-store-logs", stockRead],
  ["request-logs", stockRead],
  ["return-logs", medicationRead],
]);

export function isModuleAllowed(
  pathname: string,
  roles: string[],
  permissions: string[] = [],
  demo = false,
): boolean {
  const module = pathname.split("/")[1];
  if (!demo && module === "pharmacy" && pathname.split("/")[2] === "catalog") return permissions.includes("stock.catalog.view");
  if (module === "appointments")
    return permissions.includes("appointments.view");
  if (module === "visits")
    return (
      permissions.includes("encounters.view") &&
      permissions.includes("patients.view")
    );
  if (module === "patients") return permissions.includes("patients.view");
  if (!demo && module === "finance") return roles.includes("finance") || hasFinanceWorkspace(permissions);
  if (!demo && module === "hmo") return roles.includes("hmo") || hasHmoWorkspace(permissions);
  if (module === "administrative") {
    const section = pathname.split("/")[2];
    const staffDirectory = ["staff.manage", "staff.view_any", "staff.view_department"];
    if (section === "user-account") return permissions.includes("staff.manage");
    if (demo) return roles.includes("administrative");
    if (section === "all-staffs" || section === "active-staffs") {
      return staffDirectory.some((permission) => permissions.includes(permission));
    }
    if (section === "departments") return permissions.includes("reference-data.view");
    if (section === "permissions") return permissions.includes("authorization.view");
    if (section === "notifications") return permissions.includes("notifications.view");
    if (section === "attendance" || section === "help-desk") return permissions.includes("staff.manage");
    if (section === "set-reminder") return permissions.includes("reminders.view");
    if (section === "registration-logs") return permissions.includes("patients.view");
    if (section === "visitation-logs") {
      return permissions.includes("patients.view") && permissions.includes("encounters.view");
    }
    if (section === "ins-registration-logs") return canBillPatients(permissions) && permissions.includes("hmo.view");
    const reportGrants = administrativeReports.get(section);
    if (reportGrants) return reportGrants.every((permission) => permissions.includes(permission));
    if (!section || section === "dashboard") {
      return roles.includes("administrative") || roles.includes("admin");
    }
  }
  if (module === "admin") {
    const section = pathname.split("/")[2];
    if (section === "files") return permissions.includes("files.view_own");
    if (section === "audit") return permissions.includes("audit.view");
    if (section === "users") return permissions.includes("staff.manage");
    if (section === "wards") return permissions.includes("locations.view");
    return (
      permissions.includes("staff.manage") ||
      permissions.includes("audit.view") ||
      permissions.includes("files.view_own")
    );
  }
  if (["diagnostics", "diagnostics-and-radiologist"].includes(module)) {
    return roles.some((role) =>
      ["diagnostics", "laboratory", "diagnostics-and-radiologist"].includes(
        role,
      ),
    );
  }
  return !(module in ROLE_HOME_PATHS) || roles.includes(module);
}

/** Prefer the module in the URL so preview/demo navigation stays in the right area. */
export function getActiveModuleRole(
  pathname: string,
  userRole?: string | null,
): string {
  if (pathname.startsWith("/doctor")) return "doctor";
  if (pathname.startsWith("/nurse")) return "nurse";
  if (pathname.startsWith("/frontdesk")) return "frontdesk";
  if (pathname.startsWith("/hmo")) return "hmo";
  if (pathname.startsWith("/finance")) return "finance";
  if (pathname.startsWith("/administrative")) return "administrative";
  if (pathname.startsWith("/pharmacy")) return "pharmacy";
  if (pathname.startsWith("/diagnostics-and-radiologist"))
    return "diagnostics-and-radiologist";
  if (pathname.startsWith("/diagnostics")) return "diagnostics";
  if (pathname.startsWith("/admin")) return "admin";
  return userRole?.toLowerCase() || "staff";
}
