import Link from "next/link";
import type { ProductContent } from "@/content/products";
import type { Project } from "@/lib/projects";
import { PageHero } from "./PageHero";
import { Terminal } from "./Terminal";

export function ProductPage({
  project,
  content: c,
  version,
  repoLabel,
  repoHref,
  demo,
  links,
  partner,
  children,
}: {
  project: Project;
  content: ProductContent;
  version: string | null;
  repoLabel: string;
  repoHref: string;
  demo: React.ReactNode;
  links: { label: string; href: string }[];
  partner: { title: React.ReactNode; body: string; href: string; link: string; image: string; alt: string };
  children?: React.ReactNode;
}) {
  return (
    <>
      <PageHero
        image={c.image}
        alt={c.imageAlt}
        label={c.label}
        title={
          <>
            {c.title[0]} <b>{c.title[1]}</b>
          </>
        }
        sub={c.sub}
      >
        <div className="wk-ctas">
          <a className="btn btn-primary" href="#install" data-cta={`${project.id}-install`}>
            Install it free <span aria-hidden="true">→</span>
          </a>
          <a className="btn btn-line" href={repoHref} target="_blank" rel="noopener noreferrer" data-cta={`${project.id}-repo`}>
            {repoLabel}
          </a>
        </div>
        {version && <p className="wk-fine">Latest version: {version}</p>}
      </PageHero>

      <section className="st-sec wrap" aria-labelledby="why">
        <div className="st-head">
          <h2 id="why">
            {c.reasonsTitle[0]} <b>{c.reasonsTitle[1]}</b>
          </h2>
        </div>
        <dl className="st-rows">
          {c.reasons.map((r) => (
            <div key={r.title}>
              <dt>
                {r.title}
                <small>{r.fact}</small>
              </dt>
              <dd>{r.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="st-sec st-night" aria-labelledby="demo">
        <div className="wrap st-demo-grid">
          <div className="st-head">
            <h2 id="demo">
              {c.demoTitle[0]} <b>{c.demoTitle[1]}</b>
            </h2>
            <p>{c.demoBody}</p>
          </div>
          <div className="st-demo">{demo}</div>
        </div>
      </section>

      <section className="st-sec wrap" aria-labelledby="example">
        <div className="st-split">
          <div>
            <h2 id="example">
              {c.exampleTitle[0]} <b>{c.exampleTitle[1]}</b>
            </h2>
            <p>{c.exampleBody}</p>
            {links.map((l) => (
              <Link key={l.href} className="st-link" href={l.href}>
                {l.label} →
              </Link>
            ))}
          </div>
          <Terminal title={c.exampleName} code={c.example} />
        </div>
      </section>

      <section id="install" className="st-sec st-peach" aria-labelledby="install-title">
        <div className="wrap">
          <div className="st-split">
            <div>
              <h2 id="install-title">
                Up and running <b>in a few minutes.</b>
              </h2>
              <p>{c.installNote}</p>
            </div>
            <Terminal title="Install" code={c.install} />
          </div>
        </div>
      </section>

      <section className="st-sec wrap" aria-labelledby="recent">
        <div className="st-head">
          <h2 id="recent">
            New <b>lately.</b>
          </h2>
        </div>
        <div className="st-cols">
          {c.recent.map((r) => (
            <div key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 32 }}>
          <Link className="st-link" href={`/changelog#${project.id}`}>
            Read the full changelog →
          </Link>
        </p>
      </section>

      <section className="st-sec st-raised" aria-labelledby="limits">
        <div className="wrap">
          <div className="st-head">
            <h2 id="limits">
              Before you install, <b>the honest part.</b>
            </h2>
          </div>
          <dl className="st-rows">
            {c.limits.map((l) => (
              <div key={l.title}>
                <dt>{l.title}</dt>
                <dd>{l.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {project.cli && (
        <section className="st-sec wrap" aria-labelledby="commands">
          <div className="st-head">
            <h2 id="commands">
              The commands <b>you&apos;ll use most.</b>
            </h2>
          </div>
          {project.cli.groups.map((g) => (
            <details key={g.title} className="st-more">
              <summary>
                <b>{g.title}</b>
                <span>{g.description}</span>
              </summary>
              <Terminal title={g.title} code={g.commands.map((line) => `$ ${line}`).join("\n")} />
            </details>
          ))}
        </section>
      )}

      {children}

      <section className="st-sec wrap" aria-labelledby="partner">
        <div className="st-split">
          {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
          <img src={`/images/site/${partner.image}.webp`} alt={partner.alt} width={1440} height={960} loading="lazy" />
          <div>
            <h2 id="partner">{partner.title}</h2>
            <p>{partner.body}</p>
            <Link className="st-link" href={partner.href}>
              {partner.link} →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
