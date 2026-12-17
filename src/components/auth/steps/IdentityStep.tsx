"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { BrandMark, CardHeading } from "../AuthCard";
import { isValidEmail, isValidMobile, lookupAccount } from "@/lib/mock-api";
import type { Channel } from "../AuthFlow";

type Props = {
  channel: Channel;
  initialValue: string;
  onChannelChange: (channel: Channel) => void;
  onResolved: (result: {
    identifier: string;
    accountKind: "existing" | "new";
  }) => void;
};

export default function IdentityStep({
  channel,
  initialValue,
  onChannelChange,
  onResolved,
}: Props) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isEmail = channel === "email";
  const valid = isEmail ? isValidEmail(value) : isValidMobile(value);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (!valid) {
      setError(
        isEmail
          ? "Please enter a valid email address."
          : "Please enter a valid 10-digit mobile number.",
      );
      return;
    }

    setBusy(true);
    try {
      const { kind } = await lookupAccount(value);
      onResolved({ identifier: value.trim(), accountKind: kind });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <BrandMark />
      <CardHeading
        title="Welcome to Creators.app"
        subtitle="Please sign in or sign up below."
        centered
      />

      <TextField
        label={isEmail ? "Email" : "Mobile number"}
        labelAction={
          <button
            type="button"
            onClick={() => {
              setError(null);
              setValue("");
              onChannelChange(isEmail ? "mobile" : "email");
            }}
            className="flex items-center gap-1 text-[12px] font-medium text-ink underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {isEmail ? <PhoneIcon /> : <MailIcon />}
            {isEmail ? "Use Mobile Number" : "Use Email"}
          </button>
        }
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          if (error) setError(null);
        }}
        error={error}
        type={isEmail ? "email" : "tel"}
        inputMode={isEmail ? "email" : "numeric"}
        autoComplete={isEmail ? "email" : "tel-national"}
        placeholder={isEmail ? "aanya@example.com" : "98765 43210"}
        autoFocus
        maxLength={isEmail ? undefined : 10}
      />

      <div className="mt-4">
        {/*
          Gated on "not empty" rather than "valid" on purpose. The Figma has a
          dedicated invalid-email fallback frame, which only makes sense if a
          malformed address can actually be submitted and rejected.
        */}
        <Button type="submit" disabled={value.trim().length === 0} loading={busy}>
          {isEmail ? "Continue with Email" : "Send Code"}
        </Button>
      </div>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[11px] text-ink-faint">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="space-y-2">
        <Button type="button" variant="secondary" icon={<GoogleIcon />} disabled>
          Sign in with Google
        </Button>
        <Button type="button" variant="secondary" icon={<AppleIcon />} disabled>
          Sign in with Apple
        </Button>
      </div>

      <p className="mt-4 text-center text-[11px] leading-snug text-ink-faint">
        Social sign-in is out of scope for this build.
      </p>
    </form>
  );
}

function PhoneIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="6" y="2" width="12" height="20" rx="2.5" />
      <path d="M11 18.5h2" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2.5 24 .5 14.6.5 6.5 5.9 2.6 13.7l7.8 6c1.9-5.6 7.2-10.2 13.6-10.2Z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.2-.4-4.7H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.3Z" />
      <path fill="#FBBC05" d="M10.4 28.3a14.6 14.6 0 0 1 0-8.6l-7.8-6a23.6 23.6 0 0 0 0 20.6l7.8-6Z" />
      <path fill="#34A853" d="M24 47.5c6.2 0 11.5-2 15.4-5.7l-7.5-5.8c-2 1.4-4.7 2.3-7.9 2.3-6.4 0-11.7-4.6-13.6-10.2l-7.8 6C6.5 42.1 14.6 47.5 24 47.5Z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.4 12.8c0-2.5 2-3.7 2.1-3.8-1.1-1.7-2.9-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.8-1.7 0-3.2 1-4.1 2.5-1.7 3-.4 7.5 1.3 9.9.8 1.2 1.8 2.6 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.8 1.3-2.8s-2.4-.9-2.4-3.6ZM14 5.4c.7-.8 1.1-2 1-3.2-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.5 2.9-1.3Z" />
    </svg>
  );
}
