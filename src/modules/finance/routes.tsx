import { IS_DEMO } from "@/config/dataSource";
import { AdmissionsPage } from "@/pages/visits/Admissions";
import Wards from "@/pages/visits/Wards";
import { lazy } from "react";
import { Route } from "react-router-dom";

import FinanceLayout from "@finance/layouts/FinanceLayout";
import SavedPatientLedger from "@/pages/financial/SavedPatientLedger";
import SavedFinancialCatalog from "@/pages/financial/SavedFinancialCatalog";
import SavedFinancialReports, { SavedOpenBalances } from "@/pages/financial/SavedFinancialReports";
import SavedReminders from "@administrative/pages/perform-action/set-reminder/SavedReminders";
import SavedNotifications from "@administrative/pages/notifications/SavedNotifications";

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
      <Route index element={IS_DEMO ? <FinanceRevenueChart /> : <SavedFinancialReports mode="revenue" />} />
      <Route path="revenue-chart" element={IS_DEMO ? <FinanceRevenueChart /> : <SavedFinancialReports mode="revenue" />} />
      <Route path="expenditure-chart" element={IS_DEMO ? <FinanceExpenditureChart /> : <SavedFinancialReports mode="refunds" />} />

      {/* Finance Management */}
      <Route path="account-review" element={IS_DEMO ? <FinanceAccountReview /> : <SavedPatientLedger title="Account Review" />} />
      <Route path="bill-summary" element={IS_DEMO ? <FinanceBillSummary /> : <SavedPatientLedger mode="invoices" title="Bill Summary" />} />
      <Route path="claims-processor" element={IS_DEMO ? <FinanceClaimsProcessor /> : <SavedPatientLedger insurer mode="claims" title="HMO Claims" />} />
      <Route path="defaulters-list" element={IS_DEMO ? <FinanceDefaultersList /> : <SavedOpenBalances />} />
      {!IS_DEMO && <Route path="billing-changes" element={<SavedPatientLedger mode="changes" title="Credits and Refunds" />} />}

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
      <Route path="service-list" element={IS_DEMO ? <FinanceServiceList /> : <SavedFinancialCatalog initialKind="services" />} />
      <Route path="reminder" element={IS_DEMO ? <FinanceSetReminder /> : <SavedReminders />} />

      {/* Reports */}
      <Route path="expenditure-logs" element={IS_DEMO ? <FinanceExpenditureLogs /> : <SavedFinancialReports mode="refunds" />} />
      <Route path="invoice-logs" element={IS_DEMO ? <FinanceInvoiceLogs /> : <SavedPatientLedger mode="invoices" title="Invoice Logs" />} />
      <Route path="receipt-logs" element={IS_DEMO ? <FinanceReceiptLogs /> : <SavedPatientLedger mode="receipts" title="Receipt Logs" />} />
      <Route path="revenue-logs" element={IS_DEMO ? <FinanceRevenueLogs /> : <SavedFinancialReports mode="revenue" />} />
      <Route
        path="payment-history-logs"
        element={IS_DEMO ? <FinancePaymentHistoryLogs /> : <SavedPatientLedger mode="allocations" title="Payment Allocations" />}
      />
      <Route
        path="pre-authorization-logs"
        element={IS_DEMO ? <FinancePreAuthorizationLogs /> : <SavedPatientLedger insurer mode="preauthorizations" title="Pre-authorisation Logs" />}
      />

      {/* Notifications */}
      <Route path="notifications" element={IS_DEMO ? <FinanceNotifications /> : <SavedNotifications />} />

      {/* Patient profile (deep link from dashboard patient card) */}
      <Route path="patient-profile/:id" element={IS_DEMO ? <FinancePatientProfile /> : <SavedPatientLedger title="Patient Account" />} />
    </Route>
  );
}

export { FinanceLayout };
