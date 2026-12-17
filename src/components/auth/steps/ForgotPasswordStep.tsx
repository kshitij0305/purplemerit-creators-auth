"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { CardHeading } from "../AuthCard";
import { isValidEmail, requestPasswordReset } from "@/lib/mock-api";

type Props = {
  email: string;
  onDone: () => void;
};

export default function ForgotPasswordStep({ email, onDone }: Props) {
  const [value, setValue] = useState(email);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isValidEmail(value)) {
      setError("Please enter a valid email address.");
      return;
    }
    setBusy(true);
    try {
      await requestPasswordReset(value);
      setSent(true);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <SentGlyph />
        <CardHeading
          title="Check your inbox"
          subtitle={`If an account exists for ${value}, we've sent a reset link.`}
          centered
        />
        <Button type="button" onClick={onDone}>
          Back to sign in
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <CardHeading
        title="Reset your password"
        subtitle="We'll email you a link to set a new one."
      />

      <TextField
        label="Email"
        type="email"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          if (error) setError(null);
        }}
        error={error}
        placeholder="aanya@example.com"
        autoComplete="email"
        autoFocus
      />

      <div className="mt-4">
        <Button type="submit" disabled={value.length === 0} loading={busy}>
          Send reset link
        </Button>
      </div>
    </form>
  );
}

function SentGlyph() {
  return (
    <div
      className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-sunken"
      aria-hidden="true"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-ink">
        <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
        <path d="M3 7l9 6 9-6" />
      </svg>
    </div>
  );
}
