import { Compass, HeartHandshake, Telescope, type LucideIcon } from "lucide-react";

import styles from "./about-purpose.module.css";

/*
 * AboutPurpose: mission, vision and values on /about (3 Dec 2026, replaces
 * the AboutFigures tiles as Section 04).
 *
 * Composition from the user's reference (centred serif heading over three
 * equal cards, a line icon on each), in MyStree's palette: white cards on a
 * dark burgundy band, with deep cherry for the icons and markers.
 *
 * Mission and vision are the clinic's own statements from the previous
 * my-stree.com site, tightened (same meaning, shorter sentences, Indian
 * English spelling). Values restate what the site already promises
 * elsewhere (AboutFounder, AboutWho). Order is by importance to a patient:
 * the mission is what she meets in the consulting room today.
 */

type Pillar = {
  key: string;
  title: string;
  Icon: LucideIcon;
  text?: string;
  points?: readonly string[];
};

const PILLARS: readonly Pillar[] = [
  {
    key: "mission",
    title: "Our mission",
    Icon: Compass,
    text: "To close the gap in specialised women's healthcare, bringing obstetrics, gynaecology and nutrition together with care that is unhurried, empathetic and respects every woman's choices.",
  },
  {
    key: "vision",
    title: "Our vision",
    Icon: Telescope,
    text: "To be a trusted partner in women's health: a place where medical expertise meets whole-person wellbeing, and every woman feels informed and prioritised at every stage of life.",
  },
  {
    key: "values",
    title: "Our values",
    Icon: HeartHandshake,
    points: ["Time for every question", "Reports explained in plain words", "Your choices, respected"],
  },
];

export function AboutPurpose() {
  return (
    <section className={styles.section} aria-labelledby="purpose-heading">
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Mission, vision and values</p>
          <h2 id="purpose-heading" className={styles.title}>
            What guides our care
          </h2>
        </header>

        <ul className={styles.grid}>
          {PILLARS.map(({ key, title, Icon, text, points }) => (
            <li key={key} className={styles.card}>
              <Icon className={styles.icon} size={28} strokeWidth={1.35} aria-hidden="true" />
              <h3 className={styles.cardTitle}>{title}</h3>
              {text ? <p className={styles.text}>{text}</p> : null}
              {points ? (
                <ul className={styles.points}>
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
