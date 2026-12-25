import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Legal",
  description:
    "Monoes terms of service, privacy policy, and open-source license attribution. Monomind is Apache-2.0 licensed.",
  alternates: { canonical: "/legal" },
};

export default function LegalPage() {
  return (
    <div className="bg-ivory">
    <main className="px-6 md:px-12 lg:px-24 py-24 md:py-32 max-w-3xl mx-auto">
      <span className="text-xs font-semibold text-gold-dark mb-6 block">
        Legal
      </span>
      <h1 className="text-4xl md:text-5xl font-semibold text-espresso tracking-tight mb-12">
        Terms &amp; licenses
      </h1>

      <div className="space-y-12 text-gold-bronze leading-relaxed ">
        <section>
          <h2 className="text-2xl font-semibold text-espresso mb-4">Software licenses</h2>
          <p className="mb-4">
            The Monomind orchestration engine and its packages are licensed under{" "}
            <strong className="text-espresso">Apache-2.0</strong>. The full license text is in the{" "}
            <a
              href="https://github.com/monoes/monomind/blob/main/LICENSE"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold-dark underline underline-offset-2 hover:text-espresso"
            >
              repository
            </a>
            . You are free to use, modify, and distribute the software, including commercially,
            under the terms of that license.
          </p>
          <p>
            MonoClip and MonoTask carry their own licenses in their respective repositories. Check
            each project&apos;s <code className="font-mono text-sm text-gold-dark">LICENSE</code>{" "}
            file for the authoritative text.
          </p>
          <p className="mt-4">
            Mono Agent is not open source. It is free of charge for now under the{" "}
            <a
              href="https://github.com/monoes/mono-agent/blob/main/LICENSE"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold-dark underline underline-offset-2 hover:text-espresso"
            >
              Monoes Proprietary Software License
            </a>{" "}
            (personal or internal business use; no redistribution, and no hosting it as a service for
            others), and it requires a monoes.me sign-in.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-espresso mb-4">
            Workforce engagement terms
          </h2>
          <p className="mb-4">
            Monoes Workforce engagements (Discovery audits and rollouts) are governed by a
            signed statement of work specific to each engagement. The terms below are a summary and
            the signed SOW controls in case of any conflict.
          </p>
          <ul className="space-y-3 list-disc pl-5">
            <li>
              <strong className="text-espresso">Discovery audits</strong> have defined deliverables and a fixed
              price, agreed in writing before work starts. Payment is due after delivery of the research and automations, not on booking.
            </li>
            <li>
              <strong className="text-espresso">Rollout pricing</strong> is quoted as a
              fixed, itemized amount in your Discovery report. No open-ended billing.
            </li>
            <li>
              <strong className="text-espresso">IP ownership</strong>: you own any process
              definitions, policy configurations, and worker configurations created for your
              engagement. The underlying Monomind engine remains Apache-2.0.
            </li>
            <li>
              <strong className="text-espresso">Termination</strong>: either party may terminate
              with written notice. You retain all configurations and data; we delete or return
              yours within 30 days of termination.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-espresso mb-4">Privacy &amp; community terms</h2>
          <p>
            Monomind and Mono Agent run on your own machine and have no usage analytics. They do use the
            network for some things. Monomind checks for updates, downloads components such as its search
            model, and sends a crash report only if you agree; its offline mode turns its own requests off.
            Mono Agent contacts monoes.me to sign you in, keep that sign-in fresh and check for updates. The
            AI tools and services you connect receive what you send them, under their own terms. The
            monoes.me community platform (accounts, posts, org uploads) collects account and content data.
            See the{" "}
            <Link href="/privacy" className="text-gold-dark underline underline-offset-2 hover:text-espresso">
              Privacy Policy
            </Link>{" "}
            for exactly what and why, and the{" "}
            <Link href="/terms" className="text-gold-dark underline underline-offset-2 hover:text-espresso">
              Terms of Service
            </Link>{" "}
            for the rules of using it.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-espresso mb-4">Contact</h2>
          <p>
            For legal or contracting questions:{" "}
            <a
              href="mailto:hello@monoes.me"
              className="text-gold-dark underline underline-offset-2 hover:text-espresso"
            >
              hello@monoes.me
            </a>
            .
          </p>
        </section>
      </div>
    </main>
    </div>
  );
}
