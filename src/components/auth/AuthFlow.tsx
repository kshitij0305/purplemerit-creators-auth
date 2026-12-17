"use client";

import { useCallback, useState } from "react";
import AuthCard from "./AuthCard";
import IdentityStep from "./steps/IdentityStep";
import PasswordStep from "./steps/PasswordStep";
import CreatePasswordStep from "./steps/CreatePasswordStep";
import OtpStep from "./steps/OtpStep";
import ProfileStep from "./steps/ProfileStep";
import ForgotPasswordStep from "./steps/ForgotPasswordStep";
import DoneStep from "./steps/DoneStep";

export type Channel = "email" | "mobile";

export type Step =
  | "identity"
  | "password"
  | "create-password"
  | "otp"
  | "profile"
  | "forgot"
  | "done";

export type FlowState = {
  step: Step;
  channel: Channel;
  /** Email address or 10-digit mobile number, depending on channel. */
  identifier: string;
  /** Set once the account lookup resolves. */
  accountKind: "existing" | "new" | null;
};

const INITIAL: FlowState = {
  step: "identity",
  channel: "email",
  identifier: "",
  accountKind: null,
};

export default function AuthFlow() {
  const [state, setState] = useState<FlowState>(INITIAL);
  const patch = useCallback(
    (next: Partial<FlowState>) => setState((s) => ({ ...s, ...next })),
    [],
  );

  const toIdentity = useCallback(
    () => patch({ step: "identity", accountKind: null }),
    [patch],
  );

  const prettyIdentifier =
    state.channel === "mobile" ? `+91 ${state.identifier}` : state.identifier;

  // Which screen the back chevron returns to. The first screen and the
  // terminal screen have none.
  const backTarget: Partial<Record<Step, () => void>> = {
    password: toIdentity,
    "create-password": toIdentity,
    forgot: () => patch({ step: "password" }),
    otp: () =>
      patch({
        step: state.channel === "mobile" ? "identity" : "create-password",
      }),
  };

  return (
    <AuthCard stepKey={state.step} onBack={backTarget[state.step]}>
      {state.step === "identity" && (
        <IdentityStep
          channel={state.channel}
          initialValue={state.identifier}
          onChannelChange={(channel) => patch({ channel, identifier: "" })}
          onResolved={({ identifier, accountKind }) => {
            // Mobile always verifies by code; email branches on whether the
            // account already exists.
            if (state.channel === "mobile") {
              patch({ identifier, accountKind, step: "otp" });
              return;
            }
            patch({
              identifier,
              accountKind,
              step: accountKind === "existing" ? "password" : "create-password",
            });
          }}
        />
      )}

      {state.step === "password" && (
        <PasswordStep
          email={state.identifier}
          onEdit={toIdentity}
          onForgot={() => patch({ step: "forgot" })}
          onSuccess={() => patch({ step: "done" })}
        />
      )}

      {state.step === "create-password" && (
        <CreatePasswordStep
          email={state.identifier}
          onEdit={toIdentity}
          onSuccess={() => patch({ step: "otp" })}
        />
      )}

      {state.step === "otp" && (
        <OtpStep
          destination={prettyIdentifier}
          onEdit={toIdentity}
          onSuccess={() => patch({ step: "profile" })}
        />
      )}

      {state.step === "profile" && (
        <ProfileStep onSuccess={() => patch({ step: "done" })} />
      )}

      {state.step === "forgot" && (
        <ForgotPasswordStep
          email={state.identifier}
          onDone={() => patch({ step: "password" })}
        />
      )}

      {state.step === "done" && (
        <DoneStep
          identifier={prettyIdentifier}
          onRestart={() => setState(INITIAL)}
        />
      )}
    </AuthCard>
  );
}
