import { getProject } from "@/lib/projects";
import { ProductPage } from "@/components/site/ProductPage";
import { monomind } from "@/content/products";
import { OrgSimulation } from "@/components/demos/OrgSimulation";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getMonomindVersion } from "@/lib/versions";

export const metadata: Metadata = {
  title: "Monomind: Open-source memory, code graph and agent orgs for AI coding assistants",
  description:
    "Open-source (Apache-2.0) CLI and MCP server for Claude Code, Codex, OpenCode, Kimi Code and Antigravity: local SQLite memory, a tree-sitter code knowledge graph, local document search and policy-gated agent orgs.",
  alternates: { canonical: "/projects/monomind" },
  twitter: { card: "summary_large_image", images: ["/images/site/monomind-og.jpg"] },
  openGraph: {
    images: [{ url: "/images/site/monomind-og.jpg", width: 1200, height: 630 }],
    title: "Monomind: local memory, code graph and agent orgs for AI coding assistants",
    description:
      "Persistent local memory, a codebase knowledge graph and background agent orgs. Works with Claude Code, Codex, OpenCode, Kimi Code and Antigravity.",
  },
};

export default async function MonomindPage() {
  const project = getProject("monomind");
  if (!project) notFound();
  const version = await getMonomindVersion();

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Monomind",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Linux, macOS, Windows",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Open-source CLI and MCP server that adds local SQLite memory, a codebase knowledge graph, local document search and policy-gated agent orgs to AI coding assistants.",
    url: "https://monoes.me/projects/monomind",
    downloadUrl: "https://github.com/monoes/monomind",
    ...(version && { softwareVersion: version }),
    applicationSubCategory: "AI Agent Orchestration",
    license: "https://www.apache.org/licenses/LICENSE-2.0",
    author: {
      "@type": "Organization",
      name: "Monoes",
      url: "https://monoes.me",
    },
  };

  return (
    <>
      <ProductPage
        project={project}
        content={monomind}
        version={version}
        repoLabel="Read the source"
        repoHref="https://github.com/monoes/monomind"
        demo={<OrgSimulation />}
        links={[
          { label: "Use cases: a team builds, ships and blogs", href: "/projects/monomind/usecase" },
          { label: "How Monomind is built", href: "/projects/monomind/architecture" },
        ]}
        partner={{
          image: "mono-agent",
          alt: "Robots running a wooden track that carries envelopes past a gate",
          title: (
            <>
              Not everything is code. <b>Meet Mono Agent.</b>
            </>
          ),
          body: "Reports, replies, spreadsheets, follow-ups. Mono Agent runs the work that repeats, and it hands its AI steps to Monomind.",
          href: "/projects/mono-agent",
          link: "See Mono Agent",
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
    </>
  );
}
