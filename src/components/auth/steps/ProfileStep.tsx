"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { CardHeading } from "../AuthCard";
import CropModal from "../CropModal";
import {
  AVATAR_LIMIT_LABEL,
  checkUsername,
  completeProfile,
  uploadAvatar,
  type AvatarFailure,
} from "@/lib/mock-api";

type Props = { onSuccess: () => void };

type UsernameVerdict =
  | { status: "available" }
  | { status: "taken"; message: string };

/** What the field shows right now, derived rather than stored. */
type UsernameState = { status: "idle" } | { status: "checking" } | UsernameVerdict;

const AVATAR_ERRORS: Record<AvatarFailure, string> = {
  "too-large": `That image is over ${AVATAR_LIMIT_LABEL}. Please choose a smaller one.`,
  "upload-failed": "Upload failed. Please try again.",
  "wrong-type": "That file isn't an image.",
};

export default function ProfileStep({ onSuccess }: Props) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  /**
   * The last verdict together with the exact value it was for. Keeping the
   * value alongside the result means the display state can be derived, so
   * editing the field shows "checking" again without an extra setState.
   */
  const [verdict, setVerdict] = useState<
    { for: string; result: UsernameVerdict } | null
  >(null);

  const trimmedUsername = username.trim();

  const usernameState: UsernameState = !trimmedUsername
    ? { status: "idle" }
    : verdict && verdict.for === trimmedUsername
      ? verdict.result
      : { status: "checking" };

  const [avatar, setAvatar] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [busy, setBusy] = useState(false);

  // Debounced availability check, so it doesn't fire on every keystroke.
  useEffect(() => {
    if (!trimmedUsername) return;

    let cancelled = false;
    const id = setTimeout(async () => {
      const result = await checkUsername(trimmedUsername);
      if (cancelled) return;
      setVerdict({
        for: trimmedUsername,
        result: result.available
          ? { status: "available" }
          : { status: "taken", message: result.message ?? "Not available." },
      });
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [trimmedUsername]);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setAvatarError(null);
    setUploading(true);
    try {
      const result = await uploadAvatar(file);
      if (result.ok) {
        setCropSrc(result.url);
      } else {
        setAvatarError(AVATAR_ERRORS[result.reason]);
      }
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const ready =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    usernameState.status === "available";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    try {
      await completeProfile({ firstName, lastName, username });
      onSuccess();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate>
        <CardHeading
          title="Complete your profile"
          subtitle="This is how we'll show you to other people."
          centered
        />

        <div className="mb-5 flex justify-center">
          <div className="relative">
            <div className="h-16 w-16 overflow-hidden rounded-full bg-surface-sunken">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar}
                  alt="Your profile photo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <PersonGlyph />
              )}
            </div>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              aria-label={avatar ? "Change profile photo" : "Add profile photo"}
              className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-ink text-white transition-colors hover:bg-black disabled:bg-ink-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {uploading ? (
                <span className="block h-2.5 w-2.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              )}
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
          </div>
        </div>

        {avatarError && (
          <p
            role="alert"
            className="mb-4 rounded-[var(--radius-field)] bg-danger-soft px-3 py-2 text-center text-[11.5px] text-danger"
          >
            {avatarError}
          </p>
        )}

        <div className="mb-3 flex gap-3">
          <TextField
            label="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Aanya"
            autoComplete="given-name"
            autoFocus
          />
          <TextField
            label="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Kapoor"
            autoComplete="family-name"
          />
        </div>

        <TextField
          label="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          placeholder="aanyakapoor"
          autoComplete="off"
          spellCheck={false}
          error={usernameState.status === "taken" ? usernameState.message : null}
          success={
            usernameState.status === "available" ? "That username is free." : null
          }
          hint={usernameState.status === "checking" ? "Checking…" : null}
          adornment={
            usernameState.status === "available" ? (
              <CheckGlyph />
            ) : usernameState.status === "taken" ? (
              <CrossGlyph />
            ) : null
          }
        />

        <p className="mt-4 text-[11px] leading-snug text-ink-faint">
          By continuing you agree to our Terms of Service and Privacy Policy.
        </p>

        <div className="mt-4">
          <Button type="submit" disabled={!ready} loading={busy}>
            Continue
          </Button>
        </div>

        <p className="mt-4 text-center text-[11px] leading-snug text-ink-faint">
          Try “aanya” for the taken state, or a file over {AVATAR_LIMIT_LABEL}.
        </p>
      </form>

      {cropSrc && (
        <CropModal
          src={cropSrc}
          onCancel={() => setCropSrc(null)}
          onApply={(dataUrl) => {
            setAvatar(dataUrl);
            setCropSrc(null);
          }}
        />
      )}
    </>
  );
}

function PersonGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full p-3 text-ink-faint" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0Z" />
    </svg>
  );
}

function CheckGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="ml-2 shrink-0 text-success" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function CrossGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="ml-2 shrink-0 text-danger" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
