import { discoveryPackages, discoveryPaymentNote, discoveryContactEmail, discoveryEmailBody, pilotBracketNote } from "@/lib/workforce";

const mailtoHref = (subject: string) => `mailto:${discoveryContactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(discoveryEmailBody)}`;

export function DiscoveryPackages() {
  return (
    <section id="discovery" className="st-sec st-night" aria-labelledby="discovery-title">
      <div className="wrap">
        <div className="st-head">
          <h2 id="discovery-title">
            Start with the research. <b>Pay after we deliver.</b>
          </h2>
          <p>{discoveryPaymentNote} Implementation is scoped and quoted after we know what we&apos;re automating.</p>
        </div>
        <div className="st-prices">
          {discoveryPackages.map((pkg) => (
            <article key={pkg.id}>
              <h3>
                {pkg.name}
                <span>{pkg.id === "sme" ? `${pkg.duration}, paid` : "Paid"} after delivery</span>
              </h3>
              <p>{pkg.description}</p>
              <ul className="st-ticks">
                {pkg.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a className={pkg.id === "1-day" ? "btn btn-primary" : "btn btn-line"} href={mailtoHref(pkg.mailSubject)} data-cta={`discovery-${pkg.id}`}>
                {pkg.cta} <span aria-hidden="true">→</span>
              </a>
            </article>
          ))}
        </div>
        <p className="wk-fine" style={{ maxWidth: "72ch", marginTop: 56 }}>
          {pilotBracketNote} Not ready to commit yet? <a href="#book-a-call">Book a 30-minute call instead</a>.
        </p>
      </div>
    </section>
  );
}
