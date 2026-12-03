import { Compass, Telescope, type LucideIcon } from "lucide-react";

import styles from "./about-purpose.module.css";

/*
 * AboutPurpose: mission and vision on /about (rewritten 4 Dec 2026).
 *
 * Words: "Our Mission" and "Our Vision" as written by Dr. Smitha A.P
 * (summarised by the user, 4 Dec 2026), unchanged apart from the em dash,
 * which becomes a comma (site rule). The values card is retired: the new
 * statements carry what it listed.
 *
 * Composition: two white cards on the dark burgundy band (the page's one
 * white-on-burgundy moment). Each card opens with its first sentence as a
 * serif lead, then the rest in sans. The vision's closing belief and the
 * clinic's line ("MyStree. Beyond the ailment. For the woman within.") sit
 * centred beneath, as the band's sign-off.
 */

type Pillar = {
  key: string;
  title: string;
  Icon: LucideIcon;
  lead: string;
  body: readonly string[];
};

const PILLARS: readonly Pillar[] = [
  {
    key: "mission",
    title: "Our mission",
    Icon: Compass,
    lead: "To reimagine women's healthcare by providing comprehensive, accessible and personalised care that addresses the physical, emotional and reproductive health needs of women throughout their lives.",
    body: [
      "By integrating clinical expertise, evidence-based medicine, preventive healthcare and innovative technology, we aim to make quality healthcare more connected, meaningful and responsive to the unique needs of every woman.",
      "We are committed to fostering an environment where women feel heard, respected and empowered to take ownership of their health. Through education, early intervention and continuous support, we strive to move beyond illness-focused treatment towards proactive, holistic and compassionate healthcare.",
    ],
  },
  {
    key: "vision",
    title: "Our vision",
    Icon: Telescope,
    lead: "To build a future where women's health is recognised as a lifelong priority, rather than a concern addressed only when symptoms arise.",
    body: [
      "We envision a healthcare ecosystem where every woman, regardless of her age, background or stage of life, has access to reliable medical guidance, quality healthcare and the support she needs to lead a healthier and more fulfilling life.",
      "By bridging the gap between medical science, technology and human compassion, we aspire to raise what women can expect from healthcare, care that values individual experiences, encourages informed decision-making and places dignity and empathy at the heart of every interaction.",
    ],
  },
];

export function AboutPurpose() {
  return (
    <section className={styles.section} aria-labelledby="purpose-heading">
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Our mission and vision</p>
          <h2 id="purpose-heading" className={styles.title}>
            What guides our care
          </h2>
        </header>

        <ul className={styles.grid}>
          {PILLARS.map(({ key, title, Icon, lead, body }) => (
            <li key={key} className={styles.card}>
              <div className={styles.cardHead}>
                <Icon className={styles.icon} size={28} strokeWidth={1.35} aria-hidden="true" />
                <h3 className={styles.cardTitle}>{title}</h3>
              </div>
              <p className={styles.lead}>{lead}</p>
              {body.map((paragraph) => (
                <p key={paragraph.slice(0, 24)} className={styles.text}>
                  {paragraph}
                </p>
              ))}
            </li>
          ))}
        </ul>

        <div className={styles.signoff}>
          <p className={styles.belief}>
            We believe that every woman deserves not only to be treated, but to be{" "}
            <em>understood, supported and empowered</em> throughout her health journey.
          </p>
          <p className={styles.tagline}>
            <span className={styles.brand}>MyStree.</span> Beyond the ailment. For the woman within.
          </p>
        </div>
      </div>
    </section>
  );
}
