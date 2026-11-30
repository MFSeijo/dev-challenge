import { useId } from "react";

type UserIdFieldProps = {
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
};

export function UserIdField({ value, invalid, onChange }: UserIdFieldProps) {
  const inputId = useId();
  const messageId = useId();

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-medium">
        Filter by user ID
      </label>
      <input
        id={inputId}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={messageId}
        className="mt-1 w-full max-w-xs rounded-md border border-neutral-300 bg-transparent px-3 py-2 aria-[invalid=true]:border-red-500 dark:border-neutral-700"
      />
      {invalid ? (
        <p
          id={messageId}
          role="alert"
          className="mt-1 text-sm text-red-700 dark:text-red-400"
        >
          Enter a positive whole number, like 3, or clear the box to see every
          post.
        </p>
      ) : (
        <p
          id={messageId}
          className="mt-1 text-sm text-neutral-500 dark:text-neutral-400"
        >
          Leave it empty to see every post.
        </p>
      )}
    </div>
  );
}
