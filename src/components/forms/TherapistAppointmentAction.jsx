"use client";

import { updateTherapistAppointment } from "@/api/actions";
import useApiForm from "@/hooks/useApiForm";
import ActionMessage from "./ActionMessage";

export default function TherapistAppointmentAction({ appointmentId, status, label, variant = "primary" }) {
  const [state, action, pending] = useApiForm(updateTherapistAppointment);
  return <form onSubmit={action} className="therapist-action-form"><input type="hidden" name="appointment_id" value={appointmentId}/><input type="hidden" name="status" value={status}/><button className={variant === "primary" ? "workspace-submit" : "text-action"} disabled={pending}>{pending ? "Saving..." : label}</button><ActionMessage state={state}/></form>;
}
