import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BookACall } from "@/components/workforce/BookACall";
import { CapabilityCatalogBrowser } from "@/components/workforce/CapabilityCatalogBrowser";
import { capabilityCatalog } from "@/lib/workforce";

const accent = "#8B6914";
const totalAgents = capabilityCatalog.reduce((sum, d) => sum + d.agents.length, 0);

export const metadata: Metadata = {
  title: "Request a worker: Monoes Workforce",
  description: "Pick the AI workers you are interested in, then book a 30-minute call or send us the list. Discovery starts at $3,000 and is paid after delivery.",
  alternates: { canonical: "/workforce/request" },
};

export default function CapabilitiesPage() {
  return (
    <div className="bg-ivory-warm min-h-screen">
      {/* Header */}
      <div className="mt-[68px] border-b border-ivory-linen bg-white/60 backdrop-blur-sm sticky top-[68px] z-20">
        <div className="mx-auto max-w-6xl px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/workforce/capabilities"
              className="text-xs uppercase tracking-label font-medium text-espresso/40 hover:text-espresso transition-colors"
            >
              ← All workers
            </Link>
            <span className="text-espresso/20">/</span>
            <span className="text-xs uppercase tracking-label font-medium text-espresso/60">
              Request
            </span>
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="px-8 py-20 md:py-28 bg-ivory-warm border-b border-ivory-linen">
        <div className="mx-auto max-w-6xl">
          <div
            className="inline-block mb-6 text-xs font-semibold uppercase tracking-label px-3 py-1 rounded-full border"
            style={{ color: accent, borderColor: `${accent}40`, background: `${accent}10` }}
          >
            {capabilityCatalog.length} departments · {totalAgents} workers
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-espresso tracking-tight leading-none mb-6 text-balance">
            Tell us which work
            <br />
            <span style={{ color: accent }}>to take off your desk.</span>
          </h1>
          <p className="text-lg text-espresso/55 font-light leading-relaxed max-w-2xl">
            Tick the workers that sound like your week. Then book a call or email
            us the list. If your process isn&apos;t here, pick the closest one and
            describe it.
          </p>
        </div>
      </section>

      <Suspense>
        <CapabilityCatalogBrowser />
      </Suspense>

      <BookACall />

      {/* Footer */}
      <footer className="border-t border-ivory-linen bg-ivory-parchment px-8 py-10 text-center">
        <p className="text-xs text-espresso/35">
          Monoes Workforce · Request a worker ·{" "}
          <Link href="/workforce" className="hover:text-espresso/60 transition-colors">
            ← Back to Workforce
          </Link>
        </p>
      </footer>
    </div>
  );
}
