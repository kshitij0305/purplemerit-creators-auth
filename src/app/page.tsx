import AuthFlow from "@/components/auth/AuthFlow";
import LoFiBackdrop from "@/components/LoFiBackdrop";

export default function Home() {
  return (
    <main className="relative min-h-dvh bg-surface-backdrop">
      <LoFiBackdrop />
      <div className="absolute inset-0 bg-black/5" aria-hidden="true" />
      <AuthFlow />
    </main>
  );
}
