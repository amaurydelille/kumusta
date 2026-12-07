"use client";

import { useState } from "react";
import { moods } from "@/lib/content";

export function MoodPicker() {
  const [selected, setSelected] = useState(1);
  const mood = moods[selected];
  return (
    <>
      <div className="moods" role="group" aria-label="Try Tuko's moods">
        {moods.map((m, i) => (
          <button key={m.title} className="mood" type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>
            <span className="m-ico" aria-hidden="true">{m.icon}</span>
            <b>{m.title}</b>
            <small>{m.tagalog}</small>
          </button>
        ))}
      </div>
      <div className="mood-line" aria-live="polite">
        <b>{mood.summary}</b>
        <q>{mood.sample}</q>
      </div>
    </>
  );
}
