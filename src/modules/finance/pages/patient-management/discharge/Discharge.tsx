import { IS_DEMO } from "@/config/dataSource";
import DischargePreview from "./Discharge.preview";
import { AdmissionsPage } from "@/pages/visits/Admissions";

export default function Discharge() {
  return IS_DEMO ? (
    <DischargePreview />
  ) : (
    <AdmissionsPage initialStatus="discharged" />
  );
}
