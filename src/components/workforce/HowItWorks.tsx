import { engagementPhases } from "@/lib/workforce";

export function HowItWorks() {
  return (
    <section className="st-sec wrap" aria-labelledby="phases">
      <div className="st-head">
        <h2 id="phases">
          Land small. Prove it. <b>Expand worker by worker.</b>
        </h2>
        <p>We don&apos;t ask you to commit to a platform rollout. We start on your single most painful process and let the ROI make the case for the next one.</p>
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
        High-risk decisions always go to a person. The worker executes the process; a human still owns the exceptions and approvals that matter.
      </p>
    </section>
  );
}
