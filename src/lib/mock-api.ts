/**
 * Stand-in for the backend.
 *
 * The Figma includes a full row of fallback states, so each one needs a
 * reliable way to be reproduced. Rather than firing errors at random, every
 * failure here is keyed to a specific input. The triggers are listed in the
 * README so a reviewer can walk the whole flow deliberately.
 */

const LATENCY_MS = 650;

const wait = (ms: number = LATENCY_MS) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Accounts that already exist, so the flow branches to "enter password". */
const EXISTING_ACCOUNTS = new Set(["aanya@example.com", "taken@example.com"]);

/** Usernames already claimed, for the "Username Taken" state. */
const TAKEN_USERNAMES = new Set(["aanya", "creator", "admin"]);

/** The one password the seeded existing account accepts. */
const CORRECT_PASSWORD = "Password123!";

/** The one code the OTP step accepts. */
const CORRECT_OTP = "123456";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

export type AccountKind = "existing" | "new";

export const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** Indian mobile numbers: 10 digits, first digit 6-9. */
export const isValidMobile = (value: string) =>
  /^[6-9]\d{9}$/.test(value.replace(/\D/g, ""));

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3;
  label: "Too weak" | "Weak" | "Good" | "Strong";
  /** Requirements still unmet, shown under the field. */
  unmet: string[];
  acceptable: boolean;
};

export function scorePassword(value: string): PasswordStrength {
  const unmet: string[] = [];
  if (value.length < 8) unmet.push("At least 8 characters");
  if (!/[A-Za-z]/.test(value)) unmet.push("At least one letter");
  if (!/\d/.test(value)) unmet.push("At least one number");

  // Length and variety both count, so "aaaaaaaa1" doesn't read as strong.
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) =>
    re.test(value),
  ).length;

  let score: PasswordStrength["score"] = 0;
  if (value.length >= 8 && variety >= 2) score = 1;
  if (value.length >= 10 && variety >= 3) score = 2;
  if (value.length >= 12 && variety >= 4) score = 3;

  const labels = ["Too weak", "Weak", "Good", "Strong"] as const;

  return {
    score,
    label: labels[score],
    unmet,
    acceptable: unmet.length === 0,
  };
}

export async function lookupAccount(
  email: string,
): Promise<{ kind: AccountKind }> {
  await wait();
  return {
    kind: EXISTING_ACCOUNTS.has(email.trim().toLowerCase())
      ? "existing"
      : "new",
  };
}

export async function signIn(
  _email: string,
  password: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  await wait();
  if (password !== CORRECT_PASSWORD) {
    return {
      ok: false,
      message: "Incorrect password. Please try again.",
    };
  }
  return { ok: true };
}

export async function createAccount(
  _email: string,
  password: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  await wait();
  if (!scorePassword(password).acceptable) {
    return {
      ok: false,
      message: "That password is too weak. Please meet all requirements.",
    };
  }
  return { ok: true };
}

export async function sendOtp(_destination: string): Promise<{ ok: true }> {
  await wait(450);
  return { ok: true };
}

export async function verifyOtp(
  code: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  await wait();
  if (code !== CORRECT_OTP) {
    return { ok: false, message: "That code isn't valid. Please try again." };
  }
  return { ok: true };
}

export async function checkUsername(
  username: string,
): Promise<{ available: boolean; message?: string }> {
  await wait(400);
  const normalised = username.trim().toLowerCase();

  if (normalised.length < 3) {
    return { available: false, message: "Usernames need at least 3 characters." };
  }
  if (!/^[a-z0-9_.]+$/.test(normalised)) {
    return {
      available: false,
      message: "Letters, numbers, full stops and underscores only.",
    };
  }
  if (TAKEN_USERNAMES.has(normalised)) {
    return { available: false, message: "That username is already taken." };
  }
  return { available: true };
}

export type AvatarFailure = "too-large" | "upload-failed" | "wrong-type";

export async function uploadAvatar(
  file: File,
): Promise<{ ok: true; url: string } | { ok: false; reason: AvatarFailure }> {
  if (!file.type.startsWith("image/")) {
    return { ok: false, reason: "wrong-type" };
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return { ok: false, reason: "too-large" };
  }

  await wait(900);

  // Deterministic hook for the "upload failed" frame in the Figma.
  if (file.name.toLowerCase().includes("fail")) {
    return { ok: false, reason: "upload-failed" };
  }

  return { ok: true, url: URL.createObjectURL(file) };
}

export async function completeProfile(_profile: {
  firstName: string;
  lastName: string;
  username: string;
}): Promise<{ ok: true }> {
  await wait();
  return { ok: true };
}

export async function requestPasswordReset(
  _email: string,
): Promise<{ ok: true }> {
  await wait();
  return { ok: true };
}

export const AVATAR_LIMIT_LABEL = "2 MB";
