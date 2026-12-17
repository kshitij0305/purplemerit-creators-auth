"use client";

import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label?: string;
  /** Rendered on the right of the label row, e.g. the "Use Mobile Number" toggle. */
  labelAction?: ReactNode;
  error?: string | null;
  hint?: string | null;
  success?: string | null;
  /** Content pinned inside the right edge of the field. */
  adornment?: ReactNode;
};

const TextField = forwardRef<HTMLInputElement, Props>(function TextField(
  {
    label,
    labelAction,
    error,
    hint,
    success,
    adornment,
    className = "",
    id,
    ...rest
  },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  const messageId = `${inputId}-message`;

  const border = error
    ? "border-danger focus-within:border-danger"
    : "border-line-strong focus-within:border-ink";

  return (
    <div className="w-full">
      {(label || labelAction) && (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          {label ? (
            <label
              htmlFor={inputId}
              className="text-[12px] font-medium text-ink"
            >
              {label}
            </label>
          ) : (
            <span />
          )}
          {labelAction}
        </div>
      )}

      <div
        className={`flex items-center rounded-[var(--radius-field)] border bg-surface px-3 transition-colors ${border}`}
      >
        <input
          {...rest}
          id={inputId}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint || success ? messageId : undefined}
          className={`w-full bg-transparent py-2.5 text-[13px] text-ink outline-none placeholder:text-ink-faint ${className}`}
        />
        {adornment}
      </div>

      {(error || success || hint) && (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          className={`mt-1.5 text-[11.5px] leading-snug ${
            error
              ? "text-danger"
              : success
                ? "text-success"
                : "text-ink-muted"
          }`}
        >
          {error ?? success ?? hint}
        </p>
      )}
    </div>
  );
});

export default TextField;

/** Password field with the eye toggle drawn in the wireframe. */
export function PasswordField({
  label = "Password",
  ...props
}: Omit<Props, "type" | "adornment">) {
  const [revealed, setRevealed] = useState(false);

  return (
    <TextField
      {...props}
      label={label}
      type={revealed ? "text" : "password"}
      adornment={
        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          aria-label={revealed ? "Hide password" : "Show password"}
          aria-pressed={revealed}
          className="ml-2 shrink-0 rounded p-1 text-ink-faint transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {revealed ? <EyeOff /> : <Eye />}
        </button>
      }
    />
  );
}

function Eye() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOff() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a3 3 0 0 0 4.2 4.2" />
      <path d="M9.4 5.2A9.6 9.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1" />
      <path d="M6.2 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.5 9.5 0 0 0 3.6-.7" />
    </svg>
  );
}
