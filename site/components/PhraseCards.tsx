"use client";

import { useState } from "react";
import { phraseCards } from "@/lib/content";

export function PhraseCards() {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className="phrases">
      {phraseCards.map((p, i) => (
        <button key={p.tl} className="phrase reveal" type="button" aria-pressed={flipped.has(i)} onClick={() => toggle(i)}>
          <span className="phrase-inner">
            <span className="phrase-face phrase-front">
              <small>{p.context}</small>
              <b>{p.tl}</b>
            </span>
            <span className="phrase-face phrase-back">
              <small>Means</small>
              <b>{p.meaning}</b>
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
