import Image from "next/image";
import Link from "next/link";

import styles from "./service-hero.module.css";

/*
 * ServiceHero: Section 01 of every /services/* and /clinics/* page.
 *
 * Luminous Soft Rose-White architectural split hero pairing Deep Oxblood
 * Fraunces 400 typography and MyStree Burgundy CTAs on the left with the
 * full-clarity editorial clinical illustration on the right (multiply-blended
 * cleanly onto the light canvas with zero dark overlay or shadowed faces).
 *
 * Server component, zero client JavaScript, priority LCP image loading.
 */

export type ServiceHeroProps = {
  title: string;
  /** One or two sentences. Lead with the direct answer to "what is this". */
  lead: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string; external?: boolean };
  /** Editorial illustration or photograph shown alongside the headline. */
  image?: { src: string; alt: string };
  headingId?: string;
};

export function ServiceHero({
  title,
  lead,
  primaryCta,
  secondaryCta,
  image,
  headingId = "service-hero-heading",
}: ServiceHeroProps) {
  return (
    <section className={styles.hero} aria-labelledby={headingId}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 id={headingId} className={styles.title}>
            {title}
          </h1>

          <p className={styles.lead}>{lead}</p>

          <div className={styles.actions}>
            <Link href={primaryCta.href} className={`cta-book ${styles.primaryBtn}`}>
              {primaryCta.label}
            </Link>
            {secondaryCta ? (
              <a
                className={styles.secondary}
                href={secondaryCta.href}
                {...(secondaryCta.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {secondaryCta.label}
              </a>
            ) : null}
          </div>
        </div>

        {image ? (
          <div className={styles.artStage}>
            <div className={styles.artFrame}>
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 767px) 92vw, (max-width: 1023px) 76vw, 46vw"
                quality={90}
                className={styles.artImage}
              />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
