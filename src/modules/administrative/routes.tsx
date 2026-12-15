import { lazy } from "react";
import { Route } from "react-router-dom";
import { IS_DEMO } from "@/config/dataSource";

import AdministrativeLayout from "@administrative/layouts/AdministrativeLayout";

// Dashboard
const AdminDashboard = lazy(
  () => import("@administrative/pages/dashboard/Dashboard"),
);

// Active Staffs (from Dashboard → Staffs card)
const AdminActiveStaffs = lazy(
  () => import("@administrative/pages/active-staffs/ActiveStaffsPage"),
);

// Notifications (from Dashboard → Notifications card)
const AdminNotifications = lazy(
  () => import("@administrative/pages/notifications/NotificationsPage"),
);
const SavedNotifications = lazy(
  () => import("@administrative/pages/notifications/SavedNotifications"),
);
const SavedRegistrationLog = lazy(() => import("@/pages/patients/PatientRegistry"));
const SavedVisitationLog = lazy(() => import("@/pages/visits/VisitRegister"));

// Staff Management
const AdminAllStaffs = lazy(
  () => import("@administrative/pages/staff-management/all-staffs/AllStaffs"),
);
const AdminAttendance = lazy(
  () => import("@administrative/pages/staff-management/attendance/Attendance"),
);
const AdminDepartments = lazy(
  () =>
    import("@administrative/pages/staff-management/departments/Departments"),
);
const AdminPermissions = lazy(
  () =>
    import("@administrative/pages/staff-management/permissions/Permissions"),
);

// Perform Action
const AdminSetupServices = lazy(
  () =>
    import("@administrative/pages/perform-action/setup-services/SetupServices"),
);
const AdminSetReminder = lazy(
  () => import("@administrative/pages/perform-action/set-reminder/SetReminder"),
);

// User Account
const AdminUserAccount = lazy(
  () => import("@administrative/pages/user-account/UserAccount"),
);

// Reports
const AdminAnteNatalLogs = lazy(
  () => import("@administrative/pages/reports/ante-natal-logs/AnteNatalLogs"),
);
const AdminChildBirthLogs = lazy(
  () => import("@administrative/pages/reports/child-birth-logs/ChildBirthLogs"),
);
const AdminPostNatalLogs = lazy(
  () => import("@administrative/pages/reports/post-natal-logs/PostNatalLogs"),
);
const AdminFamilyPlanningLogs = lazy(
  () =>
    import("@administrative/pages/reports/family-planning-logs/FamilyPlanningLogs"),
);
const AdminImmunizationLogs = lazy(
  () =>
    import("@administrative/pages/reports/immunization-logs/ImmunizationLogs"),
);
const AdminDoctorLogs = lazy(
  () => import("@administrative/pages/reports/doctor-logs/DoctorLogs"),
);
const AdminReportWritingLogs = lazy(
  () =>
    import("@administrative/pages/reports/report-writing-logs/ReportWritingLogs"),
);
const AdminRequisitionLogs = lazy(
  () =>
    import("@administrative/pages/reports/requisition-logs/RequisitionLogs"),
);
const AdminRegistrationLogs = lazy(
  () =>
    import("@administrative/pages/reports/registration-logs/RegistrationLogs"),
);
const AdminInsRegistrationLogs = lazy(
  () =>
    import("@administrative/pages/reports/ins-registration-logs/InsRegistrationLogs"),
);
const AdminVisitationLogs = lazy(
  () => import("@administrative/pages/reports/visitation-logs/VisitationLogs"),
);
const AdminAdmissionLogs = lazy(
  () => import("@administrative/pages/reports/admission-logs/AdmissionLogs"),
);
const AdminDischargeLogs = lazy(
  () => import("@administrative/pages/reports/discharge-logs/DischargeLogs"),
);
const AdminInvestigationsLogs = lazy(
  () =>
    import("@administrative/pages/reports/investigations-logs/InvestigationsLogs"),
);
const AdminDispensedMedLogs = lazy(
  () =>
    import("@administrative/pages/reports/dispensed-med-logs/DispensedMedLogs"),
);
const AdminPurchaseLogs = lazy(
  () => import("@administrative/pages/reports/purchase-logs/PurchaseLogs"),
);
const AdminInventory = lazy(
  () => import("@administrative/pages/reports/inventory/Inventory"),
);
const AdminMainStoreLogs = lazy(
  () => import("@administrative/pages/reports/main-store-logs/MainStoreLogs"),
);
const AdminRequestLogs = lazy(
  () => import("@administrative/pages/reports/request-logs/RequestLogs"),
);
const AdminReturnLogs = lazy(
  () => import("@administrative/pages/reports/return-logs/ReturnLogs"),
);

/**
 * Administrative module routes — self-contained under /administrative.
 * Mount inside RoleBasedRoutes.
 */
export function AdministrativeRoutes() {
  return (
    <Route path="/administrative" element={<AdministrativeLayout />}>
      {/* Dashboard */}
      <Route index element={<AdminDashboard />} />
      <Route path="dashboard" element={<AdminDashboard />} />

      {/* Active Staffs — from Dashboard Staffs card */}
      <Route path="active-staffs" element={<AdminActiveStaffs />} />

      {/* Notifications — from Dashboard Notifications card */}
      <Route path="notifications" element={IS_DEMO ? <AdminNotifications /> : <SavedNotifications />} />

      {/* Staff Management */}
      <Route path="all-staffs" element={<AdminAllStaffs />} />
      <Route path="attendance" element={<AdminAttendance />} />
      <Route path="departments" element={<AdminDepartments />} />
      <Route path="permissions" element={<AdminPermissions />} />

      {/* Perform Action */}
      <Route path="setup-services" element={<AdminSetupServices />} />
      <Route path="set-reminder" element={<AdminSetReminder />} />

      {/* User Account */}
      <Route path="user-account" element={<AdminUserAccount />} />

      {/* Reports */}
      <Route path="ante-natal-logs" element={<AdminAnteNatalLogs />} />
      <Route path="child-birth-logs" element={<AdminChildBirthLogs />} />
      <Route path="post-natal-logs" element={<AdminPostNatalLogs />} />
      <Route
        path="family-planning-logs"
        element={<AdminFamilyPlanningLogs />}
      />
      <Route path="immunization-logs" element={<AdminImmunizationLogs />} />
      <Route path="doctor-logs" element={<AdminDoctorLogs />} />
      <Route path="report-writing-logs" element={<AdminReportWritingLogs />} />
      <Route path="requisition-logs" element={<AdminRequisitionLogs />} />
      <Route path="registration-logs" element={IS_DEMO ? <AdminRegistrationLogs /> : <SavedRegistrationLog />} />
      <Route
        path="ins-registration-logs"
        element={<AdminInsRegistrationLogs />}
      />
      <Route path="visitation-logs" element={IS_DEMO ? <AdminVisitationLogs /> : <SavedVisitationLog />} />
      <Route path="admission-logs" element={<AdminAdmissionLogs />} />
      <Route path="discharge-logs" element={<AdminDischargeLogs />} />
      <Route path="investigations-logs" element={<AdminInvestigationsLogs />} />
      <Route path="dispensed-med-logs" element={<AdminDispensedMedLogs />} />
      <Route path="purchase-logs" element={<AdminPurchaseLogs />} />
      <Route path="inventory" element={<AdminInventory />} />
      <Route path="main-store-logs" element={<AdminMainStoreLogs />} />
      <Route path="request-logs" element={<AdminRequestLogs />} />
      <Route path="return-logs" element={<AdminReturnLogs />} />
    </Route>
  );
}

export { AdministrativeLayout };
