"use client";

import { useState } from "react";
import { decodedSentence } from "@/lib/content";

export function WordDecoder() {
  const [active, setActive] = useState<number | null>(null);
  const current = active === null ? null : decodedSentence.words[active];
  return (
    <div className="speed-card">
      <p className="say">
        {decodedSentence.words.map((w, i) => (
          <span key={w.text}>
            <button type="button" aria-expanded={i === active} onClick={() => setActive(i)}>
              {w.text}
            </button>{" "}
          </span>
        ))}
      </p>
      <p className="gloss">{decodedSentence.english}</p>
      <p className="word-note" aria-live="polite">
        {current ? (
          <>
            <b>{current.word}</b>: {current.note}
          </>
        ) : (
          "Tap a word to see how it works."
        )}
      </p>
    </div>
  );
}
