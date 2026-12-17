"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/TextField";
import { CardHeading, IdentityRow } from "../AuthCard";
import { signIn } from "@/lib/mock-api";

type Props = {
  email: string;
  onEdit: () => void;
  onForgot: () => void;
  onSuccess: () => void;
};

export default function PasswordStep({
  email,
  onEdit,
  onForgot,
  onSuccess,
}: Props) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await signIn(email, password);
      if (result.ok) {
        onSuccess();
      } else {
        setError(result.message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <IdentityRow value={email} onEdit={onEdit} />
      <CardHeading
        title="Enter your password"
        subtitle="Welcome back! Enter your password to continue."
      />

      <PasswordField
        label=""
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          if (error) setError(null);
        }}
        error={error}
        placeholder="Enter your password"
        autoComplete="current-password"
        autoFocus
      />

      <div className="mt-2 mb-4 text-right">
        <button
          type="button"
          onClick={onForgot}
          className="text-[12px] font-medium text-ink underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Forgot password?
        </button>
      </div>

      <Button type="submit" disabled={password.length === 0} loading={busy}>
        Log In
      </Button>

      <p className="mt-4 text-center text-[11px] leading-snug text-ink-faint">
        Demo password: Password123!
      </p>
    </form>
  );
}
