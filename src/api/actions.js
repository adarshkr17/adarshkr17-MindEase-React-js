async function sendAction(name, first, second) {
  const formData = second instanceof FormData ? second : first instanceof FormData ? first : null;
  const body = formData ? Object.fromEntries(formData.entries()) : (first || {});
  const response = await fetch(`/api/actions/${name}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    credentials: "same-origin", body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (response.status === 401) { window.location.assign("/login"); return result; }
  if (response.ok && result.success !== "") window.dispatchEvent(new Event("mindease:data-changed"));
  return result;
}

export function submitAction(action) {
  return async (event) => {
    event.preventDefault();
    return action({}, new FormData(event.currentTarget));
  };
}

export const saveMood = (...args) => sendAction("save-mood", ...args);
export const saveJournal = (...args) => sendAction("save-journal", ...args);
export const deleteJournalEntry = (...args) => sendAction("delete-journal", ...args);
export const saveGoal = (...args) => sendAction("save-goal", ...args);
export const updateGoalProgress = (...args) => sendAction("update-goal", ...args);
export const createAppointment = (...args) => sendAction("create-appointment", ...args);
export const cancelAppointment = (...args) => sendAction("cancel-appointment", ...args);
export const updateProfile = (...args) => sendAction("update-profile", ...args);
export const updateTherapistProfile = (...args) => sendAction("update-therapist-profile", ...args);
export const markResourceComplete = (...args) => sendAction("mark-resource", ...args);
export const saveExerciseProgress = (...args) => sendAction("save-exercise-progress", ...args);
export const assignExercise = (...args) => sendAction("assign-exercise", ...args);
export const sendConsultationMessage = (...args) => sendAction("send-message", ...args);
export const updateTherapistAppointment = (...args) => sendAction("therapist-appointment", ...args);
export const saveSessionSummary = (...args) => sendAction("session-summary", ...args);
async function sendAuth(path, first, second) {
  const formData = second instanceof FormData ? second : first instanceof FormData ? first : null;
  const body = formData ? Object.fromEntries(formData.entries()) : (first || {});
  const response = await fetch(`/api/auth/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) });
  const result = await response.json().catch(() => ({}));
  if (response.ok && path === "logout") window.dispatchEvent(new Event("mindease:data-changed"));
  return result;
}
export const signIn = (...args) => sendAuth("login", ...args);
export const signUp = (...args) => sendAuth("register", ...args);
export const signOut = () => sendAuth("logout", {});
export const requestPasswordReset = (...args) => sendAuth("password-reset", ...args);
export const updatePassword = (...args) => sendAction("update-password", ...args);
export const deleteAccount = (...args) => sendAction("delete-account", ...args);
