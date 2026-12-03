"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { clinic } from "@/lib/clinic";
import { useStillAfterMount } from "@/lib/use-lite-motion";
import styles from "./home-packages.module.css";

const CARD_EASE = [0.22, 1, 0.36, 1] as const;

export type PackageCard = {
  href: string;
  title: string;
  highlights: readonly string[];
  bestFor: string;
  image: "pkgCareJourney" | "pkgBloom" | "pkgNutrition" | "pkgIud";
};

const PACKAGE_ART: Record<PackageCard["image"], { src: string; alt: string }> = {
  pkgCareJourney: {
    src: "/images/home/packages/art-care-journey-basic.webp",
    alt: "Open cycle planner notebook and pen beside eyeglasses on a soft knit throw representing Care Journey Basic",
  },
  pkgBloom: {
    src: "/images/home/packages/art-care-journey-bloom.webp",
    alt: "Close-up of reassuring hands holding a patient's hand during a supportive care conversation for Care Journey Bloom",
  },
  pkgNutrition: {
    src: "/images/home/packages/art-nutrition-plan.webp",
    alt: "Two balanced plates of colourful vegetables, legumes, nuts, and whole foods representing the Nutrition Care Plan",
  },
  pkgIud: {
    src: "/images/home/packages/art-hormonal-iud-care.webp",
    alt: "Two confident Indian women smiling warmly in bright studio light representing Hormonal IUD Care",
  },
};

const WHATSAPP_URL = `https://wa.me/${clinic.telephone.replace("+", "")}?text=${encodeURIComponent(
  "Hello MyStree, could you help me choose a care package?",
)}`;

export function HomePackagesView({ cards, standalone = false }: { cards: PackageCard[]; standalone?: boolean }) {
  const still = useStillAfterMount();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const introScale = useTransform(scrollYProgress, [0, 0.72], [1, 0.968]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.68], [1, 0.32]);
  const introY = useTransform(scrollYProgress, [0, 0.72], [0, -16]);
  const artY = useTransform(scrollYProgress, [0, 0.72], [0, -24]);

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${standalone ? styles.standalone : ""}`}
      id={standalone ? "care-programmes" : "packages"}
      aria-labelledby={standalone ? "programmes-heading" : "packages-heading"}
    >
      {/* Stage 1: Short sticky editorial banner with enlarged botanical engraving.
          Left out when standalone (/about shows only the programme cards). */}
      {standalone ? null : (
      <div className={styles.introStage}>
        <motion.div
          className={styles.introInner}
          style={still ? undefined : { scale: introScale, opacity: introOpacity, y: introY }}
        >
          <div className={styles.top}>
            <div className={styles.intro}>
              <p className={styles.eyebrow}>Care Packages &amp; Programmes</p>
              <h2 id="packages-heading" className={styles.heading}>
                Planned care,{" "}
                <span className={styles.headingPhrase}>
                  at one <em className={styles.accent}>clear price.</em>
                </span>
              </h2>
              <p className={styles.lead}>
                All-inclusive clinical programmes combining consultations, scans, and specialist
                guidance into one upfront fee, with every inclusion listed clearly before you book.
              </p>
              <ul className={styles.highlights} aria-label="Care package highlights">
                <li className={styles.highlightChip}>4 fixed-price plans</li>
                <li className={styles.highlightChip}>Upfront clinical inclusions</li>
                <li className={styles.highlightChip}>In-clinic &amp; guided follow-up</li>
              </ul>
            </div>

            <motion.div className={styles.art} style={still ? undefined : { y: artY }}>
              <Image
                src="/images/home/packages/reproductive-anatomy-engraving.webp"
                alt="Botanical copperplate engraving representing women's reproductive health"
                fill
                loading="eager"
                decoding="async"
                sizes="(max-width: 767px) 92vw, 48vw"
                quality={90}
                className={styles.artImage}
              />
            </motion.div>
          </div>
        </motion.div>
      </div>
      )}

      {/* Stage 2: Rising top-scroll curtain revealing the 4 care package cards */}
      <div className={styles.cardsCurtain}>
        <div className={styles.curtainInner}>
          {standalone ? null : <div className={styles.curtainHandle} aria-hidden="true" />}
          <div className={styles.rowHead}>
            {standalone ? (
              <h2 id="programmes-heading" className={styles.curtainHeading}>
                Our 4 care programmes
              </h2>
            ) : (
              <h3 className={styles.curtainHeading}>Our 4 care programmes</h3>
            )}
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={styles.speak}>
              <span>Need help choosing? Ask our care team</span>
              <ArrowUpRight size={15} strokeWidth={1.85} className={styles.speakIcon} aria-hidden="true" />
            </a>
          </div>

          <ul className={styles.grid} aria-label="Care packages">
            {cards.map((card, index) => {
              const art = PACKAGE_ART[card.image];
              return (
                <motion.li
                  key={card.href}
                  className={styles.item}
                  initial={still ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.14 }}
                  transition={
                    still
                      ? { duration: 0 }
                      : { duration: 0.48, delay: index * 0.07, ease: CARD_EASE }
                  }
                >
                  <article className={styles.card}>
                    <Link href={card.href} className={styles.mediaWrap} aria-label={card.title}>
                      <Image
                        src={art.src}
                        alt={art.alt}
                        fill
                        loading="eager"
                        decoding="async"
                        sizes="(max-width: 639px) 110px, (max-width: 1099px) 46vw, 23vw"
                        quality={88}
                        className={styles.photo}
                      />
                    </Link>

                    <div className={styles.cardBody}>
                      <h4 className={styles.cardTitle}>
                        <Link href={card.href} className={styles.cardTitleLink}>
                          {card.title}
                        </Link>
                      </h4>

                      <ul className={styles.bulletList}>
                        {card.highlights.map((point) => (
                          <li key={point} className={styles.bulletItem}>
                            {point}
                          </li>
                        ))}
                      </ul>

                      <div className={styles.cardFoot}>
                        <p className={styles.bestFor}>
                          <span className={styles.bestForLabel}>Best for</span>
                          <span className={styles.bestForText}>{card.bestFor}</span>
                        </p>

                        <Link
                          href={card.href}
                          className={styles.pillCta}
                          aria-label={`View the ${card.title} package`}
                        >
                          <span>View package</span>
                          <ArrowRight size={14} strokeWidth={1.9} className={styles.pillCtaIcon} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
