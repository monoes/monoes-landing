import Link from "next/link";
import type { Evidence } from "@/lib/worker-schema";
import { requestHref } from "@/lib/workers";

export const DISCOVERY_NOTE = "$3,000 for one day. You pay after we deliver.";

export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so no text can close the script element
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Crumbs({ trail }: { trail: { label: string; href: string }[] }) {
  return (
    <nav className="wk-crumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map((t) => (
          <li key={t.href}>
            <Link href={t.href}>{t.label}</Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export const crumbSchema = (trail: { label: string; href: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.label, item: `https://monoes.me${t.href}` })),
});

export function Faqs({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section className="wk-faq wrap" aria-labelledby="faq">
      <h2 id="faq">
        Fair <b>questions.</b>
      </h2>
      <div>
        {items.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export const faqSchema = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export function Sources({ items }: { items: Evidence[] }) {
  if (!items.length) return null;
  return (
    <ul className="wk-evidence">
      {items.map((e) => (
        <li key={e.url + e.claim}>
          <p>{e.claim}</p>
          <a href={e.url} rel="noopener nofollow" target="_blank">
            {e.source}
            {!e.source.includes(String(e.year)) && `, ${e.year}`}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The offer, the same everywhere: what one day looks at, what comes out, what it costs. */
export function Discovery({ name, looks, title }: { name?: string; looks: string[]; title: React.ReactNode }) {
  return (
    <section className="wk-offer" aria-labelledby="offer">
      <div className="wrap">
        <div className="wk-offer-head">
          <h2 id="offer">{title}</h2>
          <p className="wk-price">
            <b>$3,000</b> <span>one day, paid after delivery</span>
          </p>
        </div>
        <div className="wk-offer-body">
          <div>
            <h3>What we do that day</h3>
            <ul>
              {looks.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>What you keep, whatever you decide next</h3>
            <ul>
              <li>The process written down, step by step</li>
              <li>An org chart of the people and roles in it</li>
              <li>The bottlenecks, ranked</li>
              <li>A suggested solution and an automation for each one</li>
            </ul>
          </div>
        </div>
        <div className="wk-ctas">
          <Link className="btn btn-primary" href={requestHref(name)} data-cta="offer-request">
            Request a Discovery day <span aria-hidden="true">→</span>
          </Link>
          <Link className="btn btn-line" href="/workforce#book-a-call" data-cta="offer-call">
            Talk first, 30 minutes, free
          </Link>
        </div>
        <p className="wk-fine">
          Going live is quoted after that day, not before, because we would be guessing. We are new and have no published client cases yet, so the first three clients
          get 20% off implementation in return for a named reference.
        </p>
      </div>
    </section>
  );
}
