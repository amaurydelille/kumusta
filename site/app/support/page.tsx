import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/DocPage";
import { Tuko } from "@/components/Tuko";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with the Kumusta app: subscriptions, restoring purchases, deleting your account and more.",
  alternates: { canonical: "/support" },
};

export default function SupportPage() {
  return (
    <DocPage
      eyebrow="Support"
      title="A real person will help."
      updated="Questions, a bug, or a problem with your subscription? We usually reply within two business days."
    >
      <div className="contact-card">
        <div>
          <strong>Email us</strong>
          <p>
            <a href={`mailto:${SUPPORT_EMAIL}?subject=Kumusta%20support`} style={{ color: "var(--mint)" }}>
              {SUPPORT_EMAIL}
            </a>
          </p>
          <p>Please never send your password, card details or one-time codes.</p>
        </div>
        <Tuko pose="listening" />
      </div>

      <div className="help-grid">
        <div className="tile">
          <span className="ico" aria-hidden="true">💳</span>
          <h2>Subscriptions</h2>
          <p>
            Kumusta subscriptions are billed by Apple. To cancel, change your plan or ask for a refund, open{" "}
            <strong>Settings → your name → Subscriptions</strong> on your iPhone, or visit{" "}
            <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>.
          </p>
        </div>
        <div className="tile">
          <span className="ico" aria-hidden="true">🔄</span>
          <h2>Restore a purchase</h2>
          <p>
            On a new device, sign in to the same account and tap <strong>Restore Purchases</strong> on the plans
            screen.
          </p>
        </div>
        <div className="tile">
          <span className="ico" aria-hidden="true">🗑️</span>
          <h2>Delete your account</h2>
          <p>
            In the app, open <strong>Profile</strong> and tap <strong>Delete account</strong>. This permanently deletes
            your account and learning data. You can also email us from the address linked to your account. Deleting
            your account does not cancel an Apple subscription; cancel it in your Apple settings.
          </p>
        </div>
        <div className="tile">
          <span className="ico" aria-hidden="true">🎙️</span>
          <h2>Microphone or audio issues</h2>
          <p>
            Check that Kumusta has microphone access in <strong>Settings → Kumusta</strong>, that your iPhone
            isn&apos;t in silent mode for lesson audio, and that you have a stable connection for live conversations
            with Tuko.
          </p>
        </div>
      </div>

      <div className="card">
        <h2>Your data</h2>
        <p>
          Read how we handle your information in our <Link href="/privacy">Privacy Policy</Link>, and the rules for
          using the app in our <Link href="/terms">Terms of Use</Link>.
        </p>
      </div>
    </DocPage>
  );
}
