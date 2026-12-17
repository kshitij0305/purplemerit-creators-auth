"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  onBack?: () => void;
  /** Re-runs the entry animation and refocuses when the step changes. */
  stepKey: string;
};

/**
 * The card shell: fixed width, centred, with the small back chevron that
 * appears on every screen after the first.
 */
export default function AuthCard({ children, onBack, stepKey }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);

  // Moving focus to the card on each step keeps keyboard and screen-reader
  // users with the flow instead of stranding them at the top of the document.
  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true });
  }, [stepKey]);

  return (
    <div className="relative z-10 flex min-h-dvh items-center justify-center px-4 py-10">
      <div
        key={stepKey}
        ref={cardRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Sign in to Creators.app"
        className="animate-modal-in w-full max-w-[380px] rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.25)] outline-none"
      >
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="-ml-1 mb-3 flex h-7 w-7 items-center justify-center rounded text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

/** The hatched circle that tops the first screen. */
export function BrandMark() {
  return (
    <div
      className="mx-auto mb-4 h-12 w-12 rounded-full bg-surface-sunken bg-[repeating-linear-gradient(45deg,transparent,transparent_3px,rgba(0,0,0,0.06)_3px,rgba(0,0,0,0.06)_6px)]"
      aria-hidden="true"
    />
  );
}

export function CardHeading({
  title,
  subtitle,
  centered = false,
}: {
  title: string;
  subtitle?: string;
  centered?: boolean;
}) {
  return (
    <div className={`mb-4 ${centered ? "text-center" : ""}`}>
      <h1 className="text-[15px] font-semibold text-ink">{title}</h1>
      {subtitle && (
        <p className="mt-1 text-[12px] leading-snug text-ink-muted">{subtitle}</p>
      )}
    </div>
  );
}

/** The read-only identifier row with an Edit affordance, used after step one. */
export function IdentityRow({
  value,
  onEdit,
}: {
  value: string;
  onEdit: () => void;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-[var(--radius-field)] bg-surface-sunken px-3 py-2.5">
      <span className="truncate text-[13px] text-ink-muted">{value}</span>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 text-[12px] font-medium text-ink underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Edit
      </button>
    </div>
  );
}
