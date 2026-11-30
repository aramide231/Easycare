import Topbar from "@/layouts/doctor/components/Topbar";
import Sidebar from "@/layouts/doctor/components/Sidebar";
import { PatientManagementProvider as DoctorPatientManagementProvider } from "@doctor-shared/context/PatientManagementContext";
import { PatientManagementProvider as NursePatientManagementProvider } from "@/pages/nurse/shared/context/PatientManagementContext";
import { DOCTOR_DISCHARGED_SEED } from "@/pages/doctor/discharge/data/dischargedSeed";
import { Outlet } from "react-router-dom";

const DoctorLayout = () => {
  return (
    <DoctorPatientManagementProvider initialDischarged={DOCTOR_DISCHARGED_SEED}>
      <NursePatientManagementProvider>
        <div className="flex h-screen w-full overflow-hidden bg-gray-50/30">
          <aside className="hidden md:flex h-screen shrink-0 overflow-hidden flex-col">
            <Sidebar />
          </aside>

          <main className="flex flex-col flex-1 min-w-0 overflow-hidden">
            <Topbar />
            <div
              className="flex-1 overflow-y-auto px-3 py-4 md:px-5 lg:px-6 hide-scrollbar"
              data-app-page-content
            >
              <Outlet />
            </div>
          </main>
        </div>
      </NursePatientManagementProvider>
    </DoctorPatientManagementProvider>
  );
};

export default DoctorLayout;
