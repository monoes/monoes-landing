import type { Metadata } from "next";
import Link from "next/link";
import { PageMotion } from "@/components/home/PageMotion";
import { CatalogSearch } from "@/components/workers/CatalogSearch";
import { Discovery, JsonLd } from "@/components/workers/parts";
import { departments, picture } from "@/lib/workers";

const total = departments.reduce((n, d) => n + d.workers.length, 0);
const title = `${total} AI workers for ${departments.length} departments`;
const description = `See what each AI worker does, where it stops and asks, and what it needs from you. ${departments.length} departments, from accounts payable to fleet.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/workforce/capabilities" },
  openGraph: { title, description, url: "/workforce/capabilities", images: [{ url: "/images/workers/catalog-og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/workers/catalog-og.jpg"] },
};

export default function CapabilitiesPage() {
  return (
    <>
      <PageMotion />
      <section className="wk-hero wk-hero-still wk-hero-index" aria-labelledby="title">
        {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
        <img className="wk-scene" src={picture("catalog")} alt="Seven small robot workers, each at its own miniature department, joined by one dashed line drawn on paper" width={1440} height={960} fetchPriority="high" />
        <div className="wk-hero-copy">
          <h1 id="title">
            {total} workers. <b>Which job first?</b>
          </h1>
          <p className="wk-sub">Open any of them to watch it work a case, see which decisions come to you, and find out where it pays off first.</p>
          <CatalogSearch items={departments.flatMap((d) => d.workers.map((w) => ({ name: w.name, headline: w.headline, department: d.department, href: w.href })))} />
        </div>
      </section>

      <section className="wk-floor wrap" aria-label="Departments">
        {departments.map((d) => (
          <article key={d.slug} id={d.slug}>
            <Link href={d.href} className="wk-floor-pic" tabIndex={-1} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
              <img src={picture(d.slug, "-640")} srcSet={`${picture(d.slug, "-640")} 640w, ${picture(d.slug)} 1440w`} sizes="(max-width: 760px) 100vw, 50vw" alt="" width={640} height={427} loading="lazy" />
            </Link>
            <h2>
              <Link href={d.href}>{d.department}</Link>
            </h2>
            <p>{d.headline}</p>
            <ul>
              {d.workers.map((w) => (
                <li key={w.slug}>
                  <Link href={w.href}>{w.name.replace(/ Agent$/, "")}</Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <Discovery
        looks={["Sit with the people who do the work and follow one real process from start to end", "Write down the rules they apply from memory", "Rank what slows it down, and say what to do about each"]}
        title={
          <>
            Not on the list? <b>Show us the process.</b>
          </>
        }
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: title,
          itemListElement: departments.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.department, url: `https://monoes.me${d.href}` })),
        }}
      />
    </>
  );
}
