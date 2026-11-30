type RetryNoticeProps = {
  message: string;
  retrying: boolean;
  onRetry: () => void;
};

export function RetryNotice({ message, retrying, onRetry }: RetryNoticeProps) {
  return (
    <div className="rounded-lg border border-red-300 p-5 dark:border-red-800">
      {/* Only the message is the alert: the button label changes on every
          retry and would make screen readers read the whole alert again. */}
      <p role="alert">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-3 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
      >
        {retrying ? "Retrying…" : "Try again"}
      </button>
    </div>
  );
}
