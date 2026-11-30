"use client";

import { saveGoal } from "@/api/actions";
import useApiForm from "@/hooks/useApiForm";
import ActionMessage from "./ActionMessage";

export default function GoalForm() {
  const [state, action, pending] = useApiForm(saveGoal);
  return <form onSubmit={action} className="workspace-form"><label>Goal<input name="title" minLength="2" maxLength="160" required placeholder="For example, take a mindful break each day"/></label><label>Why this matters to you (optional)<textarea name="description" rows="3" maxLength="1000"/></label><label>Target date (optional)<input type="date" name="due_on"/></label><ActionMessage state={state}/><button className="workspace-submit" disabled={pending}>{pending ? "Saving..." : "Add wellness goal"}</button></form>;
}
