import { IS_DEMO } from "@/config/dataSource";
import { AdmissionsPage } from "@/pages/visits/Admissions";
import Wards from "@/pages/visits/Wards";
import { lazy } from "react";
import { Route } from "react-router-dom";

import FinanceLayout from "@finance/layouts/FinanceLayout";

const FinanceRevenueChart = lazy(
  () => import("@finance/pages/dashboard/RevenueChart"),
);
const FinanceExpenditureChart = lazy(
  () => import("@finance/pages/dashboard/ExpenditureChart"),
);

// Finance Management
const FinanceAccountReview = lazy(
  () =>
    import("@finance/pages/finance-management/account-review/AccountReview"),
);
const FinanceBillSummary = lazy(
  () => import("@finance/pages/finance-management/bill-summary/BillSummary"),
);
const FinanceClaimsProcessor = lazy(
  () =>
    import("@finance/pages/finance-management/claims-processor/ClaimsProcessor"),
);
const FinanceDefaultersList = lazy(
  () =>
    import("@finance/pages/finance-management/defaulters-list/DefaultersList"),
);

// Patient Management
const FinanceAdmission = lazy(
  () => import("@finance/pages/patient-management/admission/Admission"),
);
const FinanceAvailableWard = lazy(
  () =>
    import("@finance/pages/patient-management/available-ward/AvailableWard"),
);
const FinanceDischarge = lazy(
  () => import("@finance/pages/patient-management/discharge/Discharge"),
);

// Perform Action
const FinanceServiceList = lazy(
  () => import("@finance/pages/perform-action/service-list/ServiceList"),
);
const FinanceSetReminder = lazy(
  () => import("@finance/pages/perform-action/set-reminder/SetReminder"),
);

// Reports
const FinanceExpenditureLogs = lazy(
  () => import("@finance/pages/reports/expenditure-logs/ExpenditureLogs"),
);
const FinanceInvoiceLogs = lazy(
  () => import("@finance/pages/reports/invoice-logs/InvoiceLogs"),
);
const FinanceReceiptLogs = lazy(
  () => import("@finance/pages/reports/receipt-logs/ReceiptLogs"),
);
const FinanceRevenueLogs = lazy(
  () => import("@finance/pages/reports/revenue-logs/RevenueLogs"),
);
const FinancePaymentHistoryLogs = lazy(
  () =>
    import("@finance/pages/reports/payment-history-logs/PaymentHistoryLogs"),
);
const FinancePreAuthorizationLogs = lazy(
  () =>
    import("@finance/pages/reports/pre-authorization-logs/PreAuthorizationLogs"),
);
const FinanceNotifications = lazy(
  () => import("@finance/pages/notifications/Notifications"),
);
const FinancePatientProfile = lazy(
  () => import("@finance/pages/patient-profile/PatientProfile"),
);

/**
 * Finance (Cashier) module routes — self-contained under /finance.
 * Mount inside RoleBasedRoutes.
 */
export function FinanceRoutes() {
  return (
    <Route path="/finance" element={<FinanceLayout />}>
      {/* Dashboard / Charts */}
      <Route index element={<FinanceRevenueChart />} />
      <Route path="revenue-chart" element={<FinanceRevenueChart />} />
      <Route path="expenditure-chart" element={<FinanceExpenditureChart />} />

      {/* Finance Management */}
      <Route path="account-review" element={<FinanceAccountReview />} />
      <Route path="bill-summary" element={<FinanceBillSummary />} />
      <Route path="claims-processor" element={<FinanceClaimsProcessor />} />
      <Route path="defaulters-list" element={<FinanceDefaultersList />} />

      {/* Patient Management */}
      <Route
        path="admission"
        element={IS_DEMO ? <FinanceAdmission /> : <AdmissionsPage />}
      />
      <Route
        path="available-ward"
        element={IS_DEMO ? <FinanceAvailableWard /> : <Wards />}
      />
      <Route
        path="discharge"
        element={
          IS_DEMO ? (
            <FinanceDischarge />
          ) : (
            <AdmissionsPage initialStatus="discharged" />
          )
        }
      />

      {/* Perform Action */}
      <Route path="service-list" element={<FinanceServiceList />} />
      <Route path="reminder" element={<FinanceSetReminder />} />

      {/* Reports */}
      <Route path="expenditure-logs" element={<FinanceExpenditureLogs />} />
      <Route path="invoice-logs" element={<FinanceInvoiceLogs />} />
      <Route path="receipt-logs" element={<FinanceReceiptLogs />} />
      <Route path="revenue-logs" element={<FinanceRevenueLogs />} />
      <Route
        path="payment-history-logs"
        element={<FinancePaymentHistoryLogs />}
      />
      <Route
        path="pre-authorization-logs"
        element={<FinancePreAuthorizationLogs />}
      />

      {/* Notifications */}
      <Route path="notifications" element={<FinanceNotifications />} />

      {/* Patient profile (deep link from dashboard patient card) */}
      <Route path="patient-profile/:id" element={<FinancePatientProfile />} />
    </Route>
  );
}

export { FinanceLayout };
