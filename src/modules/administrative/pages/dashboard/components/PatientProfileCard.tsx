import { Expand, Undo2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import fdAvatar from "@frontdesk/assets/icon-image/Ellipse 2.png";
import { mockNextAppointmentDate } from "@/lib/dateTime";
import type { DashboardPatient } from "../data/types";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  patient: DashboardPatient;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Patient profile card shown in the right sidebar when a patient row is clicked.
 *
 * Matches the design exactly:
 *  - Avatar + name + patient ID
 *  - "View Patient's Info" (purple filled) + "Prev. Patient Records" (outlined)
 *  - Prev. Vital Signs block
 *  - Contact block
 */
const PatientProfileCard = ({ patient }: Props) => {
  const navigate = useNavigate();
  const nextAppointment = mockNextAppointmentDate(7 + (patient.id % 21));

  const formatGender = (g: string) => {
    if (g === "M" || g.toLowerCase() === "male") return "Male";
    if (g === "F" || g.toLowerCase() === "female") return "Female";
    return g;
  };

  return (
    <div className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      {/* Avatar + name */}
      <div className="flex items-center gap-3">
        <img
          src={fdAvatar}
          alt="Patient avatar"
          className="h-12 w-12 shrink-0 rounded-full border border-gray-100 object-cover"
        />
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-gray-900 leading-tight">
            {patient.firstName} {patient.lastName}
          </h3>
          <p className="mt-0.5 text-xs text-gray-500">
            ID: {patient.patientId}
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-3 flex flex-col gap-2">
        <button
          type="button"
          onClick={() =>
            navigate(
              `/administrative/patient-profile/${patient.patientId}`,
              { state: { patient } },
            )
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#573FD1] px-3 py-2.5 text-sm font-medium text-white transition hover:bg-[#4a35b8]"
        >
          <Expand className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          View Patient&apos;s Info
        </button>
        <button
          type="button"
          onClick={() =>
            navigate(
              `/administrative/previous-patient-records/${patient.patientId}`,
              { state: { patient } },
            )
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#573FD1] bg-white px-3 py-2.5 text-sm font-medium text-[#573FD1] transition hover:bg-purple-50"
        >
          <Undo2 className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          Prev. Patient Records
        </button>
      </div>

      <hr className="my-3 border-gray-200" />

      {/* Prev. Vital Signs */}
      <div className="space-y-1.5">
        <h4 className="text-xs font-semibold text-[#573FD1]">
          Prev. Vital Signs :
        </h4>
        <p className="text-xs text-gray-800">
          Blood Pressure : {patient.bloodPressure}{" "}
          <span className="italic">mmHg</span>
        </p>
        <p className="text-xs text-gray-800">
          Heart Rate : 75 <span className="italic">bpm</span>
        </p>
        <p className="text-xs text-gray-800">
          Weight : 85 <span className="italic">kg</span>
          <span className="mx-2 text-gray-400">│</span>
          Height : 5&apos;99&quot;
        </p>
      </div>

      <div className="my-3" />

      {/* Contact */}
      <div className="space-y-1.5">
        <h4 className="text-xs font-semibold text-blue-600">Contact :</h4>
        <p className="text-xs text-gray-800">
          Gender : {formatGender(patient.gender)}
        </p>
        <p className="text-xs text-gray-800">Address : Lagos, Nigeria</p>
        <p className="text-xs text-gray-800">Relationship : Married</p>
        <p className="text-xs text-gray-800">
          Patient Type : {patient.patientType}
        </p>
        <p className="text-xs text-gray-800 truncate">
          Treatment Guide : Fee for Ser...
        </p>
        <p className="text-xs text-gray-800">
          Last Visits Date : {patient.lastSeen}
        </p>
        <p className="text-xs text-gray-800">
          Next Appointment : {nextAppointment}
        </p>
      </div>
    </div>
  );
};

export default PatientProfileCard;
