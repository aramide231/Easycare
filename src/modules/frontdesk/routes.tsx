import { IS_DEMO } from "@/config/dataSource";
import { Navigate } from "react-router-dom";
import { PatientRouteRedirect } from "@/components/patient/patientWorkspace";
import PatientRegistry from "@/pages/patients/PatientRegistry";
import PatientEditor from "@/pages/patients/PatientEditor";
import PatientAccess from "@/pages/patients/PatientAccess";
import { CareProgramsPage } from "@/pages/visits/CarePrograms";
import SavedNotifications from "@administrative/pages/notifications/SavedNotifications";
import SavedReminders from "@administrative/pages/perform-action/set-reminder/SavedReminders";

import { Route } from "react-router-dom";

import FrontdeskLayout from "@frontdesk/layouts/FrontdeskLayout";
import FrontdeskDashboard from "@frontdesk/pages/dashboard/Dashboard";
import EditPatient from "@frontdesk/pages/editPatient/EditPatient";
import Visitation from "@frontdesk/pages/visitation";
import Notifications from "@frontdesk/pages/notifications/Notifications";
import ManageAccess from "@frontdesk/pages/manage-access/ManageAccess";
import ManageCard from "@frontdesk/pages/manage-card/ManageCard";
import ReminderPage from "@frontdesk/pages/set-reminder/ReminderPage";
import SetReminder from "@frontdesk/pages/set-reminder/components/SetReminder";
import ViewReminder from "@frontdesk/pages/set-reminder/components/ViewReminder";
import BookAppointment from "@frontdesk/pages/book-appointment/BookAppointment";
import DoctorAssignment from "@frontdesk/pages/doctors-assignment/DoctorAssignment";
import AnteNatal from "@frontdesk/pages/ante-natal/AnteNatal";
import ChildBirth from "@frontdesk/pages/child-birth/ChildBirth";
import PostNatal from "@frontdesk/pages/post-natal/PostNatal";
import Immunization from "@frontdesk/pages/immunization/Immunization";
import FamilyPlanning from "@frontdesk/pages/family-planning/FamilyPlanning";
import RegistrationLog from "@frontdesk/pages/RegistrationLog";
import Registration from "@frontdesk/pages/Registration/Registration";
import PatientRegSuccess from "@frontdesk/pages/Registration/PatientRegSuccess";
import FlagProfile from "@frontdesk/pages/flag-profile/FlagProfile";
import PatientProfile from "@/pages/nurse/patient-profile/PatientProfile";
import { PatientManagementProvider } from "@/pages/nurse/shared/context/PatientManagementContext";

/**
 * Frontdesk module routes — self-contained under /frontdesk.
 * Mount inside RoleBasedRoutes when the user has the frontdesk role.
 */
export function FrontdeskRoutes() {
  return (
    <Route path="/frontdesk" element={<FrontdeskLayout />}>
      <Route index element={<FrontdeskDashboard />} />
      <Route
        path="edit/:id"
        element={
          IS_DEMO ? <EditPatient /> : <PatientRouteRedirect suffix="/edit" />
        }
      />
      <Route path="visitation-log" element={<Visitation />} />
      <Route
        path="registration"
        element={IS_DEMO ? <Registration /> : <PatientEditor />}
      />
      <Route
        path="patient-info-reg"
        element={<Navigate to="/frontdesk/registration" replace />}
      />
      <Route
        path="patient-Insurance-reg"
        element={<Navigate to="/frontdesk/registration" replace />}
      />
      <Route
        path="patient-emergency-reg"
        element={<Navigate to="/frontdesk/registration" replace />}
      />
      <Route
        path="patient-reg-success"
        element={
          IS_DEMO ? (
            <PatientRegSuccess />
          ) : (
            <Navigate to="/patients" replace state={null} />
          )
        }
      />
      <Route path="notifications" element={IS_DEMO ? <Notifications /> : <SavedNotifications />} />
      <Route
        path="manage-access"
        element={IS_DEMO ? <ManageAccess /> : <PatientAccess />}
      />
      <Route
        path="manage-card"
        element={IS_DEMO ? <ManageCard /> : <PatientRegistry />}
      />
      <Route path="reminder" element={IS_DEMO ? <ReminderPage /> : <SavedReminders />} />
      <Route path="reminder/set-reminder" element={IS_DEMO ? <SetReminder /> : <SavedReminders />} />
      <Route path="reminder/view-schedule" element={IS_DEMO ? <ViewReminder /> : <SavedReminders scheduleOnly />} />
      <Route path="book-appointment" element={<BookAppointment />} />
      <Route path="doctor-assignments" element={<DoctorAssignment />} />
      <Route path="ante-natal" element={IS_DEMO ? <AnteNatal /> : <CareProgramsPage initialType="antenatal" reportTitle="Ante Natal" />} />
      <Route path="child-birth" element={IS_DEMO ? <ChildBirth /> : <CareProgramsPage initialType="delivery" reportTitle="Child Birth" />} />
      <Route path="post-natal" element={IS_DEMO ? <PostNatal /> : <CareProgramsPage initialType="postnatal" reportTitle="Post Natal" />} />
      <Route path="immunization" element={IS_DEMO ? <Immunization /> : <CareProgramsPage initialType="immunization" reportTitle="Immunization" />} />
      <Route path="family-planning" element={IS_DEMO ? <FamilyPlanning /> : <CareProgramsPage initialType="family_planning" reportTitle="Family Planning" />} />
      <Route
        path="registration-log"
        element={IS_DEMO ? <RegistrationLog /> : <PatientRegistry />}
      />
      <Route
        path="flag-profile/:id"
        element={IS_DEMO ? <FlagProfile /> : <PatientRouteRedirect />}
      />
      <Route
        path="patient-profile/:id"
        element={
          IS_DEMO ? (
            <PatientManagementProvider>
              <PatientProfile />
            </PatientManagementProvider>
          ) : (
            <PatientRouteRedirect />
          )
        }
      />
    </Route>
  );
}

export { FrontdeskLayout };
