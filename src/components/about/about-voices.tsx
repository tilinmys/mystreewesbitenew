"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import styles from "./about-voices.module.css";

/*
 * AboutVoices: the founders' quote carousel on /about (3 Dec 2026, replaces
 * AboutQuote as Section 02).
 *
 * Composition from the user's reference: plain white ground, one large soft
 * opening mark centred above, the quote in a large light serif, centred, a
 * small uppercase letter-spaced attribution, and two thin chevrons at the far
 * edges. No card, no dots. Auto-advances; pauses on hover, on focus and when
 * the tab is hidden; does not auto-advance for reduced-motion visitors.
 *
 * QUOTES: Dr. Smitha A.P's is verbatim from her founder letter (AboutFounder).
 * The other three are DRAFTS written at the user's request to suit each
 * person's role ("make nice quotes for them according to their
 * designation"). Each person must approve or rewrite their own line before
 * launch. Never present a draft as a verified quote elsewhere.
 */

type Voice = { quote: string; name: string; role: string; draft: boolean };

const VOICES: readonly Voice[] = [
  {
    quote:
      "Medicine works better when a woman feels heard. The real worry usually comes out late in a conversation, after the first one has been said.",
    name: "Dr. Smitha A.P",
    role: "Founder",
    draft: false,
  },
  {
    quote:
      "Every woman deserves a doctor who explains, not just examines. When you understand what is happening in your body, every decision that follows is truly yours.",
    name: "Dr. Surbhi Sinha",
    role: "Co-founder",
    draft: true,
  },
  {
    quote:
      "Food should feel like care, not a rulebook. We build plans around the meals you already love, so the changes stay with you long after the first month.",
    name: "Ms. Priyanka Savina",
    role: "Co-founder",
    draft: true,
  },
  {
    quote:
      "The best technology in a clinic is the kind you barely notice. If booking takes a minute and your reports are there the moment you need them, we have done our job.",
    name: "Adarsh Vinayak",
    role: "Co-founder and CTO",
    draft: true,
  },
];

const INTERVAL_MS = 7000;

export function AboutVoices() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [userMoved, setUserMoved] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(query.matches);
    const onChange = () => setReduce(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Auto-advance, paused while hovered or focused, when the tab is hidden,
  // and never for reduced-motion visitors.
  useEffect(() => {
    if (paused || reduce) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % VOICES.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, reduce]);

  const go = useCallback((step: number) => {
    setUserMoved(true);
    setIndex((i) => (i + step + VOICES.length) % VOICES.length);
  }, []);

  return (
    <section
      className={styles.section}
      aria-roledescription="carousel"
      aria-labelledby="voices-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(-1);
        if (event.key === "ArrowRight") go(1);
      }}
    >
      <h2 id="voices-heading" className={styles.srOnly}>
        In our founders&apos; words
      </h2>

      <div className={styles.inner}>
        <button type="button" className={`${styles.arrow} ${styles.prev}`} onClick={() => go(-1)} aria-label="Previous quote">
          <svg viewBox="0 0 24 48" aria-hidden="true">
            <path d="M20 4 4 24l16 20" />
          </svg>
        </button>

        <div className={styles.stage}>
          {/* Drawn, not typed: the font's quote glyph is too narrow to carry
              the reference's broad, soft "66" mark. */}
          <svg className={styles.mark} viewBox="0 0 58 42" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="voices-mark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F4DCE2" />
                <stop offset="100%" stopColor="#E2B1BE" />
              </linearGradient>
            </defs>
            <path
              fill="url(#voices-mark)"
              d="M13.5 41C6.6 41 2 36.2 2 29.6 2 18.9 9.3 8.7 20.6 2l2.6 3.4c-6.8 4.6-10.6 9.7-11.4 14.6.9-.3 1.9-.4 3-.4 6.6 0 11.1 4.6 11.1 10.6S21.1 41 13.5 41Zm30 0C36.6 41 32 36.2 32 29.6 32 18.9 39.3 8.7 50.6 2l2.6 3.4c-6.8 4.6-10.6 9.7-11.4 14.6.9-.3 1.9-.4 3-.4 6.6 0 11.1 4.6 11.1 10.6S51.1 41 43.5 41Z"
            />
          </svg>

          {/* Every slide shares one grid cell, so the stage holds the
              tallest quote's height and nothing jumps as slides change. */}
          <div
            ref={regionRef}
            className={styles.slides}
            aria-live={userMoved ? "polite" : "off"}
          >
            {VOICES.map((voice, i) => (
              <figure
                key={voice.name}
                className={`${styles.slide} ${i === index ? styles.active : ""}`}
                aria-hidden={i !== index}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${VOICES.length}`}
              >
                <blockquote className={styles.quote}>
                  <p>{voice.quote}</p>
                </blockquote>
                <figcaption className={styles.attribution}>
                  {voice.name}, {voice.role}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => go(1)} aria-label="Next quote">
          <svg viewBox="0 0 24 48" aria-hidden="true">
            <path d="m4 4 16 20L4 44" />
          </svg>
        </button>
      </div>
    </section>
  );
}
