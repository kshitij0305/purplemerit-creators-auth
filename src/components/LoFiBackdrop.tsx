/**
 * The wireframe shows the auth card floating over a greyed-out placeholder
 * marketing page. It is deliberately dummy content — blurred headline, a nav
 * bar and a large content block — so it is reproduced as such rather than
 * invented into a real landing page.
 */
export default function LoFiBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-surface" aria-hidden="true">
      <header className="flex items-center justify-between border-b border-line px-8 py-4">
        <div className="h-5 w-24 rounded bg-surface-sunken" />
        <nav className="hidden gap-6 md:flex">
          {[64, 52, 58, 44].map((w, i) => (
            <div key={i} className="h-3 rounded bg-surface-sunken" style={{ width: w }} />
          ))}
        </nav>
        <div className="h-8 w-20 rounded bg-surface-sunken" />
      </header>

      <div className="lofi-placeholder flex flex-col items-center px-6 pt-16">
        <div className="mb-3 h-3 w-40 rounded bg-surface-sunken" />
        <p className="max-w-3xl text-center text-[34px] leading-tight font-bold text-line-strong blur-[1.5px] select-none md:text-[44px]">
          Lo-Fi Dummy Headline Goes Here
        </p>
        <div className="mt-3 h-3 w-56 rounded bg-surface-sunken" />

        <div className="mt-10 h-[320px] w-full max-w-4xl rounded-lg bg-surface-sunken" />
      </div>
    </div>
  );
}
