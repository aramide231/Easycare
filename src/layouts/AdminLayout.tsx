import { IS_DEMO } from "@/config/dataSource";
import AdministrativeLayout from "@administrative/layouts/AdministrativeLayout";
import PreviewComponent from "./AdminLayout.preview";

/** Staff accounts, audit history and files share the administrative sidebar and top bar. */
export default function AdminLayout() {
  return IS_DEMO ? <PreviewComponent /> : <AdministrativeLayout />;
}
