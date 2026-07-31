import { useEffect, useReducer } from "react";
import { subscribe } from "../lib/store";

// Re-render this component whenever the store changes.
export function useStoreTick() {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => {
    const unsub = subscribe(() => force());
    return () => {
      unsub();
    };
  }, []);
}
