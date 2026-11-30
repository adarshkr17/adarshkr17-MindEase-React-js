"use client";

import { saveSessionSummary } from "@/api/actions";
import useApiForm from "@/hooks/useApiForm";
import ActionMessage from "./ActionMessage";

export default function SessionSummaryForm({ appointmentId }) {
  const [state, action, pending] = useApiForm(saveSessionSummary);
  return <details className="summary-editor"><summary>Add or update a written session summary</summary><form onSubmit={action} className="workspace-form"><input type="hidden" name="appointment_id" value={appointmentId}/><label>Summary title<input name="title" maxLength="160" required placeholder="Consultation summary"/></label><label>Summary<textarea name="summary" maxLength="5000" rows="4" required/></label><label>Duration in minutes<input name="duration_minutes" type="number" min="0" max="300" required/></label><label className="checkbox-field"><input type="checkbox" name="patient_authorized"/> Share this summary with the patient</label><ActionMessage state={state}/><button className="workspace-submit" disabled={pending}>{pending ? "Saving..." : "Save summary"}</button></form></details>;
}
