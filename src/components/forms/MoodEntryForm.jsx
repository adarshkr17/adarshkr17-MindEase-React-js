"use client";

import { saveMood } from "@/api/actions";
import useApiForm from "@/hooks/useApiForm";
import ActionMessage from "./ActionMessage";

export default function MoodEntryForm() {
  const [state, action, pending] = useApiForm(saveMood);
  return <form onSubmit={action} className="workspace-form"><label>How are you feeling today?<select name="mood_score" defaultValue="" required><option value="" disabled>Choose a score</option>{Array.from({ length: 10 }, (_, index) => <option value={index + 1} key={index + 1}>{index + 1} - {index === 0 ? "Very low" : index === 9 ? "Great" : "Somewhere in between"}</option>)}</select></label><label>Notes (optional)<textarea name="notes" rows="4" maxLength="2000" placeholder="Anything you would like to remember about today?"/></label><ActionMessage state={state}/><button className="workspace-submit" disabled={pending}>{pending ? "Saving..." : "Save mood entry"}</button></form>;
}
