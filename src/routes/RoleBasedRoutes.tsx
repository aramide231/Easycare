import { IS_DEMO } from "@/config/dataSource";
// routes/RoleBasedRoutes.tsx
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { FrontdeskRoutes, FrontdeskLayout } from "@/modules/frontdesk";
import { HmoRoutes } from "@/modules/hmo";
import { FinanceRoutes } from "@/modules/finance";
import { AdministrativeRoutes } from "@/modules/administrative";
import { PharmacyRoutes } from "@/modules/pharmacy";
import { DiagnosticsRadiologistRoutes } from "@/pages/diagnostics-and-radiologist/routes";
import NurseLayout from "../layouts/NurseLayout";
import DoctorLayout from "../layouts/DoctorLayout";
import DiagnosticsLayout from "../layouts/DiagnosticsLayout";
import AdminLayout from "../layouts/AdminLayout";

import ComingSoonPage from "@/components/ui/ComingSoonPage";
import Notifications from "@frontdesk/pages/notifications/Notifications";
import ReminderPage from "@frontdesk/pages/set-reminder/ReminderPage";

// import Nurse component
import PatientRecordScope from "@/pages/doctor/patientProfile/components/PatientRecordScope";
import NurseDashboard from "@/pages/nurse/dashboard/Dashboard";
import SavedNurseDashboard from "@/pages/nurse/dashboard/SavedNurseDashboard";
import NursePatientProfile from "@/pages/nurse/patient-profile/PatientProfile";
import NursePreviousRecords from "@/pages/nurse/patient-profile/PreviousPatientRecords";
import NurseFlagProfile from "@/pages/nurse/patient-profile/flag-profile/FlagProfile";
import NurseAdmission from "@/pages/nurse/patient-management/admission/Admission";
import NurseAvailableWard from "@/pages/nurse/patient-management/available-ward/AvailableWard";
import NurseDischarge from "@/pages/nurse/patient-management/discharge/Discharge";
import NurseAdmissionReport from "@/pages/nurse/reports/admission/AdmissionReport";
import NurseDischargeReport from "@/pages/nurse/reports/discharge/DischargeReport";
import NurseChildBirthReport from "@/pages/nurse/reports/child-birth/ChildBirthReport";
import NurseAnteNatalReport from "@/pages/nurse/reports/ante-natal/AnteNatalReport";
import NursePostNatalReport from "@/pages/nurse/reports/post-natal/PostNatalReport";
import NurseFamilyPlanningReport from "@/pages/nurse/reports/family-planning/FamilyPlanningReport";
import NurseImmunizationReport from "@/pages/nurse/reports/immunization/ImmunizationReport";
import NurseDispensedDrugsReport from "@/pages/nurse/reports/dispensed-drugs/DispensedDrugsReport";
import NurseMakeRequest from "@/pages/nurse/perform-action/make-request/MakeRequest";
import NurseSetReminder from "@/pages/nurse/perform-action/set-reminder/SetReminder";
import NurseReportWriting from "@/pages/nurse/reports/report-writing/ReportWriting";
import SavedNursingReports from "@/pages/nurse/reports/report-writing/SavedNursingReports";
import { VisitMedicationRecords } from "@pharmacy/pages/components/MedicationReturns";
import { StockDocuments } from "@pharmacy/pages/components/StockWorkspace";
import SavedNotifications from "@administrative/pages/notifications/SavedNotifications";
import SavedReminders from "@administrative/pages/perform-action/set-reminder/SavedReminders";
import ClinicalRequests from "@/pages/shared/ClinicalRequests";
import VisitInvestigations, { SavedDiagnosticsList } from "@/pages/diagnostics/saved/InvestigationLists";
import SavedInvestigation from "@/pages/diagnostics/saved/SavedInvestigation";
import NurseRequisition from "@/pages/nurse/reports/requisition/Requisition";
import PreviousPatientRecords from "@/pages/shared/previousPatientRecords/PreviousPatientRecords";

// import doctors (clinician) component from EasyCare-Aramide
import DoctorDashboard from "@/pages/doctor/dashboard/DoctorDashboard";
import DoctorNotification from "@/pages/doctor/notifications/DoctorNotifications";
import DoctorPatientProfile from "@/pages/doctor/patientProfile/PatientProfile";
import DoctorAccountSettings from "@/pages/doctor/account/AccountSettings";
import DoctorYourProfile from "@/pages/doctor/account/YourProfile";
import DoctorFlagProfile from "@/pages/doctor/flag-profile/DoctorFlagProfile";
import DoctorAdmission from "@/pages/doctor/admission/Admission";
import DoctorDischarge from "@/pages/doctor/discharge/Discharge";
import DoctorAdmissionReport from "@/pages/doctor/reports/AdmissionReport";
import DoctorAnteNatalReport from "@/pages/doctor/reports/AnteNatalReport";
import DoctorChildBirthReport from "@/pages/doctor/reports/ChildBirthReport";
import DoctorDischargeReport from "@/pages/doctor/reports/DischargeReport";
import DoctorFamilyPlanningReport from "@/pages/doctor/reports/FamilyPlanningReport";
import DoctorImmunizationReport from "@/pages/doctor/reports/ImmunizationReport";
import DoctorLogsReport from "@/pages/doctor/reports/DoctorLogsReport";
import DoctorPostNatalReport from "@/pages/doctor/reports/PostNatalReport";
import DoctorPreviousPatientRecords from "@/pages/doctor/previousPatientRecords/PreviousPatientRecords";
import DoctorRegistrationReport from "@/pages/doctor/reports/RegistrationReport";
import DoctorMakeRequest from "@/pages/nurse/makeRequest/MakeRequest";

// import Diagnostics / Laboratory component from EasyCare-Aramide
import DiagnosticsDashboard from "@/pages/diagnostics/dashboard/DiagnosticsDashboard";
import DiagnosticsNotifications from "@/pages/diagnostics/notifications/DiagnosticsNotifications";
import VisitationLog from "@/pages/diagnostics/visitation/VisitationLog";
import MakeRequest from "@/pages/diagnostics/make-request/MakeRequest";
import DiagnosticsSetReminder from "@/pages/diagnostics/set-reminder/SetReminder";
import InvestigativeList from "@/pages/diagnostics/investigative-list/InvestigativeList";
import DiagnosticsRequestLogs from "@/pages/diagnostics/request-logs/RequestLogs";
import InvestigationLogs from "@/pages/diagnostics/investigation-logs/InvestigationLogs";
import InvestigationProfile from "@/pages/diagnostics/investigation-profile/InvestigationProfile";
import DiagnosticsPatientProfile from "@/pages/diagnostics/patient-profile/DiagnosticsPatientProfile";
import DiagnosticsPreviousPatientRecords from "@/pages/diagnostics/previous-patient-records/DiagnosticsPreviousPatientRecords";

import PatientWorkspace, {
  PatientRouteRedirect,
} from "@/components/patient/patientWorkspace";
import PatientRegistry from "@/pages/patients/PatientRegistry";
import PatientEditor from "@/pages/patients/PatientEditor";
import PatientProfile from "@/pages/patients/PatientProfile";
import PatientAccess from "@/pages/patients/PatientAccess";
import VisitWorkspace from "@/components/visits/visitWorkspace";
import Appointments from "@/pages/visits/Appointments";
import CreateBooking from "@/pages/visits/BookingForm";
import BookingDetail from "@/pages/visits/BookingDetail";
import VisitRegister from "@/pages/visits/VisitRegister";
import VisitDetail from "@/pages/visits/VisitDetail";
import VisitClinical from "@/pages/visits/VisitClinical";
import VisitMedication from "@/pages/visits/VisitMedication";
import VisitServices from "@/pages/visits/VisitServices";
import AdmissionDetail, { AdmissionsPage } from "@/pages/visits/Admissions";
import Wards from "@/pages/visits/Wards";
import CareProgramDetail, {
  CareProgramsPage,
} from "@/pages/visits/CarePrograms";
import WalkIn from "@/pages/visits/VisitForms";

import AdminDashboard from "@/pages/admin/dashboard/AdminDashboard";
import AuthenticationPage from "@/pages/auth/AuthenticationPage";
import PrivateFiles from "@/pages/admin/PrivateFiles";
import AuditHistory from "@/pages/admin/AuditHistory";
import StaffAdministration from "@/pages/admin/StaffAdministration";
import StaffAttendance from "@/pages/staff/StaffAttendance";
import ReportExports from "@/pages/exports/ReportExports";
import StaffRecovery from "@/pages/auth/components/StaffRecovery";
import { AuthGuard } from "@/components/guards/AuthGuard";
import { AUTH_SIGNIN_PATH, getRoleHomePath } from "@/lib/authRoutes";
import AccountAccess from "@/pages/auth/components/AccountAccess";
import PreviewEntry from "@/pages/preview/PreviewEntry";

function AuthLoadingScreen() {
  return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <p className="animate-pulse text-lg font-semibold text-[#573FD1]">
        Loading...
      </p>
    </div>
  );
}

const RoleBasedRoutes = () => {
  const { user, loading, sessionError, retrySession } = useAuth();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (sessionError) {
    return (
      <main className="mx-auto max-w-lg p-10 text-center">
        <h1 className="text-xl font-bold">Unable to verify your session</h1>
        <p role="alert" className="my-4">
          Check your connection to the hospital server and try again.
        </p>
        <button
          className="rounded bg-purple-700 px-5 py-3 text-white"
          onClick={() => void retrySession()}
        >
          Retry connection
        </button>
      </main>
    );
  }

  const homePath = user ? getRoleHomePath(user.userRole) : AUTH_SIGNIN_PATH;

  return (
    <Routes>
      <Route path="/" element={<Navigate to={homePath} replace />} />
      <Route path="/admin/login" element={user
        ? <Navigate to={user.permissions?.includes("staff.manage") ? "/admin/users" : homePath} replace />
        : <AuthenticationPage adminLogin />} />

      <Route
        path="/auth"
        element={
          user ? <Navigate to={homePath} replace /> : <AuthenticationPage />
        }
      />
      <Route
        path="/auth/verification"
        element={<Navigate to={homePath} replace />}
      />
      <Route path="/forgot-password" element={<StaffRecovery />} />

      <Route element={<AuthGuard />}>
        {!IS_DEMO && <Route path="/staff-attendance" element={<StaffAttendance />} />}
        {!IS_DEMO && <Route path="/report-exports" element={<ReportExports />} />}
        <Route path="/access-pending" element={<AccountAccess />} />
        <Route path="/modules" element={<PreviewEntry />} />
        <Route path="/patients" element={<PatientWorkspace />}>
          <Route index element={<PatientRegistry />} />
          <Route path="register" element={<PatientEditor />} />
          <Route path="access" element={<PatientAccess />} />
          <Route path=":id" element={<PatientProfile />} />
          <Route path=":id/edit" element={<PatientEditor editing />} />
          <Route path=":id/history" element={<PatientProfile historyOnly />} />
        </Route>

        <Route element={<VisitWorkspace />}>
          <Route path="/admissions" element={<AdmissionsPage />} />
          <Route path="/admissions/:id" element={<AdmissionDetail />} />
          <Route path="/wards" element={<Wards />} />
          <Route path="/care-programs" element={<CareProgramsPage />} />
          <Route path="/care-programs/:id" element={<CareProgramDetail />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/appointments/new" element={<CreateBooking />} />
          <Route path="/appointments/:id" element={<BookingDetail />} />
          <Route path="/visits" element={<VisitRegister />} />
          <Route path="/visits/new" element={<WalkIn />} />
          <Route path="/visits/:id" element={<VisitDetail />} />
          <Route path="/visits/:id/clinical" element={<VisitClinical />} />
          {!IS_DEMO && <Route path="/visits/:id/services" element={<VisitServices />} />}
          {!IS_DEMO && <Route path="/visits/:id/medication" element={<VisitMedication />} />}
          {!IS_DEMO && <Route path="/visits/:id/investigations" element={<VisitInvestigations />} />}
          {!IS_DEMO && <Route path="/investigations" element={<SavedDiagnosticsList key="queue" mode="queue" />} />}
          {!IS_DEMO && <Route path="/investigations/orders/:orderId/items/:itemId" element={<SavedInvestigation />} />}
        </Route>

        {/* Frontdesk — available for preview without login */}
        {FrontdeskRoutes()}

        {/* Frontdesk additional routes */}
        <Route path="/frontdesk" element={<FrontdeskLayout />}>
          <Route
            path="previous-patient-records/:patientId"
            element={
              IS_DEMO ? (
                <PreviousPatientRecords />
              ) : (
                <PatientRouteRedirect suffix="/history" />
              )
            }
          />
        </Route>

        {/* HMO — available for preview without login */}
        {HmoRoutes()}

        {/* Finance (Cashier) — available for preview without login */}
        {FinanceRoutes()}

        {/* Administrative — available for preview without login */}
        {AdministrativeRoutes()}

        {/* Pharmacy — available for preview without login */}
        {PharmacyRoutes()}

        {/* Diagnostics & Radiologist — available for preview without login */}
        {DiagnosticsRadiologistRoutes()}

        {/* Nurse */}
        <Route path="/nurse" element={<NurseLayout />}>
          <Route index element={IS_DEMO ? <NurseDashboard /> : <SavedNurseDashboard />} />
          <Route path="dashboard" element={IS_DEMO ? <NurseDashboard /> : <SavedNurseDashboard />} />
          <Route path="notifications" element={IS_DEMO ? <Notifications /> : <SavedNotifications />} />
          <Route
            path="admission"
            element={IS_DEMO ? <NurseAdmission /> : <AdmissionsPage />}
          />
          <Route
            path="available-ward"
            element={IS_DEMO ? <NurseAvailableWard /> : <Wards />}
          />
          <Route
            path="discharge"
            element={
              IS_DEMO ? (
                <NurseDischarge />
              ) : (
                <AdmissionsPage initialStatus="discharged" />
              )
            }
          />
          <Route path="make-request" element={IS_DEMO ? <NurseMakeRequest /> : <ClinicalRequests role="nurse" />} />
          <Route path="reminder" element={IS_DEMO ? <NurseSetReminder /> : <SavedReminders />} />
          <Route
            path="reports/admission"
            element={IS_DEMO ? <NurseAdmissionReport /> : <AdmissionsPage />}
          />
          <Route
            path="reports/discharge"
            element={
              IS_DEMO ? (
                <NurseDischargeReport />
              ) : (
                <AdmissionsPage initialStatus="discharged" />
              )
            }
          />
          <Route
            path="child-birth"
            element={
              IS_DEMO ? (
                <NurseChildBirthReport />
              ) : (
                <CareProgramsPage initialType="delivery" />
              )
            }
          />
          <Route
            path="ante-natal"
            element={
              IS_DEMO ? (
                <NurseAnteNatalReport />
              ) : (
                <CareProgramsPage initialType="antenatal" />
              )
            }
          />
          <Route
            path="post-natal"
            element={
              IS_DEMO ? (
                <NursePostNatalReport />
              ) : (
                <CareProgramsPage initialType="postnatal" />
              )
            }
          />
          <Route
            path="family-planning"
            element={
              IS_DEMO ? (
                <NurseFamilyPlanningReport />
              ) : (
                <CareProgramsPage initialType="family_planning" />
              )
            }
          />
          <Route
            path="immunization"
            element={
              IS_DEMO ? (
                <NurseImmunizationReport />
              ) : (
                <CareProgramsPage initialType="immunization" />
              )
            }
          />
          <Route
            path="dispensed-drugs"
            element={IS_DEMO ? <NurseDispensedDrugsReport /> : <VisitMedicationRecords nursing />}
          />
          <Route path="report-writing" element={IS_DEMO ? <NurseReportWriting /> : <SavedNursingReports />} />
          <Route path="requisition" element={IS_DEMO ? <NurseRequisition /> : <StockDocuments title="Requisition" fixedKind="requisition" />} />
          <Route
            path="patient-profile/:id"
            element={
              IS_DEMO ? <PatientRecordScope>
                <NursePatientProfile />
              </PatientRecordScope> : <PatientRouteRedirect />
            }
          />
          <Route path="flag-profile/:id" element={IS_DEMO ? <NurseFlagProfile /> : <PatientRouteRedirect />} />
          <Route
            path="previous-patient-records/:patientId"
            element={IS_DEMO ? <NursePreviousRecords /> : <PatientRouteRedirect suffix="/history" />}
          />
        </Route>

        {/* Doctor (Clinician) — hooked up from EasyCare-Aramide */}
        <Route path="/doctor" element={<DoctorLayout />}>
          <Route index element={<DoctorDashboard />} />
          <Route
            path="visits"
            element={<VisitRegister initialQueues mineOnly />}
          />
          <Route path="notifications-doctor" element={IS_DEMO ? <DoctorNotification /> : <SavedNotifications />} />
          <Route
            path="patient-profile/:id"
            element={
              IS_DEMO ? (
                <PatientRecordScope>
                  <DoctorPatientProfile />
                </PatientRecordScope>
              ) : (
                <PatientRouteRedirect />
              )
            }
          />
          <Route path="account" element={<DoctorAccountSettings />} />
          <Route path="account/profile" element={<DoctorYourProfile />} />
          <Route
            path="flag-profile/:id"
            element={IS_DEMO ? <DoctorFlagProfile /> : <PatientRouteRedirect />}
          />
          <Route
            path="previous-patient-records/:patientId"
            element={
              IS_DEMO ? (
                <DoctorPreviousPatientRecords />
              ) : (
                <PatientRouteRedirect suffix="/history" />
              )
            }
          />
          <Route
            path="admission"
            element={IS_DEMO ? <DoctorAdmission /> : <AdmissionsPage />}
          />
          <Route
            path="available-ward"
            element={IS_DEMO ? <NurseAvailableWard /> : <Wards />}
          />
          <Route
            path="dispensed-drugs"
            element={IS_DEMO ? <NurseDispensedDrugsReport /> : <VisitMedicationRecords issuesOnly />}
          />
          <Route
            path="discharge"
            element={
              IS_DEMO ? (
                <DoctorDischarge />
              ) : (
                <AdmissionsPage initialStatus="discharged" />
              )
            }
          />
          <Route path="make-request" element={IS_DEMO ? <DoctorMakeRequest /> : <ClinicalRequests role="doctor" />} />
          <Route path="set-reminder" element={IS_DEMO ? <ReminderPage /> : <SavedReminders />} />
          <Route
            path="reports/admission"
            element={IS_DEMO ? <DoctorAdmissionReport /> : <AdmissionsPage />}
          />
          <Route
            path="reports/discharge"
            element={
              IS_DEMO ? (
                <DoctorDischargeReport />
              ) : (
                <AdmissionsPage initialStatus="discharged" />
              )
            }
          />
          <Route path="doctor-logs" element={IS_DEMO ? <DoctorLogsReport /> : <VisitRegister completedOnly />} />
          <Route
            path="immunization"
            element={
              IS_DEMO ? (
                <DoctorImmunizationReport />
              ) : (
                <CareProgramsPage initialType="immunization" />
              )
            }
          />
          <Route
            path="ante-natal"
            element={
              IS_DEMO ? (
                <DoctorAnteNatalReport />
              ) : (
                <CareProgramsPage initialType="antenatal" />
              )
            }
          />
          <Route
            path="child-birth"
            element={
              IS_DEMO ? (
                <DoctorChildBirthReport />
              ) : (
                <CareProgramsPage initialType="delivery" />
              )
            }
          />
          <Route
            path="post-natal"
            element={
              IS_DEMO ? (
                <DoctorPostNatalReport />
              ) : (
                <CareProgramsPage initialType="postnatal" />
              )
            }
          />
          <Route
            path="registration-log"
            element={
              IS_DEMO ? <DoctorRegistrationReport /> : <PatientRegistry />
            }
          />
          <Route
            path="family-planning"
            element={
              IS_DEMO ? (
                <DoctorFamilyPlanningReport />
              ) : (
                <CareProgramsPage initialType="family_planning" />
              )
            }
          />
          <Route
            path="report-writing"
            element={IS_DEMO ? <ComingSoonPage title="Report Writing" /> : <SavedNursingReports />}
          />
          <Route
            path="requisition"
            element={IS_DEMO ? <ComingSoonPage title="Requisition" /> : <StockDocuments title="Requisition" fixedKind="requisition" />}
          />
        </Route>

        {/* Diagnostics / Laboratory — hooked up from EasyCare-Aramide */}
        <Route path="/diagnostics" element={<DiagnosticsLayout />}>
          <Route index element={<DiagnosticsDashboard />} />
          <Route path="notifications" element={IS_DEMO ? <DiagnosticsNotifications /> : <SavedNotifications />} />
          <Route path="visitation-logs" element={IS_DEMO ? <VisitationLog /> : <SavedDiagnosticsList key="queue" mode="queue" />} />
          <Route path="make-request" element={IS_DEMO ? <MakeRequest /> : <ClinicalRequests role="diagnostics" />} />
          <Route path="investigative-list" element={IS_DEMO ? <InvestigativeList /> : <SavedDiagnosticsList key="catalog" mode="catalog" />} />
          <Route path="set-reminder" element={IS_DEMO ? <DiagnosticsSetReminder /> : <SavedReminders />} />
          {!IS_DEMO && <Route path="requisition" element={<StockDocuments title="Department requisitions" fixedKind="requisition" />} />}
          <Route path="request-logs" element={IS_DEMO ? <DiagnosticsRequestLogs /> : <SavedDiagnosticsList key="orders" mode="orders" />} />
          <Route path="investigation-logs" element={IS_DEMO ? <InvestigationLogs /> : <SavedDiagnosticsList key="results" mode="results" />} />
          <Route
            path="patient-profile/:id"
            element={
              IS_DEMO ? <DiagnosticsPatientProfile /> : <PatientRouteRedirect />
            }
          />
          <Route
            path="previous-patient-records/:id"
            element={
              IS_DEMO ? (
                <DiagnosticsPreviousPatientRecords />
              ) : (
                <PatientRouteRedirect suffix="/history" />
              )
            }
          />
          <Route
            path="investigation-profile/:id"
            element={IS_DEMO ? <InvestigationProfile /> : <SavedInvestigation legacy />}
          />
        </Route>

        {/* Admin */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<StaffAdministration />} />
          <Route path="wards" element={<Wards embedded />} />
          <Route path="audit" element={<AuditHistory />} />
          <Route path="files" element={<PrivateFiles />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={homePath} replace />} />
    </Routes>
  );
};

export default RoleBasedRoutes;
