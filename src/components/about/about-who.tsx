import Image from "next/image";
import Link from "next/link";

import styles from "./about-who.module.css";

/*
 * AboutWho: "Who we are" on /about (3 Dec 2026, replaces the AboutCare
 * concern grid as Section 03; rebuilt the same day to follow the user's
 * reference exactly).
 *
 * The reference's layout, measured at 1900px: a thin L bracket (a vertical
 * line down the left from above the photo, then a horizontal line along the
 * bottom stopping short of the text's right edge); a 3:2 photograph set in
 * from that line, on a flat colour block offset left and dropping well
 * below the photo; three plain paragraphs beside it, top-aligned, in a
 * relaxed sans at 1.75 line height. No eyebrow, visible heading, facts list
 * or caption. MyStree's colours replace the reference's yellow and navy.
 *
 * Search and answer engines: a visually hidden h2 keeps the outline; the
 * first sentence is the quotable entity sentence (who, what, where, founded
 * by whom); hours and consultation modes are stated in prose; the founder
 * names link to their profiles. Facts restate lib/clinic.ts, lib/doctors.ts
 * and the opening hours in lib/service-schema.ts. No outcome claims.
 */
export function AboutWho() {
  return (
    <section className={styles.section} aria-labelledby="who-heading">
      <h2 id="who-heading" className={styles.srOnly}>
        Who we are
      </h2>

      <div className={styles.inner}>
        <figure className={styles.media}>
          <div className={styles.photoWrap}>
            <Image
              src="/images/about/mystree-founders-reception.webp"
              alt="MyStree founders Dr. Surbhi Sinha and Dr. Smitha A.P with nutritionist Ms. Priyanka Savina at the clinic's reception in Indiranagar"
              fill
              quality={90}
              sizes="(max-width: 899px) 90vw, 36rem"
              className={styles.photo}
            />
          </div>
        </figure>

        <div className={styles.copy}>
          <p>
            MyStree is a women&apos;s health clinic on 13th Main Road, Indiranagar, Bengaluru, founded by obstetrician{" "}
            <Link href="/doctors/dr-smitha-ap" className={styles.link}>
              Dr. Smitha A.P
            </Link>{" "}
            and obstetrician and gynaecologist{" "}
            <Link href="/doctors/dr-surbhi-sinha" className={styles.link}>
              Dr. Surbhi Sinha
            </Link>
            .
          </p>
          <p>
            Under one roof, our gynaecologists, obstetricians, reproductive endocrinologist, nutritionist and pelvic
            physiotherapist work together on your care, from a first period to menopause: PCOS, fertility, pregnancy,
            high-risk pregnancy and recovery after birth.
          </p>
          <p>
            We are open Monday to Saturday, 9 am to 8 pm, in person or by video. Every appointment is given the time
            it needs, and your reports are explained in plain words.
          </p>
        </div>
      </div>
    </section>
  );
}
