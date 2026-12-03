import Image from "next/image";
import Link from "next/link";

import styles from "./about-founders.module.css";

/*
 * AboutFounders: "We are passionate about women's health" on /about
 * (3 Dec 2026, replaces AboutTeam, "Meet the MyStree team").
 *
 * Composition from the user's reference: a warm panel running from the left
 * edge to ~80% of the page, white beyond it; the copy on the left (bold
 * uppercase eyebrow, two-line serif headline, a paragraph whose first
 * sentence is bold ink and the rest regular, one solid rectangular button);
 * a landscape photograph on the right that overlaps the panel's end and
 * bleeds to the screen edge, inset from the panel's top and bottom.
 *
 * Facts: founders as the user stated them (3 Dec 2026): Dr. Smitha A.P,
 * with co-founders Dr. Surbhi Sinha, Ms. Priyanka Savina and Adarsh Vinayak.
 * No outcome claims.
 */
export function AboutFounders() {
  return (
    <section className={styles.section} aria-labelledby="founders-heading">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>We are clinicians. We are listeners.</p>
          <h2 id="founders-heading" className={styles.title}>
            We are passionate about women&apos;s health.
          </h2>
          <p className={styles.body}>
            <strong>
              MyStree was founded by Dr. Smitha A.P with co-founders Dr. Surbhi Sinha, Ms. Priyanka Savina and
              Adarsh Vinayak, with one aim: unhurried, specialist care for every woman, from a first period to
              menopause.
            </strong>{" "}
            We set out to build the clinic we would want for ourselves and our families: one where you are heard,
            your reports are explained in plain words, and you always know whom to ask.
          </p>
          <Link href="/doctors" className={styles.button}>
            Meet our doctors
          </Link>
        </div>

        <figure className={styles.media}>
          <Image
            src="/images/about/mystree-founders-doorway.webp"
            alt="MyStree founders Dr. Smitha A.P and Dr. Surbhi Sinha with co-founder Ms. Priyanka Savina at the clinic in Indiranagar"
            fill
            quality={90}
            sizes="(max-width: 899px) 100vw, 45vw"
            className={styles.photo}
          />
        </figure>
      </div>
    </section>
  );
}
