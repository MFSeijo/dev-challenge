export function OfflineNotice({ offline }: { offline: boolean }) {
  // Always rendered, even when empty: screen readers only announce changes
  // inside a live region that was already on the page.
  return (
    <div
      role="status"
      className={
        offline
          ? "mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
          : undefined
      }
    >
      {offline &&
        "You are offline. The posts will refresh on their own when your connection comes back."}
    </div>
  );
}
