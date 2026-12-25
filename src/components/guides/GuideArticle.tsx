import Link from "next/link";
import { PageTop } from "@/components/site/PageTop";
import type { Guide } from "@/lib/guides/types";

interface GuideArticleProps {
  guide: Guide;
  section: { label: string; href: string };
}

export function GuideArticle({ guide, section }: GuideArticleProps) {
  const url = `https://monoes.me${section.href}/${guide.slug}`;
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      dateModified: new Date(guide.updated).toISOString(),
      author: { "@type": "Organization", name: "Monoes", url: "https://monoes.me" },
      publisher: {
        "@type": "Organization",
        name: "Monoes",
        logo: { "@type": "ImageObject", url: "https://monoes.me/images/logo-512.png" },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: guide.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Monoes", item: "https://monoes.me" },
        { "@type": "ListItem", position: 2, name: section.label, item: `https://monoes.me${section.href}` },
        { "@type": "ListItem", position: 3, name: guide.title, item: url },
      ],
    },
  ];

  return (
    <article>
      <PageTop
        crumb={
          <>
            <Link href={section.href}>{section.label}</Link>, updated {guide.updated}
          </>
        }
        title={guide.title}
      />
      <div className="wrap st-article">
        <p className="wp-lead">{guide.summary}</p>

        {guide.table && (
          <table className="st-table">
            <thead>
              <tr>
                {guide.table.columns.map((col, i) => (col ? <th key={col} scope="col">{col}</th> : <td key={i} />))}
              </tr>
            </thead>
            <tbody>
              {guide.table.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row">{cell}</th>
                    ) : (
                      <td key={i} data-label={guide.table!.columns[i]}>{cell}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {guide.sections.map((s) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            {s.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}
            {s.bullets && (
              <ul className="st-bullets">
                {s.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            )}
          </section>
        ))}

        <section>
          <h2>Frequently asked questions</h2>
          {guide.faqs.map((faq) => (
            <div key={faq.question}>
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </div>
          ))}
        </section>

        <nav aria-label="Related pages">
          <h2>Read next</h2>
          <ul>
            {guide.related.map((link) => (
              <li key={link.href}>
                <Link className="st-link" href={link.href}>{link.label} →</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </article>
  );
}
