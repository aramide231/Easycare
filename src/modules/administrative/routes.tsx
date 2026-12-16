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
const HelpDeskQueue = lazy(() => import("@/pages/staff/HelpDeskRecords"));

const CarePrograms = lazy(() => import("@/pages/visits/CarePrograms").then(({ CareProgramsPage }) => ({ default: CareProgramsPage })));
const Admissions = lazy(() => import("@/pages/visits/Admissions").then(({ AdmissionsPage }) => ({ default: AdmissionsPage })));
const StockDocuments = lazy(() => import("@pharmacy/pages/components/StockWorkspace").then(({ StockDocuments }) => ({ default: StockDocuments })));
const StockInventory = lazy(() => import("@pharmacy/pages/components/StockWorkspace").then(({ StockInventory }) => ({ default: StockInventory })));
const MedicationRecords = lazy(() => import("@pharmacy/pages/components/MedicationReturns").then(({ VisitMedicationRecords }) => ({ default: VisitMedicationRecords })));
const InvestigationsReport = lazy(() => import("@/pages/diagnostics/saved/InvestigationLists").then(({ InvestigationsReport }) => ({ default: InvestigationsReport })));
const NursingReports = lazy(() => import("@/pages/nurse/reports/report-writing/SavedNursingReports"));
const FinancialCatalog = lazy(() => import("@/pages/financial/SavedFinancialCatalog"));
const PatientLedger = lazy(() => import("@/pages/financial/SavedPatientLedger"));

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
      {!IS_DEMO && <Route path="help-desk" element={<HelpDeskQueue />} />}
      <Route path="departments" element={<AdminDepartments />} />
      <Route path="permissions" element={<AdminPermissions />} />

      {/* Perform Action */}
      <Route path="setup-services" element={IS_DEMO ? <AdminSetupServices /> : <FinancialCatalog initialKind="services" manageServices />} />
      <Route path="set-reminder" element={<AdminSetReminder />} />

      {/* User Account */}
      <Route path="user-account" element={<AdminUserAccount />} />

      {/* Reports */}
      <Route path="ante-natal-logs" element={IS_DEMO ? <AdminAnteNatalLogs /> : <CarePrograms initialType="antenatal" reportTitle="Ante Natal Logs" />} />
      <Route path="child-birth-logs" element={IS_DEMO ? <AdminChildBirthLogs /> : <CarePrograms initialType="delivery" reportTitle="Child Birth Logs" />} />
      <Route path="post-natal-logs" element={IS_DEMO ? <AdminPostNatalLogs /> : <CarePrograms initialType="postnatal" reportTitle="Post Natal Logs" />} />
      <Route path="family-planning-logs" element={IS_DEMO ? <AdminFamilyPlanningLogs /> : <CarePrograms initialType="family_planning" reportTitle="Family Planning Logs" />} />
      <Route path="immunization-logs" element={IS_DEMO ? <AdminImmunizationLogs /> : <CarePrograms initialType="immunization" reportTitle="Immunization Logs" />} />
      <Route path="doctor-logs" element={IS_DEMO ? <AdminDoctorLogs /> : <SavedVisitationLog completedOnly />} />
      <Route path="report-writing-logs" element={IS_DEMO ? <AdminReportWritingLogs /> : <NursingReports readOnly />} />
      <Route path="requisition-logs" element={IS_DEMO ? <AdminRequisitionLogs /> : <StockDocuments key="requisition" title="Requisition Logs" fixedKind="requisition" readOnly />} />
      <Route path="registration-logs" element={IS_DEMO ? <AdminRegistrationLogs /> : <SavedRegistrationLog />} />
      <Route path="ins-registration-logs" element={IS_DEMO ? <AdminInsRegistrationLogs /> : <PatientLedger title="Insurance Registration Logs" mode="insurance" insurer readOnly />} />
      <Route path="visitation-logs" element={IS_DEMO ? <AdminVisitationLogs /> : <SavedVisitationLog />} />
      <Route path="admission-logs" element={IS_DEMO ? <AdminAdmissionLogs /> : <Admissions reportTitle="Admission Logs" />} />
      <Route path="discharge-logs" element={IS_DEMO ? <AdminDischargeLogs /> : <Admissions key="discharges" reportTitle="Discharge Logs" initialStatus="discharged" />} />
      <Route path="investigations-logs" element={IS_DEMO ? <AdminInvestigationsLogs /> : <InvestigationsReport />} />
      <Route path="dispensed-med-logs" element={IS_DEMO ? <AdminDispensedMedLogs /> : <MedicationRecords key="dispensed" issuesOnly />} />
      <Route path="purchase-logs" element={IS_DEMO ? <AdminPurchaseLogs /> : <StockDocuments key="purchase" title="Purchase Logs" fixedKind="receipt" postedOnly />} />
      <Route path="inventory" element={IS_DEMO ? <AdminInventory /> : <StockInventory title="Inventory" />} />
      <Route path="main-store-logs" element={IS_DEMO ? <AdminMainStoreLogs /> : <StockInventory key="main-store" title="Main Store Logs" kind="main" movements />} />
      <Route path="request-logs" element={IS_DEMO ? <AdminRequestLogs /> : <StockDocuments key="request" title="Request Logs" fixedKind="requisition" readOnly />} />
      <Route path="return-logs" element={IS_DEMO ? <AdminReturnLogs /> : <MedicationRecords key="returns" ledger />} />
    </Route>
  );
}

export { AdministrativeLayout };
