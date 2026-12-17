# Creators.app — Creator Registration & Login

Front-end build of section **01 — Creator Registration & Login** from the supplied
Figma wireframes, including every fallback state drawn in that section.

**Live:** _see the deployment link submitted with this repo_

---

## Scope

The Figma file has two sections: **01 — Creator Registration & Login** and
**Bookings**. This repo implements section 01 in full — all screens plus the
whole "Fallback States" row — and does not implement the booking flow.

That was a deliberate call given the time available: a complete, working auth
flow with its error handling seemed more useful to look at than two half-built
halves. The terminal screen says as much where the booking flow would pick up.

## Screens built

| Figma frame | Where it lives |
| --- | --- |
| `3a — Sign In or Sign Up (Creator)` | `IdentityStep` (email mode) |
| `3a — … via Phone (Creator)` / `Filled (Active)` | `IdentityStep` (mobile mode) |
| `3b — Continue with Email (Existing Account)` | `PasswordStep` |
| `3c — Continue with Email (New Account)` | `CreatePasswordStep` |
| `3e — OTP Verification` | `OtpStep` |
| `3f — Profile Completion (Creator)` | `ProfileStep` |
| `Crop Photo (Upload…)` | `CropModal` |
| Forgot Password flow | `ForgotPasswordStep` |

### Fallback states

Every error frame in the Figma is reachable. There is no backend, so each one is
keyed to a specific input rather than firing at random:

| State | How to trigger it |
| --- | --- |
| Invalid email | Submit `notanemail` on the first screen |
| Incorrect password | Sign in as `aanya@example.com` with anything but `Password123!` |
| Weak password | Enter `abc` on the create-password screen |
| Incorrect code | Any code other than `123456` |
| Username taken | Use `aanya`, `creator` or `admin` |
| Image too large | Pick an image over 2 MB |
| Upload failed | Pick an image with `fail` in the filename |
| Wrong file type | Pick a non-image file |

### Happy path

1. Any email other than `aanya@example.com` / `taken@example.com` → new account
2. Password meeting all three requirements, e.g. `Creators2026!`
3. Verification code `123456`
4. Any free username

`aanya@example.com` + `Password123!` takes the existing-account branch instead.

## Details worth pointing at

- **Enabled and disabled buttons are different components, not an opacity
  change.** The wireframes draw a solid black active button and a flat grey
  disabled one, and that contrast carries most of the state signalling in the
  flow.
- **Email validation runs on submit, not on keystroke.** The invalid-email
  fallback frame only makes sense if a malformed address can be submitted and
  rejected, so the button unlocks on "not empty" rather than "valid".
- **The OTP boxes handle the awkward cases**: pasting a whole code, backspacing
  out of an empty box, arrow keys, and auto-submit on the sixth digit. Each
  keystroke reads the code from a ref, so fast input or an autofilled code
  can't race React's render.
- **Username availability is debounced and derived.** The verdict is stored with
  the value it belongs to, so editing the field returns to "checking" without a
  second state write.
- **Crop offset is clamped during render**, not corrected afterwards in an
  effect, so zooming back out can't leave the image drawn outside its frame.
- Each step moves focus to the card, fields are labelled, errors are announced
  with `role="alert"`, and the entry animation is dropped under
  `prefers-reduced-motion`.

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

```bash
npm run build   # production build
npm run lint    # eslint
npx tsc --noEmit
```

All three are clean.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4

No component library — every control here is built from scratch, since the
point of the exercise is the design work.

## Layout

```
src/
  app/
    layout.tsx          fonts, metadata
    page.tsx            lo-fi backdrop + the auth card
    globals.css         design tokens read off the wireframes
  components/
    LoFiBackdrop.tsx    the greyed placeholder page behind the modal
    ui/
      Button.tsx        active / disabled / loading
      TextField.tsx     label row, error, hint, success, adornments
      OtpInput.tsx      six boxes, paste, auto-advance
    auth/
      AuthFlow.tsx      the step machine
      AuthCard.tsx      card shell, brand mark, identity row
      CropModal.tsx     circular crop
      steps/            one component per screen
  lib/
    mock-api.ts         stand-in backend; all the error triggers live here
```

Swapping in a real backend means replacing `src/lib/mock-api.ts`; nothing in the
components talks to the network directly.
