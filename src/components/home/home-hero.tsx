"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import { ArrowRight, CalendarDays } from "lucide-react";

import { useStillAfterMount } from "@/lib/use-lite-motion";
import { HOME_IMAGES } from "./home-images";
import styles from "./home-hero.module.css";

/*
 * HomeHero (rebuilt 4 Dec 2026): the watercolour silhouette.
 *
 * Background: the user's watercolour of a woman's profile in burgundy washes
 * on warm paper (no facial features). Desktop shows the whole painting
 * anchored right, the stage filled with the paper's own colour so the two
 * never seam; phones stack the copy over the paper and the profile beneath.
 *
 * Copy, light ground: a mono eyebrow carrying the entity ("Women's health
 * clinic, Indiranagar, Bengaluru"), the h1 from Dr. Smitha's "About MyStree"
 * ("Because every woman deserves to be seen.", the italic "seen." underlined
 * by a hand-drawn rose stroke), a standfirst naming the specialties and the
 * street for search and answer engines, two actions and the clinic facts.
 *
 * Alignment: the h1 is one text run (no per-line masks or forced breaks), so
 * it wraps the same way the browser measures it at every width, balanced,
 * and pulled left by the "B"'s side bearing to sit on the eyebrow's edge.
 */
const EASE = [0.22, 1, 0.36, 1] as const;

export function HomeHero() {
  const still = useStillAfterMount();

  const desktop = HOME_IMAGES.hero;
  const mobile = HOME_IMAGES.heroMobile;
  const desktopSrc = desktop.ready ? desktop.src : desktop.fallback!;
  const mobileSrc = mobile.ready ? mobile.src : mobile.fallback!;

  const step = (delay: number, y = 16) =>
    still
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: EASE },
        };

  return (
    <MotionConfig reducedMotion="user">
      <section className={styles.hero} id="home" aria-labelledby="hero-heading">
        <div className={styles.stage}>
          <div className={styles.media} aria-hidden="true">
            <picture>
              <source media="(max-width: 1023px)" srcSet={mobileSrc} />
              <Image
                src={desktopSrc}
                alt=""
                fill
                priority
                fetchPriority="high"
                quality={90}
                sizes="100vw"
                className={styles.image}
              />
            </picture>
          </div>

          <div className={styles.container}>
            <div className={styles.copyCol}>
              <motion.p className={styles.eyebrow} {...step(0, 10)}>
                <span className={styles.eyebrowDot} aria-hidden="true" />
                <span>Women&rsquo;s health clinic &middot; Indiranagar, Bengaluru</span>
              </motion.p>

              <motion.h1 id="hero-heading" className={styles.display} {...step(0.08, 22)}>
                Because every woman deserves to be{" "}
                <em className={styles.accent}>
                  seen.
                  <svg className={styles.swash} viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                    <path d="M3 9.5C38 4.5 92 2.6 140 4.2c22 .7 40 2.4 57 4.9" />
                  </svg>
                </em>
              </motion.h1>

              <motion.p className={styles.subtitle} {...step(0.2, 14)}>
                Compassionate, personalised care for women at every stage of life: gynaecology, fertility, PCOS,
                pregnancy, menopause, nutrition and pelvic health, under one roof on 13th Main Road.
              </motion.p>

              <motion.div className={styles.ctas} {...step(0.3, 12)}>
                <Link href="/book" className={styles.primary}>
                  <CalendarDays size={17} strokeWidth={1.85} aria-hidden="true" />
                  <span className={styles.bookLong}>Book an appointment</span>
                  <span className={styles.bookShort}>Book appointment</span>
                </Link>
                <Link href="/doctors" className={styles.secondary}>
                  <span>Meet our doctors</span>
                  <ArrowRight size={16} strokeWidth={1.85} aria-hidden="true" />
                </Link>
              </motion.div>

              <motion.dl className={styles.metaStrip} {...step(0.4, 10)}>
                <div className={styles.metaItem}>
                  <dt className={styles.metaLabel}>Location</dt>
                  <dd className={styles.metaValue}>13th Main Rd, Indiranagar</dd>
                </div>
                <div className={styles.metaItem}>
                  <dt className={styles.metaLabel}>Clinic hours</dt>
                  <dd className={styles.metaValue}>Mon to Sat, 9 am to 8 pm</dd>
                </div>
                <div className={styles.metaItem}>
                  <dt className={styles.metaLabel}>Specialists</dt>
                  <dd className={styles.metaValue}>12 clinicians on the team</dd>
                </div>
              </motion.dl>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
