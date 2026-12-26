import type { Metadata } from "next";
import Link from "next/link";
import { Figure } from "@/components/site/Figure";
import { HireUs } from "@/components/site/HireUs";
import { PageHero } from "@/components/site/PageHero";
import { PrintButton } from "@/components/site/PrintButton";
import { JsonLd } from "@/components/workers/parts";
import { contents, departments, loopJobs, message, PER_DAY, plan, queues, roles, sources } from "@/content/whitepaper";
import { humanInLoopLevels } from "@/lib/workforce";

const title = "The One-Person Company: how AI runs the digital side of a business";
const description =
  "Every digital job follows the same loop, and AI can now run all of it. Five simple ideas from science, shown in motion, and a 90-day plan for your first process.";
const UPDATED = "2026-12-26";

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

const nth = (i: number) => ({ "--i": i }) as React.CSSProperties;

const invoiceCosts = [
  { label: "The best fifth of companies", cost: 3.12 },
  { label: "Everyone else", cost: 13.11 },
];

const STATIONS = [
  { name: "Read", x: 210, y: 40 },
  { name: "Decide", x: 380, y: 210 },
  { name: "Act", x: 210, y: 380 },
  { name: "Learn", x: 40, y: 210 },
];

export default function WhitepaperPage() {
  const found = message.filter((m) => m.field);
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
        sub="AI can run the whole digital side of a business, from the first email to the last report. Here is why, in five simple ideas from science."
      >
        <div className="wk-ctas">
          <a className="btn btn-primary" href="#summary">
            See how <span aria-hidden="true">↓</span>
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
            One person. <b>A whole company.</b>
          </>
        }
      >
        <p className="wp-lead">
          Think of everything your business does on a screen: orders, invoices, replies, reports, campaigns, contracts, payroll. All of it is information that comes in, gets
          understood, and turns into an action.
        </p>
        <p>
          Machines have carried information for decades. Now they understand it too. That was the missing piece, and it changes what one person can run. Every digital part of a
          business can be done by AI, from end to end, while you decide where it goes.
        </p>
      </Part>

      <Part
        id="loop"
        className="st-raised"
        title={
          <>
            Every digital job is <b>the same loop.</b>
          </>
        }
      >
        <p className="wp-lead">Read, decide, act, learn. An invoice goes around it. So does a customer email, and so does a job application.</p>
        <Figure className="wp-loop" label="A loop with four stops: read, decide, act and learn. Different kinds of work travel around the same loop.">
          <svg viewBox="-16 -8 452 436" aria-hidden="true">
            <circle className="track" cx="210" cy="210" r="170" />
            <g className="orbit">
              <path d="M 210 40 A 170 170 0 0 0 89.8 89.8" />
              <circle cx="210" cy="40" r="13" />
            </g>
            {STATIONS.map((s, i) => (
              <g key={s.name} className="stop" style={nth(i)}>
                <rect x={s.x - 56} y={s.y - 25} width="112" height="50" rx="25" />
                <text x={s.x} y={s.y + 8}>
                  {s.name}
                </text>
              </g>
            ))}
            {loopJobs.map((j, i) => (
              <text key={j} className="job" x="210" y="219" style={nth(i)}>
                {j}
              </text>
            ))}
          </svg>
        </Figure>
        <p>
          In 1936 Alan Turing described what every step-by-step method has in common, and why a machine can carry out any of them.
          <Ref id="turing" /> Office work is full of such methods: check the order, apply the rule, book the entry. Whatever you can explain to a new colleague, you can hand to a
          machine.
        </p>
      </Part>

      <Part
        id="understand"
        title={
          <>
            AI added the part that was missing: <b>it understands.</b>
          </>
        }
      >
        <p className="wp-lead">Software used to need forms, because it could not read a sentence. AI reads the way people write.</p>
        <Figure className="wp-read" label="AI reads a customer's email, finds the product, order, problem, wish and deadline, then books the replacement and answers.">
          <blockquote>
            {message.map((m) => {
              const i = found.indexOf(m);
              return i < 0 ? m.text : (
                <mark key={m.field} style={nth(i)}>
                  {m.text}
                </mark>
              );
            })}
          </blockquote>
          <dl>
            {found.map((m, i) => (
              <div key={m.field} style={nth(i)}>
                <dt>{m.field}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
          <p className="done">Replacement booked for Thursday. Customer answered.</p>
        </Figure>
        <p>
          The same skill reads a contract, a scanned receipt, a CV or a spreadsheet nobody has cleaned up. Once the meaning is clear, the rest is steps, and steps are what machines
          do best.
        </p>
      </Part>

      <Part
        id="waiting"
        className="st-peach"
        title={
          <>
            Most work isn&apos;t being done. <b>It is waiting.</b>
          </>
        }
      >
        <p className="wp-lead">In an inbox. For an approval. For Monday. AI workers start the moment something arrives, so the pile never forms.</p>
        <Figure className="wp-queue" label={`With ${PER_DAY} requests a day, ${queues[0].open} are open at any moment at three days each, and about ${queues[1].open} at one hour each.`}>
          <figcaption>Open requests at any moment, when {PER_DAY} arrive every day</figcaption>
          {queues.map((q) => (
            <div key={q.who}>
              <p>
                <b>{q.who}</b> <span>{q.time}</span>
              </p>
              <div className="dots" aria-hidden="true">
                {Array.from({ length: q.open }, (_, i) => (
                  <i key={i} style={nth(i)} />
                ))}
              </div>
              <strong>{q.open}</strong>
            </div>
          ))}
        </Figure>
        <p>
          This is Little&apos;s law, proved in 1961: the work lying open equals how fast it arrives, multiplied by how long each piece takes.
          <Ref id="little" /> Shorten the time from days to an hour and the pile disappears by itself. Nobody has to work harder.
        </p>
      </Part>

      <Part
        id="whole"
        className="st-night"
        title={
          <>
            Join the loops, and <b>the company runs.</b>
          </>
        }
      >
        <p className="wp-lead">
          The result of one job is the start of the next. A won deal becomes an order, the order an invoice, the invoice a line in the report. Connect them all and the digital side
          of the business moves on its own.
        </p>
        <Figure className="wp-depts" label={`The ${departments.length} departments our AI workers cover, switching on one after another.`}>
          <ul>
            {departments.map((d, i) => (
              <li key={d.href} style={nth(i)}>
                <Link href={d.href}>{d.name}</Link>
              </li>
            ))}
          </ul>
        </Figure>
        <p>
          We have mapped 136 AI workers across {departments.length} departments. Choose any department above to see its workers handle a case, step by step.
        </p>
      </Part>

      <Part
        id="growth"
        title={
          <>
            And it <b>keeps growing.</b>
          </>
        }
      >
        <p className="wp-lead">From 2019 to 2025, the length of task AI can complete doubled about every seven months.</p>
        <Figure className="wp-grow" label="Eleven bars, each twice as tall as the one before: what doubling every seven months looks like over six years.">
          <div aria-hidden="true">
            {Array.from({ length: 11 }, (_, i) => (
              <i key={i} style={{ ...nth(i), height: `${100 / 2 ** (10 - i)}%` }} />
            ))}
          </div>
          <figcaption>
            <span>2019</span>
            <span>One bar for every seven months</span>
            <span>2025</span>
          </figcaption>
        </Figure>
        <p>
          METR measured this on software tasks.
          <Ref id="metr" /> Doubling is easy to underestimate: ten doublings make a thousand times. A process you hand over today gets better with every new model, without you
          rebuilding it.
        </p>
        <h3>You can already see it at work</h3>
        <dl className="wp-facts">
          <div>
            <dt>84.9%</dt>
            <dd>
              of the time, GPT-5.5 matched or beat the work of professionals, across 44 occupations, OpenAI reports.
              <Ref id="gdpval" />
            </dd>
          </div>
          <div>
            <dt>15%</dt>
            <dd>
              more customer issues solved per hour, on average, once 5,172 support agents had an AI assistant.
              <Ref id="support" />
            </dd>
          </div>
        </dl>
        <Figure className="wp-bars" label="Cost to process one invoice: 3.12 dollars at the best fifth of companies, 13.11 dollars at everyone else.">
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
        </Figure>
        <p>That gap is your opportunity: the same invoice, at a quarter of the cost, in the best-run companies.</p>
      </Part>

      <Part
        id="you"
        className="st-raised"
        title={
          <>
            AI runs the business. <b>You lead it.</b>
          </>
        }
      >
        <p className="wp-lead">Your day changes from doing the work to deciding what is worth doing.</p>
        <dl className="wp-roles">
          {roles.map((r) => (
            <div key={r.title}>
              <dt>{r.title}</dt>
              <dd>{r.body}</dd>
            </div>
          ))}
        </dl>
        <h3>Five levels, up to full autonomy</h3>
        <Figure className="wp-climb" label="Five levels of autonomy, from doing everything by hand to AI that handles the exceptions too.">
          <ol>
            {humanInLoopLevels.map((l) => (
              <li key={l.level} style={nth(l.level)}>
                <span>{l.name}</span>
              </li>
            ))}
          </ol>
        </Figure>
      </Part>

      <Part
        id="start"
        title={
          <>
            Your first process, <b>running in ninety days.</b>
          </>
        }
      >
        <p className="wp-lead">Start with one. The second is faster, because the rules, the systems and the trust are already there.</p>
        <Figure className="wp-plan" label="A 90-day plan in four steps.">
          <ol className="st-steps">
            {plan.map((p, i) => (
              <li key={p.title} style={nth(i)}>
                <h3>
                  {p.title} <small>{p.when}</small>
                </h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </Figure>
        <h3>Start today, free</h3>
        <p>
          <Link href="/projects/mono-agent">Mono Agent</Link> runs your repeating office work on your own machine.{" "}
          <Link href="/projects/monomind">Monomind</Link> gives your coding assistant a memory and a team. Both use the AI subscription you already have.
        </p>
      </Part>

      <HireUs
        cta="whitepaper"
        title={
          <>
            Or let us <b>build it with you.</b>
          </>
        }
        body="Tell us which work fills your week. We study it, build the workers and hand them over, and you pay after we deliver. The first three clients get 20% off implementation in return for a named reference."
      />

      <Part
        id="sources"
        title={
          <>
            The science <b>behind it.</b>
          </>
        }
      >
        <ol className="wp-sources">
          {sources.map((s) => (
            <li key={s.id} id={`source-${s.id}`}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.title}
              </a>
              <p>
                {s.who}. {s.method}
              </p>
            </li>
          ))}
        </ol>
        <p className="wk-fine">
          The email and the {PER_DAY} requests a day are examples. That AI can run every digital part of a business is our own conclusion from these ideas, and what we build
          Monoes on. Questions? Write to <a href="mailto:hello@monoes.me">hello@monoes.me</a>.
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
