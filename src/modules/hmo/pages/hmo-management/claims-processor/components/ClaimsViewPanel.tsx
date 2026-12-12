import { useMemo } from "react";
import { createPortal } from "react-dom";
import { Printer } from "lucide-react";
import { toast } from "react-toastify";
import ModalCloseButton from "@/components/ui/ModalCloseButton";
import { buildMockHmoAdmissions } from "@hmo/pages/patient-management/admission/data/mockAdmissions";
import { buildMockHmoDischargedPatients } from "@hmo/pages/patient-management/discharge/data/mockDischargedPatients";
import {
  getTreatmentReview,
  type TreatmentSection,
  type TreatmentTableSection,
  type TreatmentTextSection,
} from "@hmo/vendor/admission/data/mockTreatmentReview";
import type { ClaimsProcessorRecord } from "../data/mockClaimsProcessorRecords";

type Props = {
  record: ClaimsProcessorRecord;
  open: boolean;
  onClose: () => void;
  onConfirm?: () => void;
};

// ─── Facility constants (captured from records) ────────────────────────────────

const FACILITY_NAME = "St James Hospital";
const FACILITY_PHONE = "+234 012 3456 789";
const FACILITY_ADDRESS = "202, Lagos, Nigeria";
const FACILITY_EMAIL = "stjames@gmail.com";
const NO_RECORD_DATE = "00:00:0000";

// ─── Field row (Admission Info design) ───────────────────────────────────────

function FieldRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#D4D4D4] py-3 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="max-w-[55%] text-right font-medium text-gray-900">
        {value}
      </span>
    </div>
  );
}

function TwoColumnFields({
  fields,
}: {
  fields: { label: string; value: string }[];
}) {
  const midpoint = Math.ceil(fields.length / 2);
  const left = fields.slice(0, midpoint);
  const right = fields.slice(midpoint);

  return (
    <div className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
      <div>
        {left.map((field) => (
          <FieldRow key={field.label} label={field.label} value={field.value} />
        ))}
      </div>
      <div>
        {right.map((field) => (
          <FieldRow key={field.label} label={field.label} value={field.value} />
        ))}
      </div>
    </div>
  );
}

function SectionTab({ title }: { title: string }) {
  return (
    <div className="relative mb-4 border-b-2 border-[#573FD1]">
      <span className="inline-block rounded-t-md bg-[#573FD1] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
        {title}
      </span>
    </div>
  );
}

function TextSectionContent({ fields }: TreatmentTextSection) {
  return <TwoColumnFields fields={fields} />;
}

function TableSectionContent({
  columns,
  rows,
  totalLabel,
  totalValue,
}: TreatmentTableSection) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[#D4D4D4] text-xs uppercase text-gray-500">
            {columns.map((column) => (
              <th key={column} className="px-3 py-2 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-gray-100">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-3 py-2.5 text-gray-800">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
          {totalLabel && totalValue && (
            <tr className="bg-gray-50 font-semibold text-gray-900">
              <td className="px-3 py-2.5">{totalLabel}</td>
              <td className="px-3 py-2.5">{totalValue}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function TreatmentSectionBlock({
  section,
  isFirst = false,
}: {
  section: TreatmentSection;
  isFirst?: boolean;
}) {
  return (
    <div className={isFirst ? "mt-4" : "mt-8"}>
      <SectionTab title={section.title} />
      {section.content.type === "text" ? (
        <TextSectionContent {...section.content} />
      ) : (
        <TableSectionContent {...section.content} />
      )}
    </div>
  );
}

// ─── Print document (A4 portrait) ──────────────────────────────────────────────

function buildPrintDocument(
  rec: ClaimsProcessorRecord,
  facility: {
    admissionDate: string;
    dischargeDate: string;
  },
  sections: TreatmentSection[],
): string {
  const row = (label: string, value: string) => `
    <div style="display:flex;justify-content:space-between;padding:3px 0;font-size:12px;">
      <span style="color:#6b7280;">${label}</span>
      <span style="font-weight:600;color:#111827;text-align:right;">${value}</span>
    </div>
  `;

  const sectionHtml = sections
    .map((section) => {
      const fields =
        section.content.type === "text"
          ? section.content.fields.map((f) => row(f.label, f.value)).join("")
          : `<table style="width:100%;border-collapse:collapse;">
              <thead><tr>${section.content.columns
                .map(
                  (c) =>
                    `<th style="text-align:left;padding:4px 2px;font-size:11px;border-bottom:1px solid #e5e7eb;">${c}</th>`,
                )
                .join("")}</tr></thead>
              <tbody>${section.content.rows
                .map(
                  (r) =>
                    `<tr>${r
                      .map(
                        (c) =>
                          `<td style="padding:4px 2px;font-size:12px;border-bottom:1px solid #f3f4f6;">${c}</td>`,
                      )
                      .join("")}</tr>`,
                )
                .join("")}</tbody>
            </table>`;

      return `
        <div style="margin-top:14px;">
          <p style="font-size:12px;font-weight:700;letter-spacing:1px;color:#573FD1;border-bottom:2px solid #573FD1;padding-bottom:3px;">${section.title}</p>
          ${fields}
        </div>
      `;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Claims - ${rec.name}</title>
  <style>
    @media print {
      @page { size: A4 portrait; margin: 14mm; }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #111827; padding: 24px; max-width: 780px; margin: 0 auto;
    }
    h1 { font-size: 18px; letter-spacing: 2px; text-align: center; }
  </style>
</head>
<body>
  <h1>PATIENT CLAIMS</h1>

  <p style="margin-top:18px;font-size:13px;font-weight:700;color:#573FD1;border-bottom:2px solid #573FD1;padding-bottom:3px;">HEALTHCARE FACILITY DETAILS</p>
  ${row("Facility Name", FACILITY_NAME)}
  ${row("Phone Number", FACILITY_PHONE)}
  ${row("Address", FACILITY_ADDRESS)}
  ${row("Email Address", FACILITY_EMAIL)}
  ${row("Admission Date", facility.admissionDate)}
  ${row("Discharge Date", facility.dischargeDate)}

  <p style="margin-top:18px;font-size:13px;font-weight:700;color:#573FD1;border-bottom:2px solid #573FD1;padding-bottom:3px;">PATIENT'S DETAILS</p>
  ${row("Patient Name", rec.name.toUpperCase())}
  ${row("Patient ID | Phone", `${rec.patientId} | ${rec.phoneNumber}`)}
  ${row("Gender", rec.gender)}
  ${row("Age", String(rec.age))}
  ${row("Patient Type", rec.patientType)}
  ${row("Treatment Guide", rec.treatmentGuide)}
  ${row("Claim Date", `${rec.claimDate} | ${rec.time}`)}

  <p style="margin-top:18px;font-size:13px;font-weight:700;color:#573FD1;border-bottom:2px solid #573FD1;padding-bottom:3px;">TREATMENT RECORDS</p>
  ${sectionHtml}

  <p style="margin-top:36px;font-size:11px;text-align:center;color:#6b7280;">
    This is a system-generated claims document.
  </p>
</body>
</html>`;
}

// ─── Component ────────────────────────────────────────────────────────────────

const ClaimsViewPanel = ({ record, open, onClose, onConfirm }: Props) => {
  const { admissionDate, dischargeDate, treatmentSections, hasRecords } =
    useMemo(() => {
      if (!open) {
        return {
          admissionDate: NO_RECORD_DATE,
          dischargeDate: NO_RECORD_DATE,
          treatmentSections: [] as TreatmentSection[],
          hasRecords: false,
        };
      }

      const admission = buildMockHmoAdmissions().find(
        (row) =>
          row.name.toLowerCase() === record.name.toLowerCase() ||
          row.phoneNumber === record.phoneNumber,
      );

      const discharge = buildMockHmoDischargedPatients().find(
        (row) =>
          row.name.toLowerCase() === record.name.toLowerCase() ||
          row.phoneNumber === record.phoneNumber,
      );

      // Complaints → Other Services: slice the treatment review from the
      // presenting complaints section onward (skips vitals etc. above it).
      const sections = admission
        ? getTreatmentReview(admission.treatmentCategory).sections
        : [];
      const complaintsIndex = sections.findIndex((section) =>
        section.title.includes("COMPLAINTS"),
      );
      const claimsSections =
        complaintsIndex >= 0 ? sections.slice(complaintsIndex) : [];

      return {
        admissionDate: admission
          ? `${admission.dateOfAdmission} · ${admission.timeOfAdmission}`
          : NO_RECORD_DATE,
        dischargeDate: discharge
          ? `${discharge.dischargeDate} · ${discharge.dischargeTime}`
          : NO_RECORD_DATE,
        treatmentSections: claimsSections,
        hasRecords: claimsSections.length > 0,
      };
    }, [open, record]);

  if (!open) return null;

  // Validates the records entry before confirming.
  const validateRecords = () => {
    if (!record.name.trim() || !record.patientId.trim()) {
      toast.error("Patient details are incomplete.");
      return false;
    }
    if (!hasRecords) {
      toast.error(
        "No treatment records (Complaints - Other Services) found for this patient.",
      );
      return false;
    }
    return true;
  };

  const handleConfirm = () => {
    if (!validateRecords()) return;
    toast.success(`Claims for ${record.name} confirmed.`);
    onConfirm?.();
    onClose();
  };

  const handleConfirmAndPrint = () => {
    if (!validateRecords()) return;

    const html = buildPrintDocument(
      record,
      { admissionDate, dischargeDate },
      treatmentSections,
    );

    const win = window.open("", "_blank", "width=800,height=1000");
    if (!win) {
      toast.error("Unable to open the print window.");
      return;
    }

    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();

    toast.success(`Claims for ${record.name} confirmed.`);
    onConfirm?.();
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close claims view"
        onClick={onClose}
      />
      <aside
        className="relative flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-300"
        role="dialog"
        aria-modal="true"
        aria-labelledby="claims-view-title"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2
            id="claims-view-title"
            className="text-lg font-bold text-gray-900"
          >
            Patient Claims
          </h2>
          <ModalCloseButton onClick={onClose} />
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* ── 1. Healthcare Facility Details (first at the top) ─────────── */}
          <div>
            <SectionTab title="HEALTHCARE FACILITY DETAILS" />
            <TwoColumnFields
              fields={[
                { label: "Facility Name", value: FACILITY_NAME },
                { label: "Phone Number", value: FACILITY_PHONE },
                { label: "Address", value: FACILITY_ADDRESS },
                { label: "Email Address", value: FACILITY_EMAIL },
                { label: "Admission Date", value: admissionDate },
                { label: "Discharge Date", value: dischargeDate },
              ]}
            />
          </div>

          {/* ── 2. Patient's Details ───────────────────────────────────────── */}
          <div className="mt-8">
            <SectionTab title="PATIENT'S DETAILS" />
            <TwoColumnFields
              fields={[
                { label: "Patient Name", value: record.name },
                {
                  label: "Patient ID",
                  value: `${record.patientId} | ${record.phoneNumber}`,
                },
                { label: "Gender", value: record.gender },
                { label: "Age", value: String(record.age) },
                { label: "Patient Type", value: record.patientType },
                { label: "Treatment Guide", value: record.treatmentGuide },
                {
                  label: "Claim Date",
                  value: `${record.claimDate} · ${record.time}`,
                },
              ]}
            />
          </div>

          {/* ── 3. Treatment records (Complaints - Other Services) ─────────── */}
          {hasRecords ? (
            <div className="mt-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Treatment Records
              </p>
              {treatmentSections.map((section, index) => (
                <TreatmentSectionBlock
                  key={section.title}
                  section={section}
                  isFirst={index === 0}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
              No treatment records (Complaints - Other Services) found for this
              patient.
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-lg border border-gray-300 bg-white px-8 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={handleConfirmAndPrint}
            className="inline-flex items-center gap-2 rounded-lg bg-[#573FD1] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4a35b0]"
          >
            <Printer size={16} />
            Confirm &amp; Print
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
};

export default ClaimsViewPanel;
