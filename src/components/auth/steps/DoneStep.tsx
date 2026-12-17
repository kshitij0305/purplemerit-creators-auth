"use client";

import Button from "@/components/ui/Button";
import { CardHeading } from "../AuthCard";

type Props = {
  identifier: string;
  onRestart: () => void;
};

export default function DoneStep({ identifier, onRestart }: Props) {
  return (
    <div className="text-center">
      <div
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-sunken"
        aria-hidden="true"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-success"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>

      <CardHeading
        title="You're in"
        subtitle={`Signed in as ${identifier}.`}
        centered
      />

      <p className="mb-5 text-[11.5px] leading-snug text-ink-muted">
        The booking flow continues from here. This build covers the registration
        and login screens only.
      </p>

      <Button type="button" variant="secondary" onClick={onRestart}>
        Run the flow again
      </Button>
    </div>
  );
}
