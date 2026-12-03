import Link from "next/link";

import { PACKAGES } from "@/lib/packages";
import { PACKAGE_NAV } from "@/lib/package-nav";

import styles from "./service-packages.module.css";

/*
 * ServicePackages: "Explore your next steps" on service pages where a care
 * package fits (3 Dec 2026). Sits above ServiceReading, or above
 * ServiceClosing where a page has no reading section.
 *
 * Composition from the user's reference: a left-aligned heading and one-line
 * lead, then a row of equal tinted cards, each with a title, a two-line
 * description and one solid button. Prices are never shown (site-wide rule).
 * The MTP package is never listed on service pages (Google Ads India
 * abortion policy; its page is noindex).
 */

/* Specific button labels, as in the reference ("Explore testing"). */
const CTA: Record<string, string> = {
  "care-journey-basic": "Explore Basic",
  "care-journey-bloom": "Explore Bloom",
  "nutrition-care-3-months": "Explore nutrition care",
  "hormonal-iud-care": "Explore IUD care",
};

export type ServicePackagesProps = {
  /** Package slugs from lib/packages.ts, in display order. */
  slugs: readonly string[];
  heading?: string;
  lead?: string;
  headingId?: string;
};

export function ServicePackages({
  slugs,
  heading = "Explore your next steps",
  lead = "Planned care, booked together: consultations, scans and specialist support in one package.",
  headingId = "service-packages-heading",
}: ServicePackagesProps) {
  const cards = slugs.flatMap((slug) => {
    if (slug === "mtp-care") return [];
    const pkg = PACKAGES.find((p) => p.slug === slug);
    if (!pkg) return [];
    const title = PACKAGE_NAV.find((n) => n.href === `/packages/${slug}`)?.title ?? pkg.name;
    return [{ slug, title, text: pkg.priceFor, cta: CTA[slug] ?? "Explore package" }];
  });
  if (cards.length === 0) return null;

  return (
    <section className={styles.section} data-svc-band="packages" aria-labelledby={headingId}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 id={headingId} className={styles.heading}>
            {heading}
          </h2>
          <p className={styles.lead}>{lead}</p>
        </header>

        <ul className={styles.cards} data-count={cards.length}>
          {cards.map((card) => (
            <li key={card.slug} className={styles.card}>
              <h3 className={styles.title}>{card.title}</h3>
              <p className={styles.text}>{card.text}</p>
              <Link href={`/packages/${card.slug}`} className={styles.button}>
                {card.cta}
                <span className={styles.srOnly}>: {card.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
