import { SmoothScroll } from "@/components/home/SmoothScroll";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/home/Footer";
import { CtaTracker } from "@/components/workers/CtaTracker";
import "lenis/dist/lenis.css";
import "@/styles/home-base.css";
import "@/styles/workers.css";

export default function WorkersLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lp wk">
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
