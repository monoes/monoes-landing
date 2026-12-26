import { getProject } from "@/lib/projects";
import { HireUs } from "@/components/site/HireUs";
import { ProductPage } from "@/components/site/ProductPage";
import { monoAgent } from "@/content/products";
import { MorningBriefing } from "@/components/demos/MorningBriefing";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getMonoAgentVersion } from "@/lib/versions";

const DESCRIPTION =
  "Workflow automation with no AI credits: AI steps run on the agent CLI you already pay for (Claude Code, Codex and more). One Go binary, no Docker, 400+ node types, human-in-the-loop approvals, an encrypted secrets vault, a visual editor and an MCP server for AI agents. Free of charge; monoes.me sign-in required.";

export const metadata: Metadata = {
  title: "Mono Agent: Local-first n8n alternative in a single Go binary",
  description: DESCRIPTION,
  alternates: { canonical: "/projects/mono-agent" },
  openGraph: { title: "Mono Agent: work that runs itself, until it needs you", description: DESCRIPTION, images: [{ url: "/images/site/mono-agent-og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/images/site/mono-agent-og.jpg"] },
};

export default async function MonoAgentPage() {
  const project = getProject("mono-agent");
  if (!project) notFound();
  const version = await getMonoAgentVersion();

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Mono Agent",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Linux, macOS, Windows",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description: DESCRIPTION,
    url: "https://monoes.me/projects/mono-agent",
    downloadUrl: "https://github.com/monoes/mono-agent/releases/latest",
    ...(version && { softwareVersion: version }),
    applicationSubCategory: "Workflow Automation",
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
        content={monoAgent}
        version={version}
        repoLabel="Latest release"
        repoHref="https://github.com/monoes/mono-agent/releases/latest"
        demo={<MorningBriefing />}
        links={[
          { label: "Compare it with n8n", href: "/compare/mono-agent-vs-n8n" },
          { label: "How Mono Agent is built", href: "/projects/mono-agent/architecture" },
        ]}
        partner={{
          image: "monomind",
          alt: "A robot crew building a model of connected wooden balls",
          title: (
            <>
              Building software too? <b>Meet Monomind.</b>
            </>
          ),
          body: "It gives your coding assistant a memory, a map of your code and a team. Mono Agent already uses it to run its AI steps.",
          href: "/projects/monomind",
          link: "See Monomind",
        }}
      >
        <HireUs
          cta="mono-agent"
          title={
            <>
              Rather not build it yourself? <b>Have us build it.</b>
            </>
          }
          body="Monoes Workforce maps how the work runs today and builds the automations for you. Every engagement starts with a Discovery."
        />
      </ProductPage>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
    </>
  );
}
