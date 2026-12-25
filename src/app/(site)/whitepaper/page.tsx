import type { Metadata } from "next";
import Link from "next/link";
import { HireUs } from "@/components/site/HireUs";
import { PageHero } from "@/components/site/PageHero";
import { PrintButton } from "@/components/site/PrintButton";
import { CostCalculator } from "@/components/workers/CostCalculator";
import { JsonLd } from "@/components/workers/parts";
import { contents, evidence, firstProcess, gateRules, invoice, plan, sources } from "@/content/whitepaper";
import { humanInLoopLevels } from "@/lib/workforce";

const title = "The One-Person Company: a white paper on AI workers";
const description =
  "What routine work costs, what the studies say about AI for and against, why approval alone is not enough, and a 90-day plan for your first process. Every figure links to its source.";
const UPDATED = "2026-12-25";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/whitepaper" },
  openGraph: { type: "article", title, description, url: "/whitepaper", modifiedTime: UPDATED, images: [{ url: "/images/site/whitepaper-og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/site/whitepaper-og.jpg"] },
};

/** A numbered link to the source list. An unknown id fails the build, so no figure can lose its source. */
function Ref({ id }: { id: string }) {
  const n = sources.findIndex((s) => s.id === id) + 1;
  if (!n) throw new Error(`white paper: no source called "${id}"`);
  return (
    <a className="wp-ref" href={`#source-${id}`} aria-label={`Source ${n}`}>
      {n}
    </a>
  );
}

function Part({ id, title, className = "", children }: { id: string; title: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`st-sec wp-part ${className}`} aria-labelledby={`${id}-title`}>
      <div className="wrap wp-grid">
        <h2 id={`${id}-title`}>{title}</h2>
        <div className="wp-body">{children}</div>
      </div>
    </section>
  );
}

const invoiceCosts = [
  { label: "Best fifth", cost: 3.12 },
  { label: "Average", cost: 10.18 },
  { label: "Everyone but the best fifth", cost: 13.11 },
];

export default function WhitepaperPage() {
  return (
    <>
      <PageHero
        image="whitepaper"
        alt="One person's desk with a mug, glasses and an open notebook. Seven small robots carry papers, post a letter and stack coins around it"
        label="White paper, December 2026"
        title={
          <>
            The one&#8209;person <b>company.</b>
          </>
        }
        sub="How to hand routine work to AI workers, keep the decisions that matter, and prove it paid off. Ten minutes to read."
      >
        <div className="wk-ctas">
          <a className="btn btn-primary" href="#summary">
            Read it <span aria-hidden="true">↓</span>
          </a>
          <PrintButton />
        </div>
      </PageHero>

      <nav className="wp-contents" aria-label="Contents">
        <ol className="wrap">
          {contents.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`}>{c.label}</a>
            </li>
          ))}
        </ol>
      </nav>

      <Part
        id="summary"
        title={
          <>
            In <b>one minute.</b>
          </>
        }
      >
        <p className="wp-lead">Most companies buy AI tools. Few change the work. We think that is why so much money goes in and so little comes out.</p>
        <p>
          In a 2025 survey of 1,250 companies, 60% said they were getting no material value from AI, and 5% said they were getting it at scale.
          <Ref id="bcg" /> We think the difference lies less in the tools than in what people do with them.
        </p>
        <p>This paper makes one argument, in three parts:</p>
        <ol className="wp-claims">
          <li>
            <b>Hand over a whole process, not a task.</b> Minutes saved here and there disappear into the day. A process that no longer needs you gives back something you can
            count.
          </li>
          <li>
            <b>Keep the decisions, and design them well.</b> A person in the loop helps only if they see few cases, with the reason in front of them.
          </li>
          <li>
            <b>Measure before and after.</b> People misjudge what AI does for them. A stopwatch does not.
          </li>
        </ol>
        <p>One person can then run work that used to fill several calendars. How much depends on your process, which is why the plan below starts with measuring it.</p>
      </Part>

      <Part
        id="cost"
        className="st-raised"
        title={
          <>
            Routine work has <b>a price tag.</b>
          </>
        }
      >
        <p className="wp-lead">Nobody sends you a bill for it, so it is easy to miss. Take one invoice.</p>
        <figure className="wp-bars">
          <figcaption>
            Cost to process one invoice
            <Ref id="ardent" />
          </figcaption>
          <dl>
            {invoiceCosts.map((c, i) => (
              <div key={c.label} data-best={i === 0 || undefined}>
                <dt>{c.label}</dt>
                <dd>
                  <span style={{ width: `${(c.cost / 13.11) * 100}%` }} aria-hidden="true" />
                  <b>${c.cost.toFixed(2)}</b>
                </dd>
              </div>
            ))}
          </dl>
        </figure>
        <p>
          The same piece of paper costs four times as much in one company as in another, and takes 10.9 days on average. Paperwork adds up elsewhere too. Small and mid-size
          firms in Germany put the time they spend on legal requirements alone at 32 hours a month.
          <Ref id="kfw" />
        </p>
        <div className="wp-screen">
          <h3>What does yours cost?</h3>
          <p>Pick something your team does every week, and move the sliders. Nothing you enter leaves this page.</p>
          <CostCalculator unit="cases" volume={300} minutes={12} />
        </div>
      </Part>

      <Part
        id="evidence"
        title={
          <>
            Does AI help? <b>Often. Not always.</b>
          </>
        }
      >
        <p className="wp-lead">Anyone selling you AI will show you the first two rows. Here are all four.</p>
        <table className="st-table wp-evidence">
          <thead>
            <tr>
              <th scope="col">Where</th>
              <th scope="col">What was found</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            {evidence.map((e) => (
              <tr key={e.where}>
                <th scope="row">{e.where}</th>
                <td data-label="What was found">
                  {e.result}
                  <Ref id={e.source} />
                </td>
                <td data-label="Result">
                  <b data-verdict={e.verdict}>{e.verdict}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          The developers are the warning. They were experts, they were slower, and they were sure they had been faster. Later data suggests newer tools help more, but the lesson
          about judging by feel stands.
        </p>
        <p>
          The government department is the other half of the story. People did save time. It just did not show up as more work done. Our reading: when you speed up one step and
          leave the rest alone, the time leaks away. When the whole process moves, there is nowhere for it to leak to.
        </p>
      </Part>

      <Part
        id="approval"
        className="st-night"
        title={
          <>
            &ldquo;A human approves it&rdquo; <b>is not a safety plan.</b>
          </>
        }
      >
        <p className="wp-lead">We put a person in front of every risky step. We also think most approval steps are badly built, and the research agrees.</p>
        <p>
          Across more than 100 experiments, people working with AI did worse on average than the better of the two alone, mostly when making decisions.
          <Ref id="vaccaro" /> In one trial, doctors who were shown wrong AI advice became 14 points less accurate, even though they had been trained in AI.
          <Ref id="doctors" /> And in a public contest, attackers got AI agents to break their own rules more than 60,000 times.
          <Ref id="redteam" />
        </p>
        <p>So an approval step has to be designed. These are the four rules we build by.</p>
        <dl className="wp-rules">
          {gateRules.map((r) => (
            <div key={r.title}>
              <dt>{r.title}</dt>
              <dd>{r.body}</dd>
            </div>
          ))}
        </dl>
        <p>
          European law points the same way. For high-risk systems, the AI Act requires that people can oversee the system, override it, stop it, and stay aware of the pull to
          over-trust it.
          <Ref id="act" />
        </p>
      </Part>

      <Part
        id="model"
        title={
          <>
            Workers do. Rules limit. <b>You decide.</b>
          </>
        }
      >
        <p className="wp-lead">Three roles, kept apart on purpose. The model that reads the document never decides what it is allowed to do.</p>
        <p>Here is one invoice on its way through. The example is illustrative.</p>
        <ol className="wp-flow">
          {invoice.map((s) => (
            <li key={s.step} data-who={s.who}>
              <span>{s.who}</span>
              <div>
                <h3>{s.step}</h3>
                <p>{s.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <h3>How much it does alone is your choice</h3>
        <p>There are five levels. We start every client at level 2, and move up only when the record shows it is safe.</p>
        <ol className="wp-levels" start={0}>
          {humanInLoopLevels.map((l) => (
            <li key={l.level} data-start={l.level === 2 || undefined}>
              <b>{l.level}</b>
              <div>
                <h4>{l.name}</h4>
                <p>{l.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </Part>

      <Part
        id="first"
        className="st-peach"
        title={
          <>
            Start with the work <b>nobody would miss.</b>
          </>
        }
      >
        <p className="wp-lead">The right first process is boring, frequent and easy to check. Tick what is true for yours.</p>
        <ul className="wp-check">
          {firstProcess.map((q) => (
            <li key={q}>
              <label>
                <input type="checkbox" /> {q}
              </label>
            </li>
          ))}
        </ul>
        <p>
          <b>Five or six ticks:</b> start here. <b>Three or four:</b> fix what is missing first, usually the rules that live in someone&apos;s head. <b>Two or fewer:</b> pick
          another process. This is our own rule of thumb, not a scientific scale.
        </p>
      </Part>

      <Part
        id="plan"
        title={
          <>
            Ninety days, <b>one process.</b>
          </>
        }
      >
        <p className="wp-lead">You can follow this plan with us, with someone else, or on your own.</p>
        <ol className="st-steps">
          {plan.map((p) => (
            <li key={p.title}>
              <h3>
                {p.title} <small>{p.when}</small>
              </h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ol>
        <p className="wp-stop">
          <b>Know when to stop.</b> If the worker still needs correcting on most cases after week 8, the process is not ready. Stop, keep the written rules, and choose another. You
          have lost two months on one process, not a year on a platform.
        </p>
      </Part>

      <Part
        id="start"
        className="st-raised"
        title={
          <>
            Two ways <b>to begin.</b>
          </>
        }
      >
        <h3>Do it yourself, free</h3>
        <p>
          <Link href="/projects/mono-agent">Mono Agent</Link> runs repeating office work on your own machine and stops at every gate you place.{" "}
          <Link href="/projects/monomind">Monomind</Link> does the same for software: it gives your coding assistant a memory, a map of the code and a team with limits. Both use the
          AI subscription you already have.
        </p>
        <h3>Have us do it</h3>
        <p>
          The hard part is rarely the software. It is sitting with the people who do the work and writing down the rules they carry in their heads. That is what a Discovery is. We
          study the process, find what slows it down, and hand you the documents and the automations. You pay after we deliver.
        </p>
        <p>
          We are new, and we have no published client results yet. So we don&apos;t quote you any. The first three clients get 20% off implementation in return for a named
          reference.
        </p>
      </Part>

      <HireUs
        cta="whitepaper"
        title={
          <>
            Show us the process <b>you would hand over first.</b>
          </>
        }
        body="We tell you honestly whether it is worth automating. If your volume is too low, we will say so on the free call."
      />

      <Part
        id="sources"
        title={
          <>
            Check <b>our work.</b>
          </>
        }
      >
        <p className="wp-lead">Every figure above comes from one of these. Under each is the reason to be careful with it.</p>
        <ol className="wp-sources">
          {sources.map((s) => (
            <li key={s.id} id={`source-${s.id}`}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.title}
              </a>
              <p>
                {s.who}. {s.method}
              </p>
              <p>
                <b>Be careful:</b> {s.caution}
              </p>
            </li>
          ))}
        </ol>
        <p className="wk-fine">
          This edition replaces the June 2026 paper. We checked its references again, found several that did not support what they were cited for, and removed them. Found another
          mistake? Write to <a href="mailto:hello@monoes.me">hello@monoes.me</a>.
        </p>
      </Part>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "The One-Person Company",
          description,
          dateModified: UPDATED,
          image: "https://monoes.me/images/site/whitepaper-og.jpg",
          author: { "@type": "Organization", name: "Monoes", url: "https://monoes.me" },
          publisher: { "@type": "Organization", name: "Monoes", url: "https://monoes.me" },
          mainEntityOfPage: "https://monoes.me/whitepaper",
        }}
      />
    </>
  );
}
