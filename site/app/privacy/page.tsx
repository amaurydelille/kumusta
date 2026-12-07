import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How the Kumusta app collects and uses your data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <DocPage eyebrow="Legal" title="Privacy Policy" updated="Effective October 25, 2026">
      <div className="card">
        <p>This policy explains what the Kumusta iOS app (“Kumusta”, “we”) collects, why, and the choices you have. Kumusta is published by Amaury Delille. Contact: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
        <h2>What we collect</h2>
        <ul>
        <li><strong>Account:</strong> your email address and password (stored hashed by our authentication provider), and the first name you give us.</li>
        <li><strong>Learning profile and progress:</strong> your goal, level and daily time, completed lessons, saved words, reviews, streaks and XP.</li>
        <li><strong>Leaderboard:</strong> your first name, avatar and XP are shown to other learners on the leaderboard.</li>
        <li><strong>Voice:</strong> when you start a speaking exercise or a live conversation, your microphone audio is sent to our speech-recognition provider to turn it into text. We do not store your recordings. For live conversations we store the text transcript of the conversation.</li>
        <li><strong>Subscription status:</strong> Apple processes payments. We receive whether your subscription is active and when it renews or ends, through our subscription provider. We never see your card details.</li>
        <li><strong>App usage:</strong> basic events about how the app is used (for example, a lesson finished), linked to your account, to fix problems and improve lessons.</li>
        </ul>
        <h2>How we use it</h2>
        <p>Only to run Kumusta: to keep your account and progress, grade your speaking, power conversations with Tuko, show the leaderboard, check your subscription, send the reminders you turn on, and improve the app. We do not sell your data, show ads, or track you across other companies’ apps and websites.</p>
        <h2>Service providers</h2>
        <p>We share data only with providers that process it for us:</p>
        <ul>
        <li><strong>Supabase</strong>: hosting, database and sign-in.</li>
        <li><strong>Soniox</strong>, and Apple speech recognition as a fallback: turning your speech into text.</li>
        <li><strong>Anthropic</strong>: generating Tuko’s replies from your conversation text.</li>
        <li><strong>ElevenLabs</strong>: turning lesson text and Tuko’s replies into speech.</li>
        <li><strong>RevenueCat</strong> and <strong>Apple</strong>: subscriptions and payments.</li>
        </ul>
        <h2>How long we keep it</h2>
        <p>We keep your account data until you delete your account. Recordings are not kept. Reminders are scheduled on your device.</p>
        <h2>Your choices and rights</h2>
        <p>You can edit your profile in the app, export your data, and delete your account at any time from <strong>Profile → Delete account</strong>, which permanently deletes your account and learning data. You can turn off microphone access and reminders in your iPhone settings. You can also email us to access, correct or delete your data.</p>
        <h2>Children</h2>
        <p>Kumusta is not directed to children under 13, and we do not knowingly collect their data.</p>
        <h2>Changes</h2>
        <p>If we change this policy, we will update this page and its date.</p>
      </div>
    </DocPage>
  );
}
