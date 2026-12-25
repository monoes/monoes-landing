import Link from "next/link";
import Image from "next/image";
import { FOOTER_GROUPS } from "@/lib/footer-links";
import { FooterSocialLinks } from "@/components/layout/FooterSocialLinks";

export function Footer() {
  return (
    <footer className="border-t border-gold/15 bg-espresso-deep px-8 py-16 text-ivory">
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-10 grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-12">
          {FOOTER_GROUPS.map((section) => (
            <div key={section.title}>
              <h3 className="mb-3 text-sm font-semibold text-gold">
                {section.title}
              </h3>
              <ul className="space-y-0.5">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-9 items-center text-ivory/75 transition-colors hover:text-gold"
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
            <span className="text-xs text-gold/80">
              &copy; {new Date().getFullYear()} Monoes. All rights reserved.
            </span>
          </div>
          <FooterSocialLinks />
          <p className="text-xs text-gold/80">
            Built on the open-source Monomind engine · Apache-2.0
          </p>
        </div>
      </div>
    </footer>
  );
}
