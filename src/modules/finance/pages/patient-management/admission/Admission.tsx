import { IS_DEMO } from "@/config/dataSource";
import AdmissionPreview from "./Admission.preview";
import { AdmissionsPage } from "@/pages/visits/Admissions";

export default function Admission() {
  return IS_DEMO ? <AdmissionPreview /> : <AdmissionsPage />;
}
