"use client";

import { useMemo, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/TextField";
import { CardHeading, IdentityRow } from "../AuthCard";
import { createAccount, scorePassword } from "@/lib/mock-api";

type Props = {
  email: string;
  onEdit: () => void;
  onSuccess: () => void;
};

export default function CreatePasswordStep({
  email,
  onEdit,
  onSuccess,
}: Props) {
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const strength = useMemo(() => scorePassword(password), [password]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    setError(null);

    if (!strength.acceptable) {
      setError("That password is too weak. Please meet all requirements.");
      return;
    }

    setBusy(true);
    try {
      const result = await createAccount(email, password);
      if (result.ok) {
        onSuccess();
      } else {
        setError(result.message);
      }
    } finally {
      setBusy(false);
    }
  }

  const showWeakness = touched && password.length > 0 && !strength.acceptable;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <IdentityRow value={email} onEdit={onEdit} />
      <CardHeading
        title="Create a password"
        subtitle="You're creating a new Creators.app account."
      />

      <PasswordField
        label=""
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          if (error) setError(null);
        }}
        onBlur={() => setTouched(true)}
        error={error}
        placeholder="Create a password"
        autoComplete="new-password"
        autoFocus
      />

      {password.length > 0 && (
        <div className="mt-3">
          <div className="flex items-center gap-2">
            <div className="flex h-1 flex-1 gap-1" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`h-full flex-1 rounded-full transition-colors ${
                    i < strength.score
                      ? strength.score === 3
                        ? "bg-success"
                        : "bg-ink"
                      : "bg-line"
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-medium text-ink-muted">
              {strength.label}
            </span>
          </div>

          {showWeakness && (
            <ul className="mt-2 space-y-0.5">
              {strength.unmet.map((item) => (
                <li key={item} className="text-[11.5px] text-danger">
                  • {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-4">
        <Button type="submit" disabled={password.length === 0} loading={busy}>
          Create account
        </Button>
      </div>

      <p className="mt-4 text-center text-[11px] leading-snug text-ink-faint">
        Try “abc” to see the weak-password state.
      </p>
    </form>
  );
}
