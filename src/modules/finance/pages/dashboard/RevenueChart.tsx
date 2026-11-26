import { IS_DEMO } from "@/config/dataSource";
import RevenueChartPreview from "./RevenueChart.preview";
import PatientRegistry from "@/pages/patients/PatientRegistry";

function FinancePatientDashboard() {
  return (
    <div className="px-4 py-4 sm:px-8">
      <PatientRegistry />
    </div>
  );
}

export default function RevenueChart() {
  return IS_DEMO ? <RevenueChartPreview /> : <FinancePatientDashboard />;
}
