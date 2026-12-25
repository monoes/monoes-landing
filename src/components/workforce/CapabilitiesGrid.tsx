import Link from "next/link";
import { DEPARTMENT_SLUGS } from "@/lib/department-slugs";
import { picture } from "@/lib/workers";
import { capabilities } from "@/lib/workforce";

const slugOf = (department: string) => DEPARTMENT_SLUGS[department === "HR / Human Capital" ? "HR / Human Capital Management" : department];

export function CapabilitiesGrid() {
  return (
    <section className="st-sec st-raised" aria-labelledby="departments">
      <div className="wrap wk-related" style={{ paddingBottom: 0 }}>
        <div className="st-head">
          <h2 id="departments">
            Six departments. <b>One platform underneath.</b>
          </h2>
          <p>We don&apos;t build a new tool per department. We configure the same engine against each team&apos;s process. This is a starting sample, not the ceiling.</p>
        </div>
        <ul>
          {capabilities.map((cap) => {
            const slug = slugOf(cap.department);
            return (
              <li key={cap.department}>
                <Link href={`/workforce/capabilities/${slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
                  <img src={picture(slug, "-640")} alt="" width={640} height={427} loading="lazy" />
                  <b>{cap.department}</b>
                  <span>{cap.workers.join(", ")}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link className="st-link" href="/workforce/capabilities">
          Meet all 136 workers in 23 departments →
        </Link>
      </div>
    </section>
  );
}
