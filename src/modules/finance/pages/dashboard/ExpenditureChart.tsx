import { IS_DEMO } from "@/config/dataSource";
import ExpenditureChartPreview from "./ExpenditureChart.preview";
import PatientRegistry from "@/pages/patients/PatientRegistry";

function ExpenditureChartLive() {
  return (
    <div className="px-4 py-4 sm:px-8">
      <PatientRegistry />
    </div>
  );
}

export default function ExpenditureChart() {
  return IS_DEMO ? <ExpenditureChartPreview /> : <ExpenditureChartLive />;
}
