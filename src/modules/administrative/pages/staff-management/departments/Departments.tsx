import { IS_DEMO } from "@/config/dataSource";
import DepartmentsPreview from "./Departments.preview";

export default function Departments() {
  return IS_DEMO ? <DepartmentsPreview /> : <DepartmentsPreview />;
}
