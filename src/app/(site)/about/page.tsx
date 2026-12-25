import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { SOCIAL_LINKS } from "@/lib/social-links";
import { socialIcons } from "@/components/icons/social-icons";

export const metadata: Metadata = {
  title: "About Monoes",
  description:
    "Monoes builds open-source AI agent tooling and a paid Workforce service that automates business processes end-to-end. Founded by Morteza Nokhodian, the author of the Monomind orchestration engine.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        image="whitepaper"
        alt="One person's desk with a mug, glasses and an open notebook, and a crew of small robots working on it"
        label="About Monoes"
        title={
          <>
            One person, one engine, <b>two ways in.</b>
          </>
        }
        sub={
          <>
            Monoes makes two tools, <Link href="/projects/monomind">Monomind</Link> and <Link href="/projects/mono-agent">Mono Agent</Link>, and runs{" "}
            <Link href="/workforce">Monoes Workforce</Link>, a paid service for companies that want the outcome without running the software.
          </>
        }
      />
      <section className="st-sec wrap" aria-label="Who we are">
        <dl className="st-rows">
          <div>
            <dt>Who is behind this</dt>
            <dd>
              Monoes is founded and operated by <b>Morteza Nokhodian</b>, the author of the Monomind orchestration engine. Every line of Monomind is public on{" "}
              <a href="https://github.com/monoes" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              . When you hire Workforce, you work directly with the person who built the engine. There is no account manager in between.
            </dd>
          </div>
          <div>
            <dt>What we believe</dt>
            <dd>
              Most AI tools sell you a model and call it a worker. That isn&apos;t enough. A worker for accounts payable reads the invoice, matches it to the purchase
              order, decides whether it needs approval, posts it to your ERP and tells you what it did, with an audit trail behind every step. That takes a separate layer
              of rules, budgets and file limits, and a person on the decisions that matter. Monomind is the engine underneath it.
            </dd>
          </div>
        </dl>
      </section>
      <section className="st-sec st-peach" aria-labelledby="ways">
        <div className="wrap">
          <div className="st-head">
            <h2 id="ways">
              Run it yourself, <b>or hire us.</b>
            </h2>
          </div>
          <div className="st-cols">
            <div>
              <h3>Run it yourself, free</h3>
              <p>Install Monomind (Apache-2.0) and Mono Agent (free of charge) on your own machine, with the AI subscription you already have.</p>
              <Link className="st-link" href="/product">
                See both products →
              </Link>
            </div>
            <div>
              <h3>Hire us to run it</h3>
              <p>We deploy AI workers that carry out your real business processes on the systems you already use. Start with Discovery, paid after delivery.</p>
              <Link className="st-link" href="/workforce">
                Explore Workforce →
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="st-sec wrap" aria-labelledby="contact">
        <div className="st-head">
          <h2 id="contact">
            Get <b>in touch.</b>
          </h2>
          <p>
            For Workforce, write to <a href="mailto:hello@monoes.me">hello@monoes.me</a>. For open-source questions, use{" "}
            <a href="https://github.com/monoes/monomind/discussions" target="_blank" rel="noopener noreferrer">
              GitHub discussions
            </a>
            .
          </p>
        </div>
        <ul className="st-social">
          {SOCIAL_LINKS.map((link) => {
            const Icon = socialIcons[link.id];
            return (
              <li key={link.id}>
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  <Icon className="h-5 w-5 shrink-0" />
                  {link.name}
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
