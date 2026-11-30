"use client";

import { saveExerciseProgress, assignExercise } from "@/api/actions";
import useApiForm from "@/hooks/useApiForm";
import ActionMessage from "./ActionMessage";

export function ExerciseProgressForm({ assignment, progress = {} }) {
  const [state, submit, pending] = useApiForm(saveExerciseProgress);
  return <form onSubmit={submit} className="exercise-update-form"><input type="hidden" name="assignment_id" value={assignment.id}/><label>Completion <select name="completion_percent" defaultValue={progress.completion_percent || 0}>{[0,25,50,75,100].map((value) => <option key={value} value={value}>{value}%</option>)}</select></label><label>Minutes today <input type="number" name="minutes_spent" min="0" max="10000" defaultValue="0"/></label><ActionMessage state={state}/><button className="workspace-submit" disabled={pending}>{pending ? "Saving..." : "Save progress"}</button></form>;
}

export function AssignExerciseForm({ exerciseId }) {
  const [state, submit, pending] = useApiForm(assignExercise);
  return <form onSubmit={submit}><input type="hidden" name="exercise_id" value={exerciseId}/><ActionMessage state={state}/><button className="workspace-submit" disabled={pending}>{pending ? "Adding..." : "Add to my exercises"}</button></form>;
}
