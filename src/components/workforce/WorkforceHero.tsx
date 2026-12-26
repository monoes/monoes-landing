import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";

export function WorkforceHero() {
  return (
    <PageHero
      image="workforce"
      alt="Four small robots arriving for their first day: one with a briefcase, one with a clipboard, one pulling a cart of invoices, one waving"
      label="Monoes Workforce"
      title={
        <>
          Digital workers that <b>finish the job.</b>
        </>
      }
      sub="A worker that reads the invoice, checks it, gets approval and posts it, in the ERP, CRM and email you already run. It works around the clock, and you choose which decisions reach you."
    >
      <div className="wk-ctas">
        <a className="btn btn-primary" href="#discovery" data-cta="workforce-hero-discovery">
          Book a Discovery audit <span aria-hidden="true">→</span>
        </a>
        <Link className="btn btn-line" href="/workforce/how-it-works" data-cta="workforce-hero-how">
          See how it works
        </Link>
      </div>
      <p className="wk-fine">Starts with one day. You pay after we deliver.</p>
    </PageHero>
  );
}
