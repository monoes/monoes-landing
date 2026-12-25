/** Shown in two layouts, so spacing comes from gaps: one of them resets every margin. */
export function BookACall() {
  return (
    <section id="book-a-call" className="scroll-mt-24 bg-ivory px-5 py-24 md:px-16 md:py-28">
      <div className="mx-auto flex max-w-4xl flex-col gap-10">
        <div className="flex max-w-2xl flex-col gap-5">
          <h2 className="text-3xl font-semibold tracking-tight text-balance text-espresso md:text-4xl">
            Not ready for an audit? <b>Talk to us first.</b>
          </h2>
          <p className="leading-relaxed text-espresso/75">
            Grab 30 minutes. We&apos;ll tell you honestly whether Workforce fits what you&apos;re trying to automate.
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-espresso/10 bg-white shadow-soft-lg">
          <iframe src="https://cal.com/morteza/30min" title="Book a 30-minute call with Monoes Workforce" loading="lazy" className="h-[700px] w-full md:h-[800px]" />
        </div>
      </div>
    </section>
  );
}
