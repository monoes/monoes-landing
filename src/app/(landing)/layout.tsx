import { SmoothScroll } from "@/components/home/SmoothScroll";
import { PageMotion } from "@/components/home/PageMotion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/home/Footer";
import "lenis/dist/lenis.css";
import "@/styles/home-base.css";
import "@/styles/home-hero.css";
import "@/styles/home-sections.css";

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lp">
      {/* the pinned scenes need scripts. A media query says so too, but iOS 16 and older Android browsers do not know it */}
      <noscript>
        <i className="nojs" hidden />
      </noscript>
      <SmoothScroll />
      <PageMotion />
      <a className="lp-skip" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
