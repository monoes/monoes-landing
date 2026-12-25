import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageMotion } from "@/components/home/PageMotion";
import { DepartmentStage } from "@/components/workers/DepartmentStage";
import { Crumbs, DISCOVERY_NOTE, Discovery, Faqs, JsonLd, Sources, crumbSchema, faqSchema } from "@/components/workers/parts";
import { StickyAsk } from "@/components/workers/StickyAsk";
import { departments, findDepartment, picture, requestHref } from "@/lib/workers";

type Props = { params: Promise<{ department: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => departments.map((d) => ({ department: d.slug }));

async function find({ params }: Props) {
  const d = findDepartment((await params).department);
  if (!d) notFound();
  return d;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const d = await find(props);
  const images = [{ url: `/images/workers/${d.slug}-og.jpg`, width: 1200, height: 630 }];
  return {
    title: { absolute: d.seo.title },
    description: d.seo.description,
    alternates: { canonical: d.href },
    openGraph: { title: d.seo.title, description: d.seo.description, url: d.href, images },
    twitter: { card: "summary_large_image", title: d.seo.title, description: d.seo.description, images: [images[0].url] },
  };
}

export default async function DepartmentPage(props: Props) {
  const d = await find(props);
  const trail = [{ label: "Workers", href: "/workforce/capabilities" }];
  const first = d.workers.find((w) => w.name === d.start.worker)!;
  // the one to start with, then others that act differently, so the demo shows range
  const shown = [first];
  for (const w of d.workers) if (shown.length < 5 && !shown.some((s) => s.motion.act === w.motion.act)) shown.push(w);

  return (
    <>
      <PageMotion />
      <section className="wk-hero wk-hero-still" aria-labelledby="title">
        {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
        <img className="wk-scene" src={picture(d.slug)} alt={`Small robot workers busy at a miniature ${d.department} desk`} width={1440} height={960} fetchPriority="high" />
        <div className="wk-hero-copy">
          <Crumbs trail={trail} />
          <h1 id="title">
            <span>{d.department}</span>
            {d.headline}
          </h1>
          <p className="wk-sub">{d.sub}</p>
          <div className="wk-ctas">
            <a className="btn btn-primary" href="#workers" data-cta="hero-workers" data-magnetic>
              Meet the {d.workers.length} workers <span aria-hidden="true">↓</span>
            </a>
          </div>
          <p className="wk-fine">Starts with a Discovery day. {DISCOVERY_NOTE}</p>
        </div>
      </section>

      <section className="wk-heard wrap" aria-labelledby="today">
        <ul aria-label="Heard in this department">
          {d.heard.map((h, i) => (
            <li key={h} data-reveal style={{ "--i": i } as React.CSSProperties}>
              {h}
            </li>
          ))}
        </ul>
        <div data-reveal>
          <h2 id="today">{d.today.title}</h2>
          <p>{d.today.body}</p>
          <Sources items={d.evidence} />
        </div>
      </section>

      <section className="wk-bench">
        <DepartmentStage
          set={d.slug}
          poster={picture(d.slug)}
          workers={shown.map(({ name, caseTitle, steps, gate, motion, href, tint }) => ({ name, caseTitle, steps: steps.map(({ name, log }) => ({ name, log })), gate, motion, href, tint }))}
        />
      </section>

      <section className="wk-team wrap" id="workers" aria-labelledby="team">
        <h2 id="team">
          {d.workers.length} workers. <b>Hire one.</b>
        </h2>
        <p className="wk-start" data-reveal>
          <b>Start with the {first.name}.</b> {d.start.why}
        </p>
        <ul>
          {d.workers.map((w) => (
            <li key={w.slug}>
              <Link href={w.href}>
                <b>{w.name}</b>
                <span>{w.headline}</span>
                <i aria-hidden="true">→</i>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wk-relay" aria-labelledby="relay">
        <div className="wrap">
          <h2 id="relay">
            They hand work <b>to each other.</b>
          </h2>
          <ul>
            {d.relay.map((r) => (
              <li key={r.from + r.to} data-reveal>
                <b>{r.from}</b>
                <span>{r.what}</span>
                <b>{r.to}</b>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Discovery
        looks={["Sit with the people who do the work and follow one real process from start to end", "Write down the rules they apply from memory", "Rank what slows it down, and say what to do about each"]}
        title={
          <>
            Pick one process. <b>Give us a day.</b>
          </>
        }
      />
      <Faqs items={d.faqs} />

      <nav className="wk-others wrap" aria-label="Other departments">
        <h2>
          Other <b>departments</b>
        </h2>
        <ul>
          {departments
            .filter((x) => x !== d)
            .map((x) => (
              <li key={x.slug}>
                <Link href={x.href}>{x.department}</Link>
              </li>
            ))}
        </ul>
      </nav>

      <StickyAsk name={d.department} href={requestHref()} />
      <JsonLd data={crumbSchema([...trail, { label: d.department, href: d.href }])} />
      <JsonLd data={faqSchema(d.faqs)} />
    </>
  );
}
