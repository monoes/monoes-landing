import Link from "next/link";
import Image from "next/image";
import { FooterSocialLinks } from "@/components/layout/FooterSocialLinks";

const footerSections = [
  {
    title: "Products",
    links: [
      { label: "Monomind", href: "/projects/monomind" },
      { label: "Mono Agent", href: "/projects/mono-agent" },
      { label: "MonoClip", href: "/projects/mono-clip" },
      { label: "MonoTask", href: "/projects/monotask" },
    ],
  },
  {
    title: "Workforce",
    links: [
      { label: "Overview", href: "/workforce" },
      { label: "How it works", href: "/workforce/how-it-works" },
      { label: "Meet the workers", href: "/workforce/capabilities" },
      { label: "Request a worker", href: "/workforce/request" },
      { label: "Build First: companies", href: "/build-first/companies" },
      { label: "Build First: startups", href: "/build-first/startups" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Compare", href: "/compare" },
      { label: "Guides", href: "/guides" },
      { label: "Whitepaper", href: "/whitepaper" },
      { label: "Blog", href: "/blog" },
      { label: "Changelog", href: "/changelog" },
      { label: "About", href: "/about" },
      { label: "Security", href: "/security" },
    ],
  },
  {
    title: "Open source",
    links: [
      { label: "GitHub", href: "https://github.com/monoes", external: true },
      { label: "Community", href: "/community" },
      { label: "Legal", href: "/legal" },
      { label: "Privacy", href: "/privacy" },
      { label: "MonoAgent privacy", href: "/monoagent/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-gold/15 bg-espresso-deep px-8 py-16 text-ivory">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-12">
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-gold">
                {section.title}
              </h3>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      target={"external" in link && link.external ? "_blank" : undefined}
                      rel={"external" in link && link.external ? "noopener noreferrer" : undefined}
                      className="text-sm text-ivory/60 transition-colors hover:text-gold"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center justify-between gap-6 border-t border-gold/15 pt-8 sm:flex-row">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo-wordmark-light.svg"
              alt="Monoes"
              width={115}
              height={18}
              className="h-[18px] w-auto opacity-90"
            />
            <span className="text-xs text-gold/60">
              &copy; {new Date().getFullYear()} Monoes. All rights reserved.
            </span>
          </div>
          <FooterSocialLinks />
          <p className="text-xs text-gold/40">
            Built on the open-source Monomind engine · Apache-2.0
          </p>
        </div>
      </div>
    </footer>
  );
}
