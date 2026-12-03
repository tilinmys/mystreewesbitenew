import Image from "next/image";
import Link from "next/link";

import styles from "./service-hero.module.css";

/*
 * ServiceHero: Section 01 of every /services/* and /clinics/* page.
 *
 * Centered editorial composition anchored directly into an unwashed Warm
 * Rose-Stone (#E8DCDF) canvas. Headline, lead, and CTAs sit cleanly centered
 * along the optical axis while the 4:3 clinical illustration attaches
 * seamlessly underneath in the shared background plane (opacity: 1,
 * mix-blend-mode: multiply, zero scrim or whitish overlay wash).
 *
 * Server component, zero client JavaScript, priority LCP image loading.
 */

export type ServiceHeroProps = {
  title: string;
  /** One or two sentences. Lead with the direct answer to "what is this". */
  lead: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string; external?: boolean };
  /** Full-bleed background editorial illustration. */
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
    <section className={styles.hero} data-svc-band="hero" aria-labelledby={headingId}>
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
      </div>

      {image ? (
        <div className={styles.bgMedia} aria-hidden="true">
          <Image
            src={image.src}
            alt=""
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 767px) 96vw, 720px"
            quality={90}
            className={styles.bgImage}
          />
        </div>
      ) : null}
    </section>
  );
}
