import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { FinancialCategory } from "../../data/patientProfileTypes";
import { MOCK_PATIENT_PROFILE } from "../../data/patientProfileTypes";
import CategorySelector from "./CategorySelector";
import ServiceFeeForm, { type SectionData } from "./ServiceFeeForm";
import AdmissionBillModal from "./AdmissionBillModal";
import AdmissionBillView from "./admission-bill/AdmissionBillView";
import PaymentHistoryView from "./payment-history/PaymentHistoryView";
import InvoiceForm from "./invoice/InvoiceForm";
import ReceiptForm from "./receipt/ReceiptForm";
import AccountReviewView from "./account-review/AccountReviewView";
import ClaimsProcessorView from "./claims-processor/ClaimsProcessorView";

// ─── Component ────────────────────────────────────────────────────────────────

type Props = {
  patientName?: string;
  patientId?: string;
};

/**
 * Financial Information tab content.
 *
 * Layout:
 *   Step 1 — CategorySelector (7 cards grid)
 *   Step 2 — Form content (varies by selected category)
 *             service-fee      → ServiceFeeForm  (10 accordion sections)
 *             admission-bill   → AdmissionBillView (pending payment + sections + summary)
 *             all others       → AccommodationForm (single section fallback)
 *   Footer — Back (outline) | Confirm (purple filled)
 *
 * When Confirm is clicked the AdmissionBillModal opens with the
 * aggregated service data from all sections.
 */
const FinancialInformationPanel = ({
  patientName = MOCK_PATIENT_PROFILE.displayName,
  patientId = MOCK_PATIENT_PROFILE.patientId,
}: Props) => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] =
    useState<FinancialCategory>("service-fee");
  const [showModal, setShowModal] = useState(false);

  // Tracks the latest sections snapshot from ServiceFeeForm
  const sectionsRef = useRef<SectionData[]>([]);

  const handleSectionsChange = (sections: SectionData[]) => {
    sectionsRef.current = sections;
  };

  const handleConfirm = () => {
    setShowModal(true);
  };

  return (
    <>
      <div>
        {/* Step 1 */}
        <CategorySelector
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {/* Step 2 */}
        {selectedCategory === "service-fee" ? (
          <ServiceFeeForm onSectionsChange={handleSectionsChange} />
        ) : selectedCategory === "admission-bill" ? (
          <AdmissionBillView />
        ) : selectedCategory === "payment-history" ? (
          <PaymentHistoryView />
        ) : selectedCategory === "invoice" ? (
          <InvoiceForm patientName={patientName} patientId={patientId} />
        ) : selectedCategory === "receipt" ? (
          <ReceiptForm patientName={patientName} patientId={patientId} />
        ) : selectedCategory === "account-review" ? (
          <AccountReviewView patientId={patientId} />
        ) : (
          /* claims-processor */
          <ClaimsProcessorView />
        )}

        {/* ── Footer buttons — hidden for invoice/receipt/claims-processor (have own footer) ── */}
        {selectedCategory !== "invoice" &&
          selectedCategory !== "receipt" &&
          selectedCategory !== "claims-processor" && (
            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="rounded-lg border border-[#573FD1] bg-white px-8 py-2.5 text-sm font-semibold text-[#573FD1] transition hover:bg-[#EEECFA]"
              >
                Back
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className="rounded-lg bg-[#573FD1] px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
              >
                Confirm
              </button>
            </div>
          )}
      </div>

      {/* ── Invoice modal ───────────────────────────────────────────── */}
      {showModal && (
        <AdmissionBillModal
          patientName={patientName}
          patientId={patientId}
          insuranceCoveragePercent={20}
          sections={sectionsRef.current}
          onClose={() => setShowModal(false)}
          onConfirm={() => {
            setShowModal(false);
          }}
        />
      )}
    </>
  );
};

export default FinancialInformationPanel;
