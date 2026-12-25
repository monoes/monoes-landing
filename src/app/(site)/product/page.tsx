import type { Metadata } from "next";
import Link from "next/link";
import { HireUs } from "@/components/site/HireUs";
import { PageHero } from "@/components/site/PageHero";
import { Terminal } from "@/components/site/Terminal";
import { monoAgent, monomind } from "@/content/products";
import { listedProjects } from "@/lib/projects";

const title = "Monomind and Mono Agent: two tools that run your work";
const description =
  "Monomind gives your AI coding assistant a memory, a map of your code and a team. Mono Agent runs the work that repeats and waits for your approval. Both are free to run on your own machine.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/product" },
  openGraph: { title, description, url: "/product", images: [{ url: "/images/site/product-og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/site/product-og.jpg"] },
};

const content = { monomind, "mono-agent": monoAgent } as Record<string, typeof monomind>;

const comparison = [
  ["Best for", "Building and changing software", "Reports, replies, updates and follow-ups"],
  ["You use it", "Inside your coding assistant, or from the terminal", "In a desktop editor, from the terminal, or through your AI agent"],
  ["Who approves", "You, for shell commands and web access by default", "You, at every gate you place"],
  ["AI cost", "Your existing assistant's plan", "Your existing agent's plan, no credits"],
  ["License", "Apache 2.0, open source", "Proprietary, free of charge for now"],
  ["What you need", "Node 22.22 and an AI coding assistant", "macOS, Linux or Windows, and a free monoes.me account"],
];

export default function ProductPage() {
  return (
    <>
      <PageHero
        image="product"
        alt="Two small robots bump fists. Behind one stands a model of connected wooden balls, behind the other a wooden track carrying envelopes"
        label="Our products"
        title={
          <>
            One builds. One runs. <b>You decide.</b>
          </>
        }
        sub="Monomind works on your code. Mono Agent works through everything that repeats. Both run on your own machine, use the AI plan you already have, and cost nothing."
      >
        <div className="wk-ctas">
          <Link className="btn btn-primary" href="/projects/monomind" data-cta="product-hero-monomind">
            Monomind <span aria-hidden="true">→</span>
          </Link>
          <Link className="btn btn-line" href="/projects/mono-agent" data-cta="product-hero-mono-agent">
            Mono Agent <span aria-hidden="true">→</span>
          </Link>
        </div>
      </PageHero>

      <section id="projects" className="st-sec wrap" aria-label="The two products">
        {listedProjects.map((p) => {
          const c = content[p.id];
          return (
            <article key={p.id} className="st-split" aria-labelledby={p.id}>
              <Link href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
                <img src={`/images/site/${c.image}.webp`} alt="" width={1440} height={960} loading="lazy" />
              </Link>
              <div>
                <h2 id={p.id}>
                  <b>{p.name}</b>
                </h2>
                <p>{c.short}</p>
                <ul className="st-ticks">
                  {c.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <Terminal title="Install" code={c.install.split("\n").slice(0, 2).join("\n")} />
                <Link className="st-link" href={`/projects/${p.slug}`} data-cta={`product-${p.id}`}>
                  Everything about {p.name} →
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      <section className="st-sec st-raised" aria-labelledby="which">
        <div className="wrap">
          <div className="st-head">
            <h2 id="which">
              Which one <b>do you need?</b>
            </h2>
            <p>Start with the work that takes most of your week. Many people end up with both: Mono Agent uses Monomind to run its AI steps.</p>
          </div>
          <table className="st-table">
            <thead>
              <tr>
                <td />
                <th scope="col">Monomind</th>
                <th scope="col">Mono Agent</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(([row, a, b]) => (
                <tr key={row}>
                  <th scope="row">{row}</th>
                  <td data-label="Monomind">{a}</td>
                  <td data-label="Mono Agent">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <HireUs
        cta="product"
        title={
          <>
            Want the result, <b>not the software?</b>
          </>
        }
        body="We study how your work runs today, then build and run the automations inside your own environment. It starts with a Discovery, and you pay after we deliver."
      />
    </>
  );
}
