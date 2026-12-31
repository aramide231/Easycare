import { apiFetch } from "@/api/client/apClient";

export const auditActions = {
  "investigation.result_created": "Investigation result draft created",
  "investigation.result_updated": "Investigation result draft updated",
  "investigation.result_submitted": "Investigation result submitted",
  "investigation.result_verified": "Investigation result independently verified",
  "investigation.result_released": "Investigation result released",
  "investigation.result_amended": "Investigation result correction started",
  "investigation.result_voided": "Unreleased investigation result withdrawn",
  "investigation.results_listed": "Investigation results searched",
  "investigation.result_viewed": "Investigation result viewed",
  "investigation.result_history_viewed": "Investigation result history viewed",
  "investigation.result_attachment_download_authorized": "Investigation result attachment download authorized",
  "investigation.requested": "Investigation requested",
  "investigation.collected": "Investigation specimen collected",
  "investigation.processing": "Investigation processing started",
  "investigation.cancelled": "Investigation item cancelled",
  "investigation.orders_listed": "Investigation requests searched",
  "investigation.order_viewed": "Investigation request viewed",
  "investigation.queue_viewed": "Investigation queue viewed",
  "investigation.history_viewed": "Investigation request history viewed",
  "investigation.published": "Approved investigation definition published",
  "investigation.listed": "Investigation catalog searched",
  "investigation.viewed": "Investigation definition viewed",
  "investigation.schemas_viewed": "Investigation form versions viewed",
  "care.opened": "Care program opened",
  "care.completed": "Care program completed",
  "care.birth_recorded": "Individual baby recorded",
  "care.birth_linked": "Baby patient identity verified",
  "care.listed": "Care programs searched",
  "care.viewed": "Care program viewed",
  "care.form_published": "Approved care form published",
  "admission.admitted": "Patient admitted",
  "admission.allocated": "Bed allocated",
  "admission.transferred": "Patient transferred",
  "admission.released": "Bed released",
  "admission.discharge_authorized": "Discharge authorized",
  "admission.discharged": "Discharge completed",
  "admission.listed": "Admissions searched",
  "admission.viewed": "Admission viewed",
  "admission.history_viewed": "Admission history viewed",
  "location.created": "Ward or bed created",
  "location.updated": "Ward or bed updated",
  "location.listed": "Wards or beds searched",
  "location.viewed": "Ward or bed viewed",
  "prescription.created": "Prescription draft created",
  "prescription.updated": "Prescription draft updated",
  "prescription.signed": "Prescription signed",
  "prescription.amended": "Prescription corrected",
  "prescription.voided": "Prescription voided",
  "prescription.stopped": "Prescription stopped",
  "prescription.completed": "Prescription completed",
  "medication.administer_late": "Late dose recorded after a prescription ended",
  "prescription.listed": "Prescriptions searched",
  "prescription.viewed": "Prescription viewed",
  "prescription.history_viewed": "Prescription revisions viewed",
  "patient.history_viewed": "Patient clinical history viewed",
  "clinical.created": "Clinical draft created",
  "clinical.updated": "Clinical draft updated",
  "clinical.signed": "Clinical record signed",
  "clinical.amended": "Clinical record corrected",
  "clinical.voided": "Clinical record voided",
  "clinical.listed": "Clinical records searched",
  "clinical.viewed": "Clinical record viewed",
  "clinical.history_viewed": "Clinical history viewed",
  "appointment.attended": "Appointment arrival recorded",
  "encounter.opened": "Visit opened",
  "encounter.assigned": "Clinician assigned",
  "encounter.reassigned": "Clinician reassigned",
  "encounter.accepted": "Visit accepted by clinician",
  "encounter.completed": "Visit completed",
  "encounter.cancelled": "Visit cancelled",
  "encounter.listed": "Visit queues searched",
  "encounter.viewed": "Visit viewed",
  "encounter.history_viewed": "Visit history viewed",
  "appointment.created": "Appointment booked",
  "appointment.updated": "Booking details updated",
  "appointment.rescheduled": "Appointment rescheduled",
  "appointment.confirmed": "Appointment confirmed",
  "appointment.cancelled": "Appointment cancelled",
  "appointment.no_show": "Appointment marked no-show",
  "appointment.listed": "Bookings searched",
  "appointment.viewed": "Booking viewed",
  "appointment.history_viewed": "Booking history viewed",
  "patient.created": "Patient registered",
  "patient.updated": "Patient details updated",
  "patient.listed": "Patient registry searched",
  "patient.viewed": "Patient record viewed",
  "patient.duplicates_checked": "Patient duplicates checked",
  "patient.flagged": "Patient flag added",
  "patient.flag_resolved": "Patient flag resolved",
  "patient.flags_viewed": "Patient flags viewed",
  "patient.allergy_recorded": "Allergy recorded",
  "patient.no_allergies_confirmed": "No known allergies recorded",
  "patient.allergy_marked_error": "Allergy entry marked as an error",
  "patient.allergies_viewed": "Allergy list viewed",
  "patient.allergies_seen": "Allergy list confirmed as seen",
  "patient.card_changed": "Patient card changed",
  "patient.card_history_viewed": "Patient card history viewed",
  "patient.access_restricted": "Patient access restricted",
  "patient.access_restored": "Patient access restored",
  "patient.access_state_viewed": "Patient access state viewed",
  "patient.merge_requested": "Patient merge requested",
  "patient.merge_approved": "Patient merge approved",
  "patient.merge_rejected": "Patient merge rejected",
  "patient.merge_cancelled": "Patient merge cancelled",
  "patient.merge_requests_viewed": "Patient merge requests viewed",
  "command.replayed": "Previous save confirmed",
  "file.uploaded": "File uploaded",
  "file.listed": "File list viewed",
  "file.viewed": "File details viewed",
  "file.download_authorized": "File download authorized",
  "file.integrity_checked": "File integrity checked",
  "staff.created": "Staff account created",
  "staff.updated": "Staff account updated",
  "staff.recovery_issued": "Recovery code issued",
  "staff.password_reset": "Password reset",
  "role.permission_granted": "Role permission granted",
  "role.permission_revoked": "Role permission revoked",
  "auth.login": "Sign in",
  "auth.logout": "Sign out",
  "audit.viewed": "Audit history viewed",
} as const;
export interface AuditEvent {
  id: number;
  action: keyof typeof auditActions;
  outcome: "succeeded" | "denied" | "failed";
  channel: "http" | "console";
  actor_id: number | null;
  subject_type: "staff" | "role" | "audit" | "file" | "patient" | "appointment" | "encounter" | "clinical" | "admission" | "ward" | "bed" | "care_program" | "care_form" | "investigation_test" | "investigation_order" | "investigation_result";
  subject_id: number | null;
  request_id: string;
  occurred_at: string;
  safe_summary: Record<string, string | number | boolean | string[] | null>;
}
export interface AuditFilters {
  action: string; outcome: string; channel: string; actor_id: string;
  subject_type: string; subject_id: string; from: string; to: string;
}
export interface AuditPage {
  data: AuditEvent[];
  through_id: number;
  meta: { current_page: number; last_page: number; total: number };
}
export function listAuditEvents(filters: AuditFilters, page: number, throughId?: number, signal?: AbortSignal) {
  const query = new URLSearchParams({ page: String(page), per_page: "20" });
  for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
  if (throughId !== undefined) query.set("through_id", String(throughId));
  return apiFetch<AuditPage>("/audit-events?" + query, { signal });
}
