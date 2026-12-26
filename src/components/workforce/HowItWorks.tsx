import { engagementPhases } from "@/lib/workforce";

export function HowItWorks() {
  return (
    <section className="st-sec wrap" aria-labelledby="phases">
      <div className="st-head">
        <h2 id="phases">
          Start with one. <b>Expand worker by worker.</b>
        </h2>
        <p>We start with the process that hurts most and get it running. Then the next one, until the whole digital side of your business runs itself.</p>
      </div>
      <ol className="st-steps">
        {engagementPhases.map((phase) => (
          <li key={phase.phase}>
            <h3>
              {phase.phase} <small>{phase.timeline}</small>
            </h3>
            <p>{phase.outcome}</p>
          </li>
        ))}
      </ol>
      <p className="wk-notfor">
        You choose which decisions come to you. The workers run everything else, from start to finish, and keep a record of every step.
      </p>
    </section>
  );
}
