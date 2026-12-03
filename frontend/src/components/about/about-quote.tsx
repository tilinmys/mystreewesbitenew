import Link from "next/link";

import styles from "./about-quote.module.css";

/*
 * AboutQuote: the founder's line on /about (3 Dec 2026, replaces the
 * AboutFounder portrait-and-letter band as Section 02, at the user's
 * request: "remove the image, add a nice quote section").
 *
 * Verbatim from Dr. Smitha A.P's founder letter (the AboutFounder text,
 * itself drafted from her recorded words in lib/doctors.ts and awaiting her
 * approval): the quote is one sentence of it, and the line beneath it is
 * another, unchanged. Quotes are never paraphrased.
 *
 * Composition: white page, a blush sub-panel, an oversized cherry opening
 * mark as the only ornament, the quote in Fraunces with its key phrase in
 * true italic, and a hairline-led attribution.
 */
export function AboutQuote() {
  return (
    <section className={styles.section} aria-labelledby="quote-heading">
      <h2 id="quote-heading" className={styles.srOnly}>
        A note from our founder
      </h2>

      <figure className={styles.panel}>
        <span className={styles.mark} aria-hidden="true">
          &ldquo;
        </span>

        <blockquote className={styles.quote}>
          <p>
            Medicine works better when a woman <em>feels heard.</em>
          </p>
        </blockquote>

        <p className={styles.support}>
          I started MyStree with Dr. Surbhi Sinha to make that time.
        </p>

        <figcaption className={styles.attribution}>
          <span className={styles.rule} aria-hidden="true" />
          <span className={styles.who}>
            <Link href="/doctors/dr-smitha-ap" className={styles.name}>
              Dr. Smitha A.P
            </Link>
            <span className={styles.role}>Founder and High-Risk Obstetrician, MyStree</span>
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
