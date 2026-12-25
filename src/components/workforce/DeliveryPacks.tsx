import { deliveryPacks } from "@/lib/workforce";

export function DeliveryPacks() {
  return (
    <section id="delivery" className="st-sec wrap" aria-labelledby="delivery-title">
      <div className="st-head">
        <h2 id="delivery-title">
          Exactly what <b>you receive.</b>
        </h2>
        <p>Each Discovery ends with a delivery pack. Delivery means these documents and automations are handed over to you. The invoice follows delivery.</p>
      </div>
      {deliveryPacks.map((pack, i) => (
        <details key={pack.id} className="st-more" open={i === 0}>
          <summary>
            <b>{pack.name}</b>
            <span>{pack.summary}</span>
          </summary>
          <dl className="st-rows" style={{ marginBottom: 32 }}>
            {pack.items.map((item) => (
              <div key={item.title}>
                <dt>{item.title}</dt>
                <dd>{item.detail}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
    </section>
  );
}
