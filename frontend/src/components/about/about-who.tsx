import Link from "next/link";

import styles from "./about-who.module.css";

/*
 * AboutWho: the MyStree story on /about (rewritten 4 Dec 2026).
 *
 * Words: "About MyStree" as written by Dr. Smitha A.P (summarised by the
 * user, 4 Dec 2026), with the founders' full names linked to their profiles
 * and the em dash replaced by a colon (site rule). Nothing else changed.
 *
 * The founders' photograph is ON HOLD (the user will ask the three people
 * first), so the band is typographic: a heading column on the left and the
 * story on the right, inside the page's thin oxblood L bracket. The last
 * paragraph is set as a serif statement, the line the section builds to.
 */
export function AboutWho() {
  return (
    <section className={styles.section} aria-labelledby="who-heading">
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Our story</p>
          <h2 id="who-heading" className={styles.title}>
            Seeing the woman <em>beyond the diagnosis.</em>
          </h2>
        </header>

        <div className={styles.copy}>
          <p className={styles.lead}>
            MyStree was founded by{" "}
            <Link href="/doctors/dr-smitha-ap" className={styles.link}>
              Dr. Smitha A.P
            </Link>{" "}
            and{" "}
            <Link href="/doctors/dr-surbhi-sinha" className={styles.link}>
              Dr. Surbhi Sinha
            </Link>{" "}
            with a shared belief that women&apos;s healthcare should go beyond treating symptoms and addressing
            medical conditions. Through years of clinical practice, they recognised that behind every diagnosis is a
            woman with her own story, aspirations, concerns and experiences.
          </p>
          <p>
            At MyStree, we bring together clinical care, evidence-based medicine, preventive healthcare,
            personalised attention and innovative technology to provide comprehensive women&apos;s healthcare across
            every stage of life: from the first menstrual cycle through reproductive health, fertility, pregnancy,
            motherhood and menopause.
          </p>
          <p>
            We are dedicated to creating a safe and supportive environment where women feel comfortable expressing
            their concerns, asking questions and making informed decisions about their health without fear or
            judgement.
          </p>
          <p className={styles.statement}>
            <strong>MyStree is more than a clinic.</strong> It is a commitment to seeing the woman beyond her
            diagnosis and providing the care, understanding and compassion she deserves.
          </p>
        </div>
      </div>
    </section>
  );
}
