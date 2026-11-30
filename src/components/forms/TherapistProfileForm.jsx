"use client";

import { updateTherapistProfile } from "@/api/actions";
import useApiForm from "@/hooks/useApiForm";
import ActionMessage from "./ActionMessage";

export default function TherapistProfileForm({ profile, userName }) {
  const [state, action, pending] = useApiForm(updateTherapistProfile);
  return <form onSubmit={action} className="workspace-form">
    <label>Public name<input name="public_name" defaultValue={profile?.publicName || userName || ""} minLength="2" maxLength="80" required/></label>
    <label>Specialization<input name="specialization" defaultValue={profile?.specialization || ""} minLength="2" maxLength="120" required placeholder="For example, anxiety and stress"/></label>
    <label>Areas where you can help<input name="areas_of_support" defaultValue={profile?.areasOfSupport || ""} maxLength="400" placeholder="For example: anxiety, grief, work stress"/><span className="form-hint">Separate topics with commas so patients can quickly see if you can help.</span></label>
    <label>Your therapeutic approach<input name="therapeutic_approach" defaultValue={profile?.therapeuticApproach || ""} maxLength="160" placeholder="For example: CBT, mindfulness, person-centered"/></label>
    <label>Languages you support<input name="languages" defaultValue={profile?.languages || ""} maxLength="160" placeholder="For example: English, Hindi, Urdu"/></label>
    <label>About your practice<textarea name="biography" defaultValue={profile?.biography || ""} rows="4" maxLength="1200" placeholder="Tell patients about your experience and how you work."/></label>
    <label>What can a patient expect in the first session?<textarea name="first_session" defaultValue={profile?.firstSession || ""} rows="3" maxLength="700" placeholder="Explain how you start, what you may ask, and how you make the conversation comfortable."/></label>
    <label>Years of experience<input name="years_experience" type="number" defaultValue={profile?.yearsExperience ?? 0} min="0" max="80" required/></label>
    <label>Consultation length<select name="session_duration" defaultValue={profile?.sessionDurationMinutes ?? 50}><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="50">50 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option><option value="120">120 minutes</option></select></label>
    <label className="checkbox-field"><input type="checkbox" name="accepting_bookings" defaultChecked={profile?.acceptingBookings !== false}/> Show my profile and accept new consultation requests</label>
    <p className="form-hint">Turning this off hides your profile from new bookings. Existing sessions and messages remain available.</p>
    <ActionMessage state={state}/>
    <button className="workspace-submit" disabled={pending}>{pending ? "Saving profile..." : "Save therapist profile"}</button>
  </form>;
}
