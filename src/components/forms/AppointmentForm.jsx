"use client";

import { createAppointment } from "@/api/actions";
import useApiForm from "@/hooks/useApiForm";
import ActionMessage from "./ActionMessage";
import { useMemo, useState } from "react";

export default function AppointmentForm({ therapists, selectedTherapist, busySlots = [] }) {
  const [therapistId, setTherapistId] = useState(selectedTherapist || "");
  const [startsAt, setStartsAt] = useState("");
  const selectedProfile = therapists.find((therapist) => therapist.user_id === therapistId);
  const isBooked = useMemo(() => {
    if (!selectedProfile || !startsAt) return false;
    const start = new Date(startsAt).getTime();
    const end = start + selectedProfile.session_duration_minutes * 60000;
    return busySlots.some((slot) => slot.therapist_id === therapistId
      && new Date(slot.starts_at).getTime() < end
      && new Date(slot.ends_at).getTime() > start);
  }, [busySlots, selectedProfile, startsAt, therapistId]);
  const [state, action, pending] = useApiForm(createAppointment, (formData) => {
    const localStart = String(formData.get("starts_at") || "");
    if (localStart) formData.set("starts_at", new Date(localStart).toISOString());
    return formData;
  });
  return <form onSubmit={action} className="workspace-form"><label>Therapist<select name="therapist_id" required value={therapistId} onChange={(event) => setTherapistId(event.target.value)}><option value="" disabled>Select a therapist</option>{therapists.map((therapist) => <option value={therapist.user_id} key={therapist.user_id}>{therapist.public_name} - {therapist.specialization}</option>)}</select></label><label>Date and time<input name="starts_at" type="datetime-local" required value={startsAt} onChange={(event) => setStartsAt(event.target.value)}/></label><p className={`availability-note ${isBooked ? "is-booked" : selectedProfile && startsAt ? "is-open" : ""}`} role="status">{!selectedProfile || !startsAt ? "Choose a therapist and time to check availability." : isBooked ? "This therapist is already booked for that time. Choose another time." : "This time appears open. Availability will be checked again when you submit."}</p><label>Note for your therapist (optional)<textarea name="patient_note" rows="3" maxLength="1000" placeholder="Share anything that may help prepare for your consultation."/></label><label className="checkbox-field"><input type="checkbox" name="share_profile"/> Share my display name and username with this therapist</label><p className="form-hint">Your account profile stays private unless you choose to share it for this request. Your anonymous chat name is still used in the conversation.</p><label className="checkbox-field"><input type="checkbox" name="share_phone"/> Share my phone number with this therapist so they can call me about this consultation</label><p className="form-hint">Your phone number stays private unless you choose to share it here. If shared, only the therapist for this consultation can see it after accepting your request.</p><ActionMessage state={state}/><button className="workspace-submit" disabled={pending || isBooked || !therapists.length}>{pending ? "Sending request..." : isBooked ? "Choose another time" : "Request consultation"}</button></form>;
}
