import type { Metadata } from "next";
import { PRODUCTS, getReleases } from "@/lib/releases";
import { PageTop } from "@/components/site/PageTop";
import { ReleaseEntry } from "@/components/changelog/ReleaseEntry";

// Releases are fetched from GitHub once, at build time.
export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "Release notes for Monomind, Mono Agent, MonoClip and MonoTask, pulled from GitHub Releases on every build.",
  alternates: { canonical: "/changelog" },
};

export default async function ChangelogPage() {
  const products = await Promise.all(
    PRODUCTS.map(async (product) => ({ ...product, releases: await getReleases(product.repo) })),
  );

  return (
    <>
      <PageTop title={<>What <b>changed.</b></>} sub="Every release, straight from GitHub. Open one to read its notes.">
        <nav aria-label="Products" className="wk-ctas">
          {products.slice(0, 2).map((p) => (
            <a key={p.id} className="btn btn-line" href={`#${p.id}`}>
              {p.name} {p.releases?.[0]?.version}
            </a>
          ))}
        </nav>
      </PageTop>
      {products.map((p) => {
        const releasesUrl = `https://github.com/${p.repo}/releases`;
        return (
          <section key={p.id} id={p.id} className="st-sec wrap" aria-labelledby={`${p.id}-title`}>
            <div className="st-head">
              <h2 id={`${p.id}-title`}>
                <b>{p.name}</b>
              </h2>
            </div>
            {p.releases?.map((release, i) => <ReleaseEntry key={release.tag} release={release} open={i === 0} />)}
            {!p.releases?.length && (
              <p>
                {p.releases ? "No releases published yet." : "The releases could not be loaded."}{" "}
                <a href={releasesUrl} target="_blank" rel="noopener noreferrer">
                  See them on GitHub
                </a>
                .
              </p>
            )}
          </section>
        );
      })}
    </>
  );
}
