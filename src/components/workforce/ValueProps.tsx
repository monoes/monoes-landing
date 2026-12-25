import { valueProps } from "@/lib/workforce";

export function ValueProps() {
  return (
    <section className="st-sec wrap" aria-labelledby="outcomes">
      <div className="st-head">
        <h2 id="outcomes">
          We don&apos;t sell you a model. <b>We sell you the outcome.</b>
        </h2>
        <p>What changes on your P&amp;L once the process runs itself.</p>
      </div>
      <dl className="st-rows">
        {valueProps.map((prop) => (
          <div key={prop.title}>
            <dt>{prop.title}</dt>
            <dd>{prop.description}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
