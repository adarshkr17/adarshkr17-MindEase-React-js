"use client";

import { updateProfile } from "@/api/actions";
import useApiForm from "@/hooks/useApiForm";
import ActionMessage from "./ActionMessage";

export default function ProfileForm({ profile, email }) {
  const [state, action, pending] = useApiForm(updateProfile);
  return <form onSubmit={action} className="workspace-form"><label>Display name<input name="display_name" defaultValue={profile?.display_name || ""} minLength="2" maxLength="80" required/></label><label>Username<input name="username" defaultValue={profile?.username || ""} minLength="3" maxLength="24" pattern="[A-Za-z0-9_]+" required/><span className="form-hint">3–24 letters, numbers, or underscores. Usernames must be unique.</span></label><label>Phone number<input name="phone_number" type="tel" autoComplete="tel" inputMode="tel" defaultValue={profile?.phone_number || ""} required placeholder="+91 9876543210"/><span className="form-hint">Include country code. This stays private unless you share it for a booked consultation.</span></label><label>Email address<input value={email || ""} readOnly disabled/></label><label>Time zone<input name="timezone" defaultValue={profile?.timezone || "UTC"} maxLength="80"/></label><ActionMessage state={state}/><button className="workspace-submit" disabled={pending}>{pending ? "Saving..." : "Save profile"}</button></form>;
}
