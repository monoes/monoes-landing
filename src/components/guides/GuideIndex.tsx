import Link from "next/link";
import { PageTop } from "@/components/site/PageTop";
import type { Guide } from "@/lib/guides/types";

interface GuideIndexProps {
  heading: React.ReactNode;
  intro: string;
  basePath: string;
  guides: Guide[];
}

export function GuideIndex({ heading, intro, basePath, guides }: GuideIndexProps) {
  return (
    <>
      <PageTop title={heading} sub={intro} />
      <section className="st-sec wrap">
        <ul className="st-list">
          {guides.map((guide) => (
            <li key={guide.slug}>
              <Link href={`${basePath}/${guide.slug}`}>
                <h2>{guide.title}</h2>
                <p>{guide.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
