import Link from "next/link";

export function PoweredByMonomind() {
  return (
    <section className="st-sec wrap" aria-labelledby="engine">
      <div className="st-split">
        {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
        <img src="/images/site/monomind.webp" alt="A crew of small robots building a model of connected wooden balls, while one files a card in a cabinet" width={1440} height={960} loading="lazy" />
        <div>
          <h2 id="engine">
            The engine is <b>open source.</b>
          </h2>
          <p>
            Monomind is our orchestration engine: persistent memory, agent teams and approval rules. Developers run it themselves for free. Workforce is the same engine,
            configured and operated by us against your business processes.
          </p>
          <Link className="st-link" href="/projects/monomind">
            See what runs underneath →
          </Link>
        </div>
      </div>
    </section>
  );
}
