import Link from "next/link";
import { ArrowRight } from "lucide-react";

import styles from "./about-more.module.css";

/*
 * AboutMore: the "Learn more" strip on /about (restyled 3 Dec 2026).
 *
 * It introduces the closing panel (AboutFinale) and shares its 87rem width,
 * so the two read as one composition: a rose-linen strip, a 1rem gap, then
 * the burgundy doorway. A quiet label and serif line on the left, one
 * outlined pill link on the right.
 */
export function AboutMore() {
  return (
    <section className={styles.section} aria-label="Learn more about MyStree">
      <div className={styles.band}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Keep exploring</p>
          <p className={styles.label}>Learn more about MyStree</p>
        </div>
        <Link href="/#how-it-works" className={styles.link}>
          How MyStree works
          <ArrowRight className={styles.arrow} size={18} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
