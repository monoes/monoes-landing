import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageMotion } from "@/components/home/PageMotion";
import { CostCalculator } from "@/components/workers/CostCalculator";
import { Crumbs, DISCOVERY_NOTE, Discovery, Faqs, JsonLd, Sources, crumbSchema, faqSchema } from "@/components/workers/parts";
import { StickyAsk } from "@/components/workers/StickyAsk";
import { WorkerStage } from "@/components/workers/WorkerStage";
import { departments, findByName, findDepartment, picture, requestHref } from "@/lib/workers";

type Props = { params: Promise<{ department: string; worker: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => departments.flatMap((d) => d.workers.map((w) => ({ department: d.slug, worker: w.slug })));

async function find({ params }: Props) {
  const { department, worker } = await params;
  const d = findDepartment(department);
  const w = d?.workers.find((x) => x.slug === worker);
  if (!d || !w) notFound();
  return { d, w };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { d, w } = await find(props);
  return {
    title: { absolute: w.seo.title },
    description: w.seo.description,
    alternates: { canonical: w.href },
    openGraph: { title: w.seo.title, description: w.seo.description, url: w.href, images: [{ url: `/images/workers/${d.slug}-og.jpg`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: w.seo.title, description: w.seo.description, images: [`/images/workers/${d.slug}-og.jpg`] },
  };
}

export default async function WorkerPage(props: Props) {
  const { d, w } = await find(props);
  const trail = [
    { label: "Workers", href: "/workforce/capabilities" },
    { label: d.department, href: d.href },
  ];
  const { name, caseTitle, steps, gate, motion, tint } = w;

  return (
    <>
      <PageMotion />
      <section className="wk-hero" aria-labelledby="title">
        <WorkerStage set={d.slug} tint={tint} poster={picture(d.slug)} worker={{ name, caseTitle, steps: steps.map(({ name, log }) => ({ name, log })), gate, motion }} />
        <div className="wk-hero-copy">
          <Crumbs trail={trail} />
          <h1 id="title">
            <span>{name}</span>
            {w.headline}
          </h1>
          <p className="wk-sub">{w.sub}</p>
          <div className="wk-ctas">
            <Link className="btn btn-primary" href={requestHref(name)} data-cta="hero-request" data-magnetic>
              Request this worker <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="wk-fine">Starts with a Discovery day. {DISCOVERY_NOTE}</p>
        </div>
      </section>

      <section className="wk-today wrap" aria-labelledby="today">
        <div data-reveal>
          <h2 id="today">{w.today.title}</h2>
          <p>{w.today.body}</p>
        </div>
        <ul data-reveal aria-label="Signs you have this problem">
          {w.today.signs.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="wk-case" aria-labelledby="case">
        <div className="wrap">
          <div className="wk-case-head">
            <h2 id="case">
              One case, <b>start to finish.</b>
            </h2>
            <p>
              {caseTitle}. <em>An example we made up, not client data.</em>
            </p>
          </div>
          <ol>
            {steps.map((s, i) => (
              <li key={s.name} data-gate={i === gate.step || undefined} data-reveal>
                <h3>{s.name}</h3>
                <p>{s.body}</p>
                <div className="wk-note">
                  <p>{s.log}</p>
                  {i === gate.step && (
                    <p className="wk-ask">
                      <b>A person decides:</b> {gate.ask}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="wk-band">
        {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
        <img src={picture(d.slug)} alt="" width={1440} height={960} loading="lazy" />
      </div>

      <section className="wk-hard wrap" aria-labelledby="hard">
        <h2 id="hard">
          When it is <b>not that simple.</b>
        </h2>
        <dl>
          {w.exceptions.map((e) => (
            <div key={e.when} data-reveal>
              <dt>{e.when}</dt>
              <dd>{e.then}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wk-control" aria-labelledby="control">
        <div className="wrap">
          <h2 id="control">
            You keep <b>the last word.</b>
          </h2>
          <div className="wk-control-grid">
            <div>
              <h3>Stays with your people</h3>
              <ul>
                {w.keeps.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Works on what you have</h3>
              <ul>
                {w.systems.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p className="wk-fine">Typical systems for this work. Discovery confirms how yours are connected.</p>
            </div>
            <div>
              <h3>Runs inside your walls</h3>
              <p>
                On your servers or in your own cloud. Documents, memory and the log of every decision stay there. Only model calls leave, to a provider you choose, or none
                with a local model.
              </p>
            </div>
          </div>
          <p className="wk-notfor">
            <b>When not to hire it.</b> {w.notFor}
          </p>
        </div>
      </section>

      <section className="wk-cost wrap" aria-labelledby="cost">
        <div>
          <h2 id="cost">
            What does it cost you <b>today?</b>
          </h2>
          <p>Move the sliders to your own numbers. We put in a starting point, nothing more.</p>
          <Sources items={w.evidence} />
        </div>
        <CostCalculator unit={w.calc.unit} volume={w.calc.volume} minutes={w.calc.minutes} />
      </section>

      <section className="wk-measure wrap" aria-labelledby="measure">
        <h2 id="measure">
          How you will know <b>it works.</b>
        </h2>
        <dl>
          {w.measures.map((m) => (
            <div key={m.name}>
              <dt>{m.name}</dt>
              <dd>{m.why}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Discovery
        name={name}
        looks={w.discovery}
        title={
          <>
            Start with <b>one day.</b>
          </>
        }
      />
      <Faqs items={w.faqs} />

      <section className="wk-related wrap" aria-labelledby="related">
        <h2 id="related">
          Works well <b>next to</b>
        </h2>
        <ul>
          {w.related.map((r) => {
            const { worker, department } = findByName(r);
            return (
              <li key={r}>
                <Link href={worker.href}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
                  <img src={picture(department.slug, "-640")} alt="" width={640} height={427} loading="lazy" />
                  <b>{worker.name}</b>
                  <span>{worker.headline}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link className="wk-more" href={d.href}>
          All {d.department} workers →
        </Link>
      </section>

      <StickyAsk name={name} href={requestHref(name)} />
      <JsonLd data={crumbSchema([...trail, { label: name, href: w.href }])} />
      <JsonLd data={faqSchema(w.faqs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: `${name} by Monoes Workforce`,
          description: w.sub,
          serviceType: d.department,
          url: `https://monoes.me${w.href}`,
          provider: { "@type": "Organization", name: "Monoes", url: "https://monoes.me" },
          offers: { "@type": "Offer", price: "3000", priceCurrency: "USD", description: "1-Day Discovery, invoiced after delivery" },
        }}
      />
    </>
  );
}
