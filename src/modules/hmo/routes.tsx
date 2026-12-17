import { IS_DEMO } from "@/config/dataSource";
import { PatientRouteRedirect } from "@/components/patient/patientWorkspace";
import { AdmissionsPage } from "@/pages/visits/Admissions";
import Wards from "@/pages/visits/Wards";
import { CareProgramsPage } from "@/pages/visits/CarePrograms";
import { lazy } from "react";
import { Route } from "react-router-dom";

import HmoLayout from "@hmo/layouts/HmoLayout";
import SavedPatientLedger from "@/pages/financial/SavedPatientLedger";
import SavedFinancialCatalog from "@/pages/financial/SavedFinancialCatalog";
import SavedFinancialReports from "@/pages/financial/SavedFinancialReports";
import SavedReminders from "@administrative/pages/perform-action/set-reminder/SavedReminders";
import SavedNotifications from "@administrative/pages/notifications/SavedNotifications";

const HmoDashboard = lazy(() => import("@hmo/pages/dashboard/Dashboard"));
const HmoNotifications = lazy(
  () => import("@hmo/pages/notifications/Notifications"),
);
const HmoRegistration = lazy(
  () => import("@hmo/pages/hmo-management/registration/Registration"),
);
const HmoAccountReview = lazy(
  () => import("@hmo/pages/hmo-management/account-review/AccountReview"),
);
const HmoBillSummary = lazy(
  () => import("@hmo/pages/hmo-management/bill-summary/BillSummary"),
);
const HmoClaimsProcessor = lazy(
  () => import("@hmo/pages/hmo-management/claims-processor/ClaimsProcessor"),
);
const HmoAdmission = lazy(
  () => import("@hmo/pages/patient-management/admission/Admission"),
);
const HmoAvailableWard = lazy(
  () => import("@hmo/pages/patient-management/available-ward/AvailableWard"),
);
const HmoDischarge = lazy(
  () => import("@hmo/pages/patient-management/discharge/Discharge"),
);
const HmoServiceList = lazy(
  () => import("@hmo/pages/perform-action/service-list/ServiceList"),
);
const HmoSetReminder = lazy(
  () => import("@hmo/pages/perform-action/set-reminder/SetReminder"),
);
const HmoAnteNatalLogs = lazy(
  () => import("@hmo/pages/reports/ante-natal-logs/AnteNatalLogs"),
);
const HmoChildBirthLogs = lazy(
  () => import("@hmo/pages/reports/child-birth-logs/ChildBirthLogs"),
);
const HmoDischargedLogs = lazy(
  () => import("@hmo/pages/reports/discharged-logs/DischargedLogs"),
);
const HmoAdmissionLogs = lazy(
  () => import("@hmo/pages/reports/admission-logs/AdmissionLogs"),
);
const HmoAdmissionBillLogs = lazy(
  () => import("@hmo/pages/reports/admission-bill-logs/AdmissionBillLogs"),
);
const HmoInsRegistrationLogs = lazy(
  () => import("@hmo/pages/reports/ins-registration-logs/InsRegistrationLogs"),
);
const HmoPreAuthorisationLogs = lazy(
  () =>
    import("@hmo/pages/reports/pre-authorisation-logs/PreAuthorisationLogs"),
);
const HmoPatientProfile = lazy(
  () => import("@hmo/pages/patient-profile/PatientProfile"),
);
const HmoFlagProfile = lazy(
  () => import("@hmo/pages/patient-profile/flag-profile/FlagProfile"),
);
const PreviousPatientRecords = lazy(
  () => import("@hmo/vendor/previous-records/PreviousPatientRecords"),
);

/**
 * HMO module routes — self-contained under /hmo.
 * Mount inside RoleBasedRoutes (preview-accessible like frontdesk).
 */
export function HmoRoutes() {
  return (
    <Route path="/hmo" element={<HmoLayout />}>
      <Route index element={IS_DEMO ? <HmoDashboard /> : <SavedFinancialReports mode="hmo" />} />
      <Route path="dashboard" element={IS_DEMO ? <HmoDashboard /> : <SavedFinancialReports mode="hmo" />} />
      <Route path="notifications" element={IS_DEMO ? <HmoNotifications /> : <SavedNotifications />} />
      <Route path="registration" element={IS_DEMO ? <HmoRegistration /> : <SavedFinancialCatalog key="registration" initialKind="providers" />} />
      <Route path="account-review" element={IS_DEMO ? <HmoAccountReview /> : <SavedPatientLedger insurer title="HMO Account Review" />} />
      <Route path="bill-summary" element={IS_DEMO ? <HmoBillSummary /> : <SavedPatientLedger insurer mode="invoices" title="HMO Bill Summary" />} />
      <Route path="claims-processor" element={IS_DEMO ? <HmoClaimsProcessor /> : <SavedPatientLedger insurer mode="claims" title="HMO Claims" />} />
      {!IS_DEMO && <>
        <Route path="coverages" element={<SavedPatientLedger insurer mode="coverages" title="Verified Coverages" />} />
        <Route path="remittances" element={<SavedFinancialCatalog key="remittances" initialKind="remittances" />} />
        <Route path="claim-decisions" element={<SavedPatientLedger insurer mode="decisions" title="Claim Decisions" />} />
        <Route path="settlement-allocations" element={<SavedPatientLedger insurer mode="allocations" title="Settlement Allocations" />} />
      </>}
      <Route
        path="admission"
        element={IS_DEMO ? <HmoAdmission /> : <AdmissionsPage />}
      />
      <Route
        path="available-ward"
        element={IS_DEMO ? <HmoAvailableWard /> : <Wards />}
      />
      <Route
        path="discharge"
        element={
          IS_DEMO ? (
            <HmoDischarge />
          ) : (
            <AdmissionsPage initialStatus="discharged" />
          )
        }
      />
      <Route path="service-list" element={IS_DEMO ? <HmoServiceList /> : <SavedFinancialCatalog key="tariffs" initialKind="imports" />} />
      <Route path="reminder" element={IS_DEMO ? <HmoSetReminder /> : <SavedReminders />} />
      <Route
        path="ante-natal-logs"
        element={
          IS_DEMO ? (
            <HmoAnteNatalLogs />
          ) : (
            <CareProgramsPage initialType="antenatal" />
          )
        }
      />
      <Route
        path="child-birth-logs"
        element={
          IS_DEMO ? (
            <HmoChildBirthLogs />
          ) : (
            <CareProgramsPage initialType="delivery" />
          )
        }
      />
      <Route
        path="discharged-logs"
        element={
          IS_DEMO ? (
            <HmoDischargedLogs />
          ) : (
            <AdmissionsPage initialStatus="discharged" />
          )
        }
      />
      <Route
        path="admission-logs"
        element={IS_DEMO ? <HmoAdmissionLogs /> : <AdmissionsPage />}
      />
      <Route
        path="admission-bill-logs"
        element={IS_DEMO ? <HmoAdmissionBillLogs /> : <SavedPatientLedger insurer mode="accommodation" title="Admission Billing Assessments" />}
      />
      <Route
        path="ins-registration-logs"
        element={IS_DEMO ? <HmoInsRegistrationLogs /> : <SavedPatientLedger insurer mode="insurance" title="Insurance Registration" />}
      />
      <Route
        path="pre-authorisation-logs"
        element={IS_DEMO ? <HmoPreAuthorisationLogs /> : <SavedPatientLedger insurer mode="preauthorizations" title="Pre-authorisation Logs" />}
      />
      <Route
        path="patient-profile/:id"
        element={IS_DEMO ? <HmoPatientProfile /> : <PatientRouteRedirect />}
      />
      <Route
        path="flag-profile/:id"
        element={IS_DEMO ? <HmoFlagProfile /> : <PatientRouteRedirect />}
      />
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
  );
}

export { HmoLayout };
