import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = {
  title: "Security & Data Handling",
  description:
    "How Monoes Workforce handles client data: local-first storage, no cloud vector DB, BYOK encryption, human-in-the-loop on high-risk decisions, and full audit trails behind every worker action.",
  alternates: { canonical: "/security" },
};

const principles = [
  {
    title: "Local-first, no cloud vector DB",
    body: "Monomind stores memory and embeddings in local SQLite on infrastructure you control. We do not ship your data to a third-party vector database. Embeddings run locally.",
  },
  {
    title: "Bring your own keys (BYOK)",
    body: "All LLM calls are made with API keys you provide and own. We never proxy your prompts through a shared account. You can rotate or revoke keys at any time without our involvement.",
  },
  {
    title: "Human-in-the-loop on what matters",
    body: "Monomind's org runtime includes a real policy engine that governs what each agent role can do autonomously - tool allow/deny lists, file scope restrictions, and audit trails are part of the open-source engine. During an engagement, we configure that layer with the approval rules specific to your business - like pausing on an invoice over a threshold you set - so a reasoning model is never the thing that decides what's allowed.",
  },
  {
    title: "Full audit trail",
    body: "Every worker action is logged with inputs, outputs, timestamps, and the policy version in effect. When we build ERP, CRM, or email actions into a worker during an engagement, those actions are logged the same way, so you can replay any decision after the fact.",
  },
  {
    title: "Connectors are bridges, not data stores",
    body: "When we build connectors to your ERP, CRM, and email during an engagement, they are standard bridges that read and write through your existing APIs. They hold no data of their own and can be swapped without touching process logic. We never copy your system of record into ours.",
  },
  {
    title: "Versioned, testable policies",
    body: "The policy engine underneath every worker is versioned and auditable at the engine level. The specific rules - approval thresholds, vendor matching logic, exception routing - are configured per engagement, and you can see exactly which policy version governed any past action and roll back if needed.",
  },
];

export default function SecurityPage() {
  return (
    <>
      <PageHero
        image="mono-agent"
        alt="A small robot at a gate checks an envelope with a magnifying glass before it moves on"
        label="Security"
        title={
          <>
            Your data. Your decisions. <b>Your walls.</b>
          </>
        }
        sub="Workforce touches your ERP, CRM and email, the systems that hold the financial and personal data your business runs on. This is what is built into Monomind's open-source engine, and what we set up per engagement on top of it."
      />
      <section className="st-sec wrap" aria-label="How we handle data">
        <dl className="st-rows">
          {principles.map((p) => (
            <div key={p.title}>
              <dt>{p.title}</dt>
              <dd>{p.body}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="st-sec st-peach" aria-labelledby="detail">
        <div className="wrap">
          <div className="st-head">
            <h2 id="detail">
              Don&apos;t take our word. <b>Read the source.</b>
            </h2>
            <p>The architecture behind these safeguards is on the How it works page, and the engine is open source on GitHub.</p>
          </div>
          <div className="wk-ctas">
            <Link className="btn btn-primary" href="/workforce/how-it-works">
              Read the architecture <span aria-hidden="true">→</span>
            </Link>
            <a className="btn btn-line" href="https://github.com/monoes/monomind" target="_blank" rel="noopener noreferrer">
              Audit the source
            </a>
          </div>
          <p className="wk-fine">
            Questions about data residency, encryption, SSO or sub-processors for a specific engagement? <a href="mailto:hello@monoes.me">Ask us directly</a>.
          </p>
        </div>
      </section>
    </>
  );
}
