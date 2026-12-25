export interface FooterLink {
  label: string;
  href: string;
}

/** The one footer, shown in two layouts: components/home/Footer.tsx and components/layout/Footer.tsx. */
export const FOOTER_GROUPS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Products",
    links: [
      { label: "Both products", href: "/product" },
      { label: "Monomind", href: "/projects/monomind" },
      { label: "Mono Agent", href: "/projects/mono-agent" },
      { label: "Changelog", href: "/changelog" },
      { label: "Docs", href: "/docs" },
      { label: "GitHub", href: "https://github.com/monoes" },
    ],
  },
  {
    title: "Hire",
    links: [
      { label: "Workforce", href: "/workforce" },
      { label: "How it works", href: "/workforce/how-it-works" },
      { label: "Meet the workers", href: "/workforce/capabilities" },
      { label: "Request a worker", href: "/workforce/request" },
      { label: "Build First: companies", href: "/build-first/companies" },
      { label: "Build First: startups", href: "/build-first/startups" },
    ],
  },
  {
    title: "Read",
    links: [
      { label: "White paper", href: "/whitepaper" },
      { label: "Guides", href: "/guides" },
      { label: "Compare", href: "/compare" },
      { label: "Blog", href: "/blog" },
      { label: "Community", href: "/community" },
      { label: "About", href: "/about" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Security", href: "/security" },
      { label: "Privacy", href: "/privacy" },
      { label: "MonoAgent privacy", href: "/monoagent/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Licenses", href: "/legal" },
    ],
  },
];
