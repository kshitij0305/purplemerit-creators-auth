"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  loading?: boolean;
  icon?: ReactNode;
};

/**
 * The wireframe draws two clearly different button states: a solid black
 * enabled button and a flat light-grey disabled one. That distinction is the
 * main visual signal in the flow, so it is modelled explicitly rather than
 * left to a default opacity.
 */
const base =
  "inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-field)] " +
  "px-4 py-2.5 text-[13px] font-medium transition-colors duration-150 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink " +
  "disabled:cursor-not-allowed";

const variants: Record<Variant, { on: string; off: string }> = {
  primary: {
    on: "bg-ink text-white hover:bg-black",
    off: "bg-surface-sunken text-ink-faint",
  },
  secondary: {
    on: "border border-line-strong bg-surface text-ink hover:bg-surface-sunken",
    off: "border border-line bg-surface text-ink-faint",
  },
  ghost: {
    on: "text-ink hover:bg-surface-sunken",
    off: "text-ink-faint",
  },
};

export default function Button({
  variant = "primary",
  loading = false,
  icon,
  disabled,
  children,
  className = "",
  ...rest
}: Props) {
  const inactive = disabled || loading;
  const tone = variants[variant][inactive ? "off" : "on"];

  return (
    <button
      {...rest}
      disabled={inactive}
      aria-busy={loading || undefined}
      className={`${base} ${tone} ${className}`}
    >
      {loading ? (
        <>
          <Spinner />
          <span>Please wait…</span>
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  );
}

function Spinner() {
  return (
    <svg
      className="h-3.5 w-3.5 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
