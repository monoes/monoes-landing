import { foundingClientProgram, discoveryContactEmail } from "@/lib/workforce";

const mailBody =
  "I'm interested in a founding client slot.\n\n- Company name:\n- The process I'd automate first:\n- Preferred Discovery package (1-Day $3,000 / 5-Day $12,000 / SME Discovery from $15,000):\n";
const mailHref = `mailto:${discoveryContactEmail}?subject=${encodeURIComponent(foundingClientProgram.mailSubject)}&body=${encodeURIComponent(mailBody)}`;

export function FoundingClientProgram() {
  return (
    <section className="st-sec st-peach" aria-labelledby="founding">
      <div className="wrap">
        <div className="st-head">
          <h2 id="founding">
            We&apos;re taking on <b>{foundingClientProgram.slotsTotal} founding clients.</b>
          </h2>
          <p>
            We don&apos;t have case studies to show you yet, because we haven&apos;t built them. Instead of pretending otherwise, here&apos;s the trade we&apos;re offering
            the first {foundingClientProgram.slotsTotal} companies who work with us.
          </p>
        </div>
        <div className="st-cols">
          {foundingClientProgram.terms.map((term) => (
            <div key={term.label}>
              <h3>{term.label}</h3>
              <p>{term.detail}</p>
            </div>
          ))}
        </div>
        <div className="wk-ctas" style={{ marginTop: 48 }}>
          <a className="btn btn-primary" href={mailHref} data-cta="founding">
            Ask about a founding slot <span aria-hidden="true">→</span>
          </a>
        </div>
        <p className="wk-fine">Once {foundingClientProgram.slotsTotal} are filled, this offer is gone.</p>
      </div>
    </section>
  );
}
