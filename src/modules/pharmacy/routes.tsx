import { lazy } from "react";
import { Route } from "react-router-dom";

import PharmacyLayout from "@pharmacy/layouts/PharmacyLayout";
import ComingSoonPage from "@/components/ui/ComingSoonPage";
import { IS_DEMO } from "@/config/dataSource";

const PharmacyDashboard = lazy(
  () => import("@pharmacy/pages/dashboard/PharmacyDashboard"),
);
const PharmacyNotifications = lazy(
  () => import("@pharmacy/pages/notifications/PharmacyNotifications"),
);
const MainStore = lazy(() => import("@pharmacy/pages/main-store/MainStore"));
const Purchases = lazy(() => import("@pharmacy/pages/purchases/Purchases"));
const DispenseStore = lazy(
  () => import("@pharmacy/pages/dispense-store/DispenseStore"),
);
const MedTracking = lazy(
  () => import("@pharmacy/pages/med-tracking/MedTracking"),
);
const ReturnMed = lazy(() => import("@pharmacy/pages/return-med/ReturnMed"));
const PurchaseLogs = lazy(
  () => import("@pharmacy/pages/purchase-logs/PurchaseLogs"),
);
const ReminderPage = lazy(
  () => import("@pharmacy/vendor/reminder/ReminderPage"),
);
const Inventory = lazy(() => import("@pharmacy/pages/components/StockWorkspace").then(({ StockInventory }) => ({ default: StockInventory })));
const Documents = lazy(() => import("@pharmacy/pages/components/StockWorkspace").then(({ StockDocuments }) => ({ default: StockDocuments })));
const Returns = lazy(() => import("@pharmacy/pages/components/MedicationReturns"));
const SavedPurchases = lazy(() => import("@pharmacy/pages/purchases/SavedPurchases"));

/**
 * Pharmacy module routes — self-contained under /pharmacy.
 */
export function PharmacyRoutes() {
  return (
    <Route path="/pharmacy" element={<PharmacyLayout />}>
      <Route index element={<PharmacyDashboard />} />
      <Route path="notifications" element={<PharmacyNotifications />} />
      <Route path="main-store" element={IS_DEMO ? <MainStore /> : <Inventory title="Main Store" kind="main" />} />
      <Route path="purchases" element={IS_DEMO ? <Purchases /> : <SavedPurchases />} />
      <Route path="dispense-store" element={IS_DEMO ? <DispenseStore /> : <Inventory title="Dispense Store" kind="dispensary" />} />
      <Route path="med-tracking" element={IS_DEMO ? <MedTracking /> : <Returns issuesOnly allowDispense />} />
      <Route
        path="store-request"
        element={IS_DEMO ? <ComingSoonPage title="Store Request" /> : <Documents title="Store Request" fixedKind="requisition" />}
      />
      <Route path="return-med" element={IS_DEMO ? <ReturnMed /> : <Returns />} />
      <Route path="set-reminder" element={<ReminderPage />} />
      <Route
        path="admission-logs"
        element={<ComingSoonPage title="Admission Logs" />}
      />
      <Route
        path="discharge-logs"
        element={<ComingSoonPage title="Discharge Logs" />}
      />
      <Route path="purchase-logs" element={IS_DEMO ? <PurchaseLogs /> : <Documents title="Purchase Logs" fixedKind="receipt" postedOnly />} />
      <Route
        path="dispensed-med-logs"
        element={IS_DEMO ? <ComingSoonPage title="Dispensed Med. Logs" /> : <Returns issuesOnly />}
      />
      <Route path="inventory" element={IS_DEMO ? <ComingSoonPage title="Inventory" /> : <Inventory title="Inventory" />} />
      {!IS_DEMO && <Route path="stock-documents" element={<Documents title="Stock Documents" />} />}
      <Route
        path="main-store-logs"
        element={IS_DEMO ? <ComingSoonPage title="Main Store Logs" /> : <Inventory title="Main Store Logs" kind="main" movements />}
      />
      <Route
        path="request-logs"
        element={IS_DEMO ? <ComingSoonPage title="Request Logs" /> : <Documents title="Request Logs" fixedKind="requisition" />}
      />
      <Route
        path="return-logs"
        element={IS_DEMO ? <ComingSoonPage title="Return Logs" /> : <Returns ledger />}
      />
      <Route
        path="patient-profile/:id"
        element={<ComingSoonPage title="Patient Profile" />}
      />
      <Route
        path="previous-patient-records/:id"
        element={<ComingSoonPage title="Previous Patient Records" />}
      />
    </Route>
  );
}

export { PharmacyLayout };
