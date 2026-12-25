import Link from "next/link";
import { discoveryPackages } from "@/lib/workforce";

/** The paid way in, for visitors who would rather not build it themselves. */
export function HireUs({ title, body, cta }: { title: React.ReactNode; body: string; cta: string }) {
  return (
    <section className="st-sec st-night" aria-labelledby="hire-us">
      <div className="wrap">
        <div className="st-head">
          <h2 id="hire-us">{title}</h2>
          <p>{body}</p>
        </div>
        <dl className="st-rows">
          {discoveryPackages.map((pkg) => (
            <div key={pkg.id}>
              <dt>
                {pkg.name}
                <small>{pkg.id === "sme" ? `${pkg.duration}, paid` : "Paid"} after delivery</small>
              </dt>
              <dd>{pkg.description}</dd>
            </div>
          ))}
        </dl>
        <div className="wk-ctas" style={{ marginTop: 44 }}>
          <Link className="btn btn-primary" href="/workforce#discovery" data-cta={`${cta}-discovery`}>
            See what you receive <span aria-hidden="true">→</span>
          </Link>
          <Link className="btn btn-line" href="/workforce#book-a-call" data-cta={`${cta}-call`}>
            Talk first, 30 minutes, free
          </Link>
        </div>
      </div>
    </section>
  );
}
