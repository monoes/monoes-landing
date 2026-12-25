"use client";

import Link from "next/link";
import { useState } from "react";

export interface SearchItem {
  name: string;
  headline: string;
  department: string;
  href: string;
}

/** Finds a worker by the words a visitor would use. */
export function CatalogSearch({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length ? items.filter((i) => words.every((w) => `${i.name} ${i.headline} ${i.department}`.toLowerCase().includes(w))) : [];

  return (
    <div className="wk-search" role="search">
      <label htmlFor="wk-q">What eats your team&apos;s time?</label>
      <input id="wk-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Invoices, onboarding, stock counts…" autoComplete="off" />
      {words.length > 0 && (
        <div className="wk-hits" aria-live="polite">
          {hits.length ? (
            <ul>
              {hits.slice(0, 7).map((h) => (
                <li key={h.href}>
                  <Link href={h.href}>
                    <b>{h.name}</b> <span>{h.headline}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              Nothing by that name. <Link href="/workforce/request">Tell us the process</Link> and we will say whether a worker can run it.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
