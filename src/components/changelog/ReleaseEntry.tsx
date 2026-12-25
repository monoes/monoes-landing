import type { Release } from "@/lib/releases";
import { renderSafeMarkdown } from "@/lib/render-safe-markdown";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function ReleaseEntry({ release, open }: { release: Release; open?: boolean }) {
  // Release notes bring their own headings; push them below the page's h1, h2 and the release itself.
  const bodyHtml = release.body.trim() ? renderSafeMarkdown(release.body).replace(/<(\/?)h[1-4]>/g, "<$1h4>") : "";

  return (
    <details className="st-more" open={open}>
      <summary>
        <b>{release.version}</b>
        <span>
          {release.prerelease && "Pre-release, "}
          {release.publishedAt && <time dateTime={release.publishedAt}>{formatDate(release.publishedAt)}</time>}
        </span>
      </summary>
      {/* bodyHtml comes from renderSafeMarkdown, which escapes raw HTML and unsafe links */}
      {bodyHtml && <div className="markdown-body st-notes" dangerouslySetInnerHTML={{ __html: bodyHtml }} />}
      <a className="st-link" href={release.url} target="_blank" rel="noopener noreferrer">
        View on GitHub →
      </a>
    </details>
  );
}
