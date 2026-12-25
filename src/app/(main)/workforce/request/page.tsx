import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BookACall } from "@/components/workforce/BookACall";
import { CapabilityCatalogBrowser } from "@/components/workforce/CapabilityCatalogBrowser";
import { capabilityCatalog } from "@/lib/workforce";

const accent = "#C2410C";
const totalAgents = capabilityCatalog.reduce((sum, d) => sum + d.agents.length, 0);

export const metadata: Metadata = {
  title: "Request a worker: Monoes Workforce",
  description: "Pick the AI workers you are interested in, then book a 30-minute call or send us the list. Discovery starts at $3,000 and is paid after delivery.",
  alternates: { canonical: "/workforce/request" },
};

export default function CapabilitiesPage() {
  return (
    <div className="bg-ivory-warm min-h-screen">
      {/* Hero */}
      <section className="px-6 pt-32 pb-16 sm:px-8 md:pt-40 md:pb-20 bg-ivory-warm border-b border-ivory-linen">
        <div className="mx-auto max-w-6xl">
          <Link href="/workforce/capabilities" className="mb-6 inline-flex min-h-11 items-center text-base font-medium" style={{ color: accent }}>
            ← All {totalAgents} workers in {capabilityCatalog.length} departments
          </Link>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extralight text-espresso tracking-tight leading-none mb-6 text-balance">
            Tell us which work
            <br />
            <span className="font-bold">to take off your desk.</span>
          </h1>
          <p className="text-lg text-espresso/75 leading-relaxed max-w-2xl">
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

    </div>
  );
}
