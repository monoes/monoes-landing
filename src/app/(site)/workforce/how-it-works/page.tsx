import type { Metadata } from "next";
import Link from "next/link";
import { architectureLayers, humanInLoopLevels, processDefinitionExample, evaluationMetricsExample, connectors } from "@/lib/workforce";
import { PageHero } from "@/components/site/PageHero";
import { Terminal } from "@/components/site/Terminal";

export const metadata: Metadata = {
  title: "How Monoes Workforce Works: Architecture",
  alternates: { canonical: "/workforce/how-it-works" },
  description:
    "The Workflow / Agent / Policy / Connector model behind Monoes Workforce, human-in-the-loop levels, the process definition format, and how agent performance is evaluated.",
};

export default function WorkforceHowItWorksPage() {
  return (
    <>
      <PageHero
        image="mono-agent"
        alt="Small robots running a wooden marble track: one loads envelopes, one checks each at a gate, one collects finished parcels"
        label="How Workforce works"
        title={
          <>
            AI does the work. <b>You are in charge.</b>
          </>
        }
        sub="A worker has four parts: a workflow, an AI agent, your rules and connectors. Each can be swapped on its own, so when a better model arrives, your workers get better too."
      >
        <div className="wk-ctas">
          <Link className="btn btn-primary" href="/workforce#discovery" data-cta="how-discovery">
            See what you receive <span aria-hidden="true">→</span>
          </Link>
          <a className="btn btn-line" href="#human-in-the-loop">
            Who decides what
          </a>
        </div>
      </PageHero>

      <section id="architecture" className="st-sec wrap" aria-labelledby="layers">
        <div className="st-head">
          <h2 id="layers">
            Four layers, <b>each with one job.</b>
          </h2>
          <p>The AI brings the thinking. Your rules decide what it may do. Together they can run a whole process, start to finish.</p>
        </div>
        <dl className="st-rows">
          {architectureLayers.map((layer) => (
            <div key={layer.name}>
              <dt>
                {layer.name}
                <small>{layer.role}</small>
              </dt>
              <dd>{layer.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="human-in-the-loop" className="st-sec st-night" aria-labelledby="levels">
        <div className="wrap">
          <div className="st-head">
            <h2 id="levels">
              You choose <b>how much it does alone.</b>
            </h2>
            <p>We start at level 2 and climb with you, all the way to workers that handle the exceptions themselves.</p>
          </div>
          <dl className="st-rows">
            {humanInLoopLevels.map((lvl) => (
              <div key={lvl.level}>
                <dt>
                  Level {lvl.level}: {lvl.name}
                  {lvl.level === 2 && <small>Where every engagement starts</small>}
                </dt>
                <dd>{lvl.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="process-model" className="st-sec wrap" aria-labelledby="model">
        <div className="st-split">
          <div>
            <h2 id="model">
              Your process, <b>written down as rules.</b>
            </h2>
            <p>Not a prompt and not a drawing of a flowchart: a versioned definition that the workflow layer executes. This one handles invoices.</p>
          </div>
          <Terminal title="invoice_processing" code={processDefinitionExample} />
        </div>
        <div className="st-split" id="evaluation">
          <div>
            <h2>
              Every worker is held <b>to a scorecard.</b>
            </h2>
            <p>Your past cases become the test for each new version, before it runs live. The figures come from your own cases, so you see exactly how good it is and watch it improve.</p>
          </div>
          <Terminal title="Accounts payable scorecard" code={evaluationMetricsExample} />
        </div>
      </section>

      <section id="connectors" className="st-sec st-peach" aria-labelledby="systems">
        <div className="wrap">
          <div className="st-head">
            <h2 id="systems">
              It connects to <b>what you already run.</b>
            </h2>
            <p>
              {connectors.slice(0, -1).join(", ")} and {connectors.at(-1)}. No rip and replace. The connector layer is a standard bridge to your systems, and new ones are
              added as customers need them.
            </p>
          </div>
          <div className="wk-ctas">
            <Link className="btn btn-primary" href="/workforce/request" data-cta="how-request">
              Choose a worker <span aria-hidden="true">→</span>
            </Link>
            <Link className="btn btn-line" href="/security">
              How we handle your data
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
