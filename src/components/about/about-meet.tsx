import Image from "next/image";
import Link from "next/link";

import styles from "./about-meet.module.css";

/*
 * AboutMeet: the opening of /about (3 Dec 2026, replaces AboutIntro).
 *
 * A split band in the composition of the user's reference: copy on a deep
 * burgundy panel on the left, a full-bleed photograph of the MyStree
 * reception in Indiranagar on the right. MyStree's own palette, fonts and
 * words; the reference supplied layout only.
 *
 * The lead opens with the plain entity sentence ("a women's health clinic on
 * 13th Main Road, Indiranagar, Bengaluru") so search and AI answers can quote
 * it whole, which the old AboutIntro headline carried.
 */
export function AboutMeet() {
  return (
    <section className={styles.section} aria-labelledby="about-heading">
      <div className={styles.panel}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>About MyStree</p>
          <h1 id="about-heading" className={styles.title}>
            Meet <em className={styles.titleAccent}>MyStree</em>
          </h1>
          <p className={styles.lead}>
            A women&apos;s health clinic on 13th Main Road, Indiranagar, Bengaluru. We care for women from their
            first period to menopause, and we give every consultation the time it needs.
          </p>
          <div className={styles.actions}>
            <Link href="/#services" className={styles.primary}>
              Explore our care
            </Link>
            <Link href="/doctors" className={styles.secondary}>
              Meet our doctors
            </Link>
          </div>
        </div>
      </div>

      <figure className={styles.media}>
        <Image
          src="/images/about/mystree-clinic-reception-indiranagar.webp"
          alt="The MyStree reception in Indiranagar, with the clinic's logo on a pale arch behind a curved front desk"
          fill
          loading="eager"
          fetchPriority="high"
          quality={90}
          sizes="(max-width: 899px) 100vw, 50vw"
          className={styles.photo}
        />
      </figure>
    </section>
  );
}
