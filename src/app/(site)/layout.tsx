import { SmoothScroll } from "@/components/home/SmoothScroll";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/home/Footer";
import { CtaTracker } from "@/components/workers/CtaTracker";
import "lenis/dist/lenis.css";
import "@/styles/home-base.css";
import "@/styles/workers.css";
import "@/styles/site.css";

/** Product, white paper, Workforce, about and security: the homepage look, built on the worker-page styles. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lp wk st">
      <SmoothScroll />
      <CtaTracker />
      <a className="lp-skip" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
