"use client";

import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react";

type Props = {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  invalid?: boolean;
  disabled?: boolean;
  /** Fired when the last box is filled, so the user doesn't have to click Verify. */
  onComplete?: (code: string) => void;
};

/**
 * Six separate boxes, as drawn. The fiddly parts are the ones people actually
 * hit: pasting a whole code, backspacing out of an empty box, and arrow keys.
 */
export default function OtpInput({
  value,
  onChange,
  length = 6,
  invalid = false,
  disabled = false,
  onComplete,
}: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  // Keystrokes can arrive faster than React commits state (autofill, a paste
  // expanded by the OS, or just quick typing). Reading the code from a ref
  // means each handler sees what the previous one wrote, not a stale render.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  const commit = (next: string) => {
    latest.current = next;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index));
    refs.current[clamped]?.focus();
    refs.current[clamped]?.select();
  };

  const handleInput = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;

    // Typing into the middle replaces from that position onward.
    const chars = latest.current.padEnd(length, " ").split("");
    for (let i = 0; i < digits.length && index + i < length; i++) {
      chars[index + i] = digits[i];
    }
    const next = chars.join("").replace(/\s/g, "").slice(0, length);

    commit(next);
    focusBox(index + digits.length);
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const chars = latest.current.split("");

      if (chars[index]) {
        chars[index] = "";
        commit(chars.join("").replace(/\s/g, ""));
        return;
      }
      // Empty box: step back and clear the previous one.
      if (index > 0) {
        chars[index - 1] = "";
        commit(chars.join("").replace(/\s/g, ""));
        focusBox(index - 1);
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const digits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!digits) return;
    commit(digits);
    focusBox(digits.length);
  };

  return (
    <div
      className="flex items-center justify-between gap-2"
      role="group"
      aria-label={`${length}-digit verification code`}
    >
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          value={value[index] ?? ""}
          onChange={(e) => handleInput(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          autoFocus={index === 0}
          aria-label={`Digit ${index + 1}`}
          aria-invalid={invalid || undefined}
          className={`h-11 w-full min-w-0 rounded-[var(--radius-field)] border text-center text-[15px] font-medium text-ink outline-none transition-colors disabled:bg-surface-sunken disabled:text-ink-faint ${
            invalid
              ? "border-danger focus:border-danger"
              : "border-line-strong focus:border-ink"
          }`}
        />
      ))}
    </div>
  );
}
