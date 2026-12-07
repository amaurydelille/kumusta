import Image from "next/image";
import Link from "next/link";
import { AppStoreButton } from "@/components/AppStoreButton";
import { MoodPicker } from "@/components/MoodPicker";
import { PhraseCards } from "@/components/PhraseCards";
import { Phone } from "@/components/Phone";
import { RevealOnScroll } from "@/components/Reveal";
import { Tuko } from "@/components/Tuko";
import { WordDecoder } from "@/components/WordDecoder";
import { faqs, levels } from "@/lib/content";
import { APP_STORE_URL, SITE_URL } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MobileApplication",
  name: "Kumusta",
  operatingSystem: "iOS",
  applicationCategory: "EducationalApplication",
  description: "Learn everyday spoken Tagalog with short lessons and live conversations with Tuko.",
  url: `${SITE_URL}/`,
  installUrl: APP_STORE_URL,
};

const sunBlob = { background: "radial-gradient(circle at 35% 35%, #f8c95a, #e39a1c)" };
const leafBlob = { background: "radial-gradient(circle at 35% 35%, #9bd65f, #4f9a2a)" };

function Sparkle({ style }: { style: React.CSSProperties }) {
  return (
    <svg className="sparkle" style={style} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z" />
    </svg>
  );
}

type Point = { icon: string; title: string; text: string };

function Points({ items }: { items: Point[] }) {
  return (
    <ul className="points">
      {items.map((p) => (
        <li key={p.title}>
          <span className="ico" aria-hidden="true">{p.icon}</span>
          <div>
            <b>{p.title}</b>
            <span>{p.text}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RevealOnScroll />

      {/* Hero */}
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>
              Learn Tagalog <br />
              <span className="sun">the fun way</span>
            </h1>
            <p className="lede">
              The Tagalog people actually speak in Manila, not the textbook kind. Five minutes a day of listening,
              speaking and real conversations with Tuko, your Tagalog buddy.
            </p>
            <div className="hero-cta">
              <AppStoreButton />
            </div>
          </div>

          <div className="hero-stage">
            <div className="blob blob-teal" aria-hidden="true" />
            <div className="blob blob-sun" aria-hidden="true" />
            <Sparkle style={{ left: "8%", top: "18%" }} />
            <Sparkle style={{ right: "4%", top: "46%" }} />
            <Sparkle style={{ left: "14%", bottom: "12%" }} />
            <Phone
              priority
              src="/assets/screens/home.webp"
              alt="Kumusta's Today screen: Unit 1, The people you love, starting with the lesson Sunday lunch at Lola's."
            />
            <Tuko pose="welcomewave" className="tuko-wave" priority />
            <div className="bubble" aria-hidden="true">
              <strong>Kumusta ka?</strong>
              <span>How are you? I&apos;m Tuko!</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="tuko">
        <div className="wrap">
          <article className="feature reveal">
            <div className="feature-media">
              <div className="blob blob-teal" aria-hidden="true" />
              <Phone
                src="/assets/screens/conversation.webp"
                alt="A live voice conversation with Tuko. Tuko says: Uy, bes! Ang tagal nating hindi nagkita! Kumusta ka na? The learner answers: Mabuti po. Salamat."
              />
              <Tuko pose="listening" className="tuko-peek" />
            </div>
            <div>
              <span className="eyebrow">Real conversations</span>
              <h2 className="section-title">
                Talk out loud. <br />
                <em>Tuko talks back.</em>
              </h2>
              <p className="lede">
                Tuko is a gecko with a lot to say. Call him any time for a real voice conversation in Tagalog. He
                listens, answers, and nudges you toward what a Manila local would actually say.
              </p>
              <Points
                items={[
                  { icon: "🎙️", title: "Speak, don't tap", text: "Answer with your voice, in real time, like a phone call." },
                  { icon: "💬", title: "Friendly corrections", text: "Too formal with a friend? Tuko tells you, and shows the casual way." },
                  { icon: "📝", title: "Text when you need it", text: "Show or hide the transcript to test your ear." },
                ]}
              />
            </div>
          </article>

          <article className="feature flip reveal">
            <div className="feature-media">
              <div className="blob blob-teal" aria-hidden="true" style={sunBlob} />
              <Phone
                src="/assets/screens/moods.webp"
                alt="Tuko's mood picker: Friendly, Familiar, Grumpy and Strict, with a Start talking button."
              />
              <Tuko pose="curious" className="tuko-peek" />
            </div>
            <div>
              <span className="eyebrow">Pick his mood</span>
              <h2 className="section-title">
                One buddy, <br />
                <em>four personalities.</em>
              </h2>
              <p className="lede">
                Practise with a patient friend, your teasing barkada, a grumpy palengke vendor or a strict teacher.
                Each mood changes how Tuko talks, so you&apos;re ready for the real thing.
              </p>
              <MoodPicker />
            </div>
          </article>

          <article className="feature reveal">
            <div className="feature-media">
              <div className="blob blob-teal" aria-hidden="true" />
              <Phone
                src="/assets/screens/lesson.webp"
                alt="A Decode the sentence exercise: Ang bango po dito, Lola! Ano pong niluto ninyo? It smells so good, Lola! What did you cook? With Natural, Slower and Faster audio speeds."
              />
              <Tuko pose="generation" className="tuko-peek" />
            </div>
            <div>
              <span className="eyebrow">Understand every word</span>
              <h2 className="section-title">
                Hear it first. <br />
                <em>Then decode it.</em>
              </h2>
              <p className="lede">
                Every lesson starts with a real scene, like Sunday lunch at Lola&apos;s. Listen at natural speed, slow
                it down, then tap any word to see how the sentence works. Try it:
              </p>
              <WordDecoder />
            </div>
          </article>

          <article className="feature flip reveal">
            <div className="feature-media">
              <div className="blob blob-teal" aria-hidden="true" style={leafBlob} />
              <Phone
                src="/assets/screens/flashcard.webp"
                alt="Phrase Quest: hear the phrase and choose its meaning from four choices, earning XP."
              />
              <Tuko pose="correct" className="tuko-peek" />
            </div>
            <div>
              <span className="eyebrow">Words that stick</span>
              <h2 className="section-title">
                Review right <br />
                <em>before you forget.</em>
              </h2>
              <p className="lede">
                Every phrase you learn goes into your word bank. Quick listening quests bring it back at the right
                moment, so it moves from your phone into your memory.
              </p>
              <Points
                items={[
                  { icon: "🧠", title: "Smart review", text: "Phrases come back just as you're about to forget them." },
                  { icon: "🎧", title: "Train your ear", text: "Hear it, pick the meaning, earn XP." },
                  { icon: "🔥", title: "Streaks & leaderboard", text: "Small daily wins that keep you coming back." },
                ]}
              />
            </div>
          </article>
        </div>
      </section>

      {/* How it works */}
      <section className="steps-section" id="how-it-works">
        <div className="wrap center">
          <span className="eyebrow">How it works</span>
          <h2 className="section-title">
            From <em>“kumusta”</em> to real talk.
          </h2>
          <p className="lede">Kumusta builds a plan around why you&apos;re learning and how much time you have.</p>
          <ol className="steps" style={{ textAlign: "left" }}>
            {[
              { title: "Tell us your why", text: "Family, a partner, travel, work, or a life in the Philippines. Your lessons follow your goal.", tags: ["Family", "Partner", "Travel", "Work", "Culture"] },
              { title: "Pick your pace", text: "Starting from zero, or grew up hearing it at home? Choose your level and a daily plan that fits.", tags: ["5 min", "7 min", "10 min", "15 min"] },
              { title: "Listen, speak, talk", text: "Hear real scenes, repeat them out loud with pronunciation feedback, then use them with Tuko.", tags: ["Listening", "Speaking", "Live calls"] },
            ].map((s) => (
              <li key={s.title} className="step reveal">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <div className="tags">
                  {s.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Course */}
      <section className="course-section" id="course">
        <Tuko pose="welcomewave" className="course-tuko" />
        <div className="wrap">
          <span className="eyebrow">The course</span>
          <h2 className="section-title">
            75 lessons of <br />
            <em>everyday Manila life.</em>
          </h2>
          <p className="lede">
            Each lesson is a real situation, written in the Tagalog people actually use, with “po” where respect calls
            for it and Taglish where a local would switch.
          </p>
          <div className="levels">
            {levels.map((level) => (
              <article key={level.name} className="level reveal">
                <header>
                  <h3>{level.name}</h3>
                  <span className="badge">25 lessons</span>
                </header>
                <p>{level.blurb}</p>
                <ol>
                  {level.units.map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Phrase cards */}
      <section id="phrases">
        <div className="wrap center">
          <span className="eyebrow">Try a few</span>
          <h2 className="section-title">
            Phrases you&apos;ll <em>actually use.</em>
          </h2>
          <p className="lede">Tap a card to flip it.</p>
          <PhraseCards />
        </div>
      </section>

      {/* Highlights */}
      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="center">
            <span className="eyebrow">Why Kumusta</span>
            <h2 className="section-title">
              Built for <em>real life</em>, not exams.
            </h2>
          </div>
          <div className="bento">
            {[
              { icon: "🗣️", title: "Spoken, not academic", text: "pwede, wag, tsaka, yung: spelled the way people actually type and say it." },
              { icon: "🙏", title: "Po and opo, done right", text: "Learn when respect matters: elders, strangers, the tita at the counter." },
              { icon: "🐢", title: "Natural, slower, faster", text: "Natural voices at real speed, with a slow mode until your ear catches up." },
              { icon: "🎯", title: "Pronunciation feedback", text: "Say each line out loud and see which words landed." },
            ].map((t) => (
              <div key={t.title} className="tile reveal">
                <span className="ico" aria-hidden="true">{t.icon}</span>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </div>
            ))}
            <div className="tile wide reveal">
              <div>
                <h3>Made for the people you love</h3>
                <p>
                  Talk with your partner&apos;s family, understand Lola&apos;s stories, or finally join in at the next
                  handaan. That&apos;s what Kumusta is for.
                </p>
              </div>
              <Tuko pose="correct" />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-section" id="faq" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="side">
            <span className="eyebrow">Good questions</span>
            <h2 className="section-title">
              Before you <em>start.</em>
            </h2>
            <p className="lede">
              Something else? <Link href="/support">Talk to us</Link>.
            </p>
            <Tuko pose="curious" />
          </div>
          <div className="faq">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="cta-section">
        <div className="wrap">
          <div className="cta reveal">
            <div>
              <span className="eyebrow">Start with five minutes</span>
              <h2>
                Your first “Kumusta ka?” <br />
                is one tap away.
              </h2>
              <p>Download Kumusta, meet Tuko, and have your first real Tagalog conversation today.</p>
              <div className="hero-cta">
                <AppStoreButton />
              </div>
            </div>
            <div className="cta-side">
              <div className="qr">
                <Image src="/assets/app-store-qr.svg" width={132} height={132} alt="QR code linking to Kumusta on the App Store" unoptimized />
                <small>On a computer? Scan with your iPhone.</small>
              </div>
              <Tuko pose="welcomewave" className="tuko" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
