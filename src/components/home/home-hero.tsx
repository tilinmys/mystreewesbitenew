"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import { ArrowRight, CalendarDays } from "lucide-react";

import { useStillAfterMount } from "@/lib/use-lite-motion";
import { HOME_IMAGES } from "./home-images";
import styles from "./home-hero.module.css";

/*
 * HomeHero — Architectural Studio Split Hero (100% clear photography, zero
 * milky opaqueness/frosted overlays) with staggered sequential text reveals
 * and high-contrast MyStree Oxblood/Burgundy typography.
 */
const EASE = [0.22, 1, 0.36, 1] as const;
const LINES = ["Women’s healthcare", "that always feels"] as const;

export function HomeHero() {
  const still = useStillAfterMount();

  const desktop = HOME_IMAGES.hero;
  const mobile = HOME_IMAGES.heroMobile;
  const desktopSrc = desktop.ready ? desktop.src : desktop.fallback!;
  const mobileSrc = mobile.ready ? mobile.src : mobile.fallback!;

  const step = (delay: number, y = 18) =>
    still
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.62, delay, ease: EASE },
        };

  return (
    <MotionConfig reducedMotion="user">
      <section className={styles.hero} id="home" aria-labelledby="hero-heading">
        <div className={styles.stage}>
          <div className={styles.media} aria-hidden="true">
            <picture>
              <source media="(max-width: 767px)" srcSet={mobileSrc} />
              <Image
                src={desktopSrc}
                alt="A “Come in, we're open” sign hanging on a dark blue clinic door"
                fill
                priority
                fetchPriority="high"
                quality={92}
                sizes="100vw"
                className={styles.image}
              />
            </picture>
          </div>

          <div className={styles.container}>
            <div className={styles.copyCol}>
              <motion.p className={styles.eyebrow} {...step(0, 12)}>
                <span className={styles.eyebrowDot} aria-hidden="true" />
                <span>Women&rsquo;s health clinic &middot; Indiranagar, Bengaluru</span>
              </motion.p>

              <h1 id="hero-heading" className={styles.display}>
                {LINES.map((line, idx) => (
                  <span key={line} className={styles.mask}>
                    <motion.span className={styles.line} {...step(0.08 + idx * 0.08, 28)}>
                      {line}
                    </motion.span>
                  </span>
                ))}
                <span className={styles.mask}>
                  <motion.em className={`${styles.line} ${styles.accent}`} {...step(0.24, 28)}>
                    personal
                  </motion.em>
                </span>
              </h1>

              <motion.p className={styles.subtitle} {...step(0.32, 16)}>
                Gynaecology, pregnancy, PCOS, menopause, nutrition &amp; pelvic care,
                all under one roof on 13th Main Road.
              </motion.p>

              <motion.div className={styles.ctas} {...step(0.4, 14)}>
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

              <motion.div className={styles.metaStrip} {...step(0.48, 12)}>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Location</span>
                  <span className={styles.metaValue}>13th Main Rd, Indiranagar</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Clinic Hours</span>
                  <span className={styles.metaValue}>Mon to Sat, 9 am to 8 pm</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Specialists</span>
                  <span className={styles.metaValue}>12+ Women&rsquo;s Clinicians</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
