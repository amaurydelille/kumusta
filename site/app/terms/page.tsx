import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that apply to the Kumusta iOS app.",
  alternates: { canonical: "/terms" },
};

export default function TermsOfUsePage() {
  return (
    <DocPage eyebrow="Legal" title="Terms of Use" updated="Effective October 25, 2026">
      <div className="card">
        <p>These terms apply to the Kumusta iOS app, published by Amaury Delille. By using Kumusta you agree to them and to Apple’s <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Standard End User License Agreement</a>.</p>
        <h2>Subscriptions</h2>
        <p>Kumusta requires a subscription. Payment is charged to your Apple ID when you confirm the purchase. Subscriptions renew automatically unless you cancel at least 24 hours before the end of the current period; your account is charged for renewal within 24 hours before that. If a plan includes a free trial, any unused part of it ends when you buy a subscription. Manage or cancel your subscription in your Apple ID settings. Refunds are handled by Apple.</p>
        <h2>Your account</h2>
        <p>Keep your sign-in details private. You are responsible for activity on your account. You can delete your account at any time in the app.</p>
        <h2>Acceptable use</h2>
        <p>Use Kumusta for personal language learning. Do not misuse the service, try to access other people’s data, or use your name on the leaderboard to harass or offend.</p>
        <h2>Learning content</h2>
        <p>Kumusta uses automated speech recognition and AI-generated conversation replies. They can make mistakes; do not rely on them for professional, legal or medical translation.</p>
        <h2>No warranty</h2>
        <p>Kumusta is provided “as is”. To the extent the law allows, we are not liable for indirect or consequential losses arising from your use of the app.</p>
        <h2>Changes</h2>
        <p>We may update these terms; the date above shows the latest version. Contact: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
      </div>
    </DocPage>
  );
}
