"use client";

import { saveJournal } from "@/api/actions";
import useApiForm from "@/hooks/useApiForm";
import ActionMessage from "./ActionMessage";

export default function JournalForm() {
  const [state, action, pending] = useApiForm(saveJournal);
  return <form onSubmit={action} className="workspace-form"><label>Title<input name="title" maxLength="160" placeholder="A note to yourself"/></label><label>Your entry<textarea name="body" rows="7" maxLength="10000" required placeholder="Write privately. Only you can read your journal entries."/></label><ActionMessage state={state}/><button className="workspace-submit" disabled={pending}>{pending ? "Saving..." : "Save private entry"}</button></form>;
}
