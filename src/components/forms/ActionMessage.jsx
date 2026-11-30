export default function ActionMessage({ state }) {
  if (state?.error) return <p className="action-message error" role="alert">{state.error}</p>;
  if (state?.success) return <p className="action-message success" role="status">{state.success}</p>;
  return null;
}
