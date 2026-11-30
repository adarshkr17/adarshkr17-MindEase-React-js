import { useCallback, useState } from "react";

export default function useApiForm(action, prepare = (formData) => formData) {
  const [state, setState] = useState({});
  const [pending, setPending] = useState(false);
  const submit = useCallback(async (event) => {
    event.preventDefault();
    const formData = prepare(new FormData(event.currentTarget));
    setPending(true);
    try {
      const result = await action({}, formData);
      setState(result || {});
    } catch {
      setState({ error: "Something went wrong. Please try again." });
    } finally {
      setPending(false);
    }
  }, [action, prepare]);
  return [state, submit, pending];
}
