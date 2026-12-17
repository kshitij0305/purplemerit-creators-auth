"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import OtpInput from "@/components/ui/OtpInput";
import { CardHeading, IdentityRow } from "../AuthCard";
import { sendOtp, verifyOtp } from "@/lib/mock-api";

type Props = {
  destination: string;
  onEdit: () => void;
  onSuccess: () => void;
};

const RESEND_SECONDS = 30;

export default function OtpStep({ destination, onEdit, onSuccess }: Props) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  // Bumped on every rejected code. Used as the input's key so it remounts and
  // the caret lands back in the first box instead of nowhere.
  const [attempt, setAttempt] = useState(0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const submit = useCallback(
    async (value: string) => {
      if (value.length !== 6) return;
      setError(null);
      setBusy(true);
      try {
        const result = await verifyOtp(value);
        if (result.ok) {
          onSuccess();
        } else {
          setError(result.message);
          setCode("");
          setAttempt((n) => n + 1);
        }
      } finally {
        setBusy(false);
      }
    },
    [onSuccess],
  );

  async function handleResend() {
    setResending(true);
    setError(null);
    setCode("");
    setAttempt((n) => n + 1);
    try {
      await sendOtp(destination);
      setSecondsLeft(RESEND_SECONDS);
    } finally {
      setResending(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit(code);
  }

  const mmss = `00:${String(Math.max(0, secondsLeft)).padStart(2, "0")}`;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <IdentityRow value={destination} onEdit={onEdit} />
      <CardHeading
        title="Enter verification code"
        subtitle={`We sent a 6-digit code to ${destination}.`}
      />

      <OtpInput
        key={attempt}
        value={code}
        onChange={(next) => {
          setCode(next);
          if (error) setError(null);
        }}
        onComplete={(value) => void submit(value)}
        invalid={Boolean(error)}
        disabled={busy}
      />

      {error && (
        <p role="alert" className="mt-2 text-[11.5px] text-danger">
          {error}
        </p>
      )}

      <div className="mt-3 text-center">
        {secondsLeft > 0 ? (
          <p className="text-[11.5px] text-ink-muted">
            Resend code in <span className="font-medium text-ink">{mmss}</span>
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="text-[12px] font-medium text-ink underline-offset-2 hover:underline disabled:text-ink-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {resending ? "Sending…" : "Resend code"}
          </button>
        )}
      </div>

      <div className="mt-4">
        <Button type="submit" disabled={code.length !== 6} loading={busy}>
          Verify
        </Button>
      </div>

      <p className="mt-4 text-center text-[11px] leading-snug text-ink-faint">
        Demo code: 123456
      </p>
    </form>
  );
}
