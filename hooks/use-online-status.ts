import { useSyncExternalStore } from "react";

// Outside the hook so React gets the same function on every render and does
// not resubscribe.
function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);

  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

// The server cannot know whether the browser is online, so it renders as
// online. React uses that same value while hydrating, so the HTML matches,
// and then re-renders with `navigator.onLine`.
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
}
