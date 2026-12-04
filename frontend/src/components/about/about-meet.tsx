import Image from "next/image";
import Link from "next/link";

import styles from "./about-meet.module.css";

/*
 * AboutMeet: the opening of /about. The home page h1 carries "Because every
 * woman deserves to be seen.", so this page keeps its own h1: no two pages
 * share one.
 *
 * 4 Dec 2026 (client: "move the image to the background, content to the
 * centre"): the reception photograph of the MyStree clinic in Indiranagar now
 * fills the whole band, under a layered burgundy scrim, and the copy sits
 * centred on top. The scrim is light at the edges so the clinic still reads,
 * and densest behind the text so white copy keeps AA contrast on the
 * brightest parts of the photo. Values in color.md.
 *
 * The lead opens with the plain entity sentence ("a women's health clinic on
 * 13th Main Road, Indiranagar, Bengaluru") so search and AI answers can quote
 * it whole.
 */
export function AboutMeet() {
  return (
    <section className={styles.section} aria-labelledby="about-heading">
      <div className={styles.media}>
        <Image
          src="/images/about/mystree-clinic-reception-indiranagar.webp"
          alt="The MyStree reception in Indiranagar, with the clinic's logo on a pale arch behind a curved front desk"
          fill
          loading="eager"
          fetchPriority="high"
          quality={85}
          sizes="100vw"
          className={styles.photo}
        />
        <span className={styles.scrim} aria-hidden="true" />
      </div>

      <div className={styles.copy}>
        <p className={styles.eyebrow}>About MyStree</p>
        <h1 id="about-heading" className={styles.title}>
          Meet <em className={styles.titleAccent}>MyStree</em>
        </h1>
        <p className={styles.lead}>
          MyStree is a women&apos;s health clinic on 13th Main Road, Indiranagar, Bengaluru, founded by Dr. Smitha A.P
          and Dr. Surbhi Sinha. We care for women at every stage of life, from the first period to menopause.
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
    </section>
  );
}
