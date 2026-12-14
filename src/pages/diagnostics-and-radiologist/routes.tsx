import { IS_DEMO } from "@/config/dataSource";
import { PatientRouteRedirect } from "@/components/patient/patientWorkspace";
import { Route } from "react-router-dom";
import DiagnosticsRadiologistLayout from "./layout/DiagnosticsRadiologistLayout";
import Dashboard from "./dashboard/Dashboard";
import Notifications from "./notifications/Notifications";
import MakeRequest from "./make-request/MakeRequest";
import InvestigativeList from "./investigative-list/InvestigativeList";
import SetReminder from "./set-reminder/SetReminder";
import InvestigationLogs from "./investigation-logs/InvestigationLogs";
import RequestLogs from "./request-logs/RequestLogs";
import VisitationLog from "./visitation/VisitationLog";
import DiagnosticsPatientProfile from "./patient-profile/DiagnosticsPatientProfile";
import DiagnosticsPreviousPatientRecords from "./previous-patient-records/DiagnosticsPreviousPatientRecords";
import InvestigationProfile from "./investigation-profile/InvestigationProfile";
import SavedInvestigation from "@/pages/diagnostics/saved/SavedInvestigation";
import { SavedDiagnosticsList } from "@/pages/diagnostics/saved/InvestigationLists";
import SavedNotifications from "@administrative/pages/notifications/SavedNotifications";
import SavedReminders from "@administrative/pages/perform-action/set-reminder/SavedReminders";
import { StockDocuments } from "@pharmacy/pages/components/StockWorkspace";
import ClinicalRequests from "@/pages/shared/ClinicalRequests";

export function DiagnosticsRadiologistRoutes() {
  return (
    <Route
      path="/diagnostics-and-radiologist"
      element={<DiagnosticsRadiologistLayout />}
    >
      <Route index element={<Dashboard />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="notifications" element={IS_DEMO ? <Notifications /> : <SavedNotifications />} />
      <Route path="make-request" element={IS_DEMO ? <MakeRequest /> : <ClinicalRequests role="diagnostics-and-radiologist" />} />
      <Route path="investigations-list" element={IS_DEMO ? <InvestigativeList /> : <SavedDiagnosticsList key="catalog" mode="catalog" />} />
      <Route path="set-reminder" element={IS_DEMO ? <SetReminder /> : <SavedReminders />} />
      {!IS_DEMO && <Route path="requisition" element={<StockDocuments title="Department requisitions" fixedKind="requisition" />} />}
      <Route path="investigation-logs" element={IS_DEMO ? <InvestigationLogs /> : <SavedDiagnosticsList key="results" mode="results" />} />
      <Route path="request-logs" element={IS_DEMO ? <RequestLogs /> : <SavedDiagnosticsList key="orders" mode="orders" />} />
      <Route path="visitation-logs" element={IS_DEMO ? <VisitationLog /> : <SavedDiagnosticsList key="queue" mode="queue" />} />
      <Route path="patient-profile/:id" element={IS_DEMO ? <DiagnosticsPatientProfile /> : <PatientRouteRedirect />} />
      <Route
        path="previous-patient-records/:id"
        element={IS_DEMO ? <DiagnosticsPreviousPatientRecords /> : <PatientRouteRedirect suffix="/history" />}
      />
      <Route
        path="investigation-profile/:id"
        element={IS_DEMO ? <InvestigationProfile /> : <SavedInvestigation legacy />}
      />
    </Route>
  );
}

export { DiagnosticsRadiologistLayout };
