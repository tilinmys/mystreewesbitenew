"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";

import { useStillAfterMount } from "@/lib/use-lite-motion";
import styles from "./home-services-row.module.css";

/*
 * HomeServicesRow: Editorial Two-Band Framed Services Showcase on Pure White.
 *
 * Band 1 (Core 6 Services): Luminous MyStree Rose-Burgundy panel (#8E1B3A ->
 *   #6E0D28) inside a Pure White outer frame, holding 6 white-mat framed photo
 *   cards (3x2 desktop, 2x3 tablet & mobile) with concise titles, to-the-point
 *   subtitles, and circular Burgundy guide arrows.
 * Band 2 (Supporting 4 Specialties): Compact Warm Alabaster panel (#F8F5F5)
 *   matching the site's subtle neutral sub-background, holding 4 compact
 *   numbered editorial cards (01-04) in Fraunces + Plus Jakarta Sans with
 *   outlined circular Burgundy guide arrows (4-col desktop, 2x2 tablet & mobile).
 */

const CARD_EASE = [0.22, 1, 0.36, 1] as const;

type Service = {
  title: string;
  text: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
};

type SpecialtyService = {
  index: string;
  tone: "burgundy" | "garnet" | "plum" | "oxblood";
  title: string;
  text: string;
  href: string;
};

const PRIMARY_SERVICES: readonly Service[] = [
  {
    title: "Gynaecology",
    text: "Periods, pelvic scans & OBGYN",
    href: "/services/obgyn-consults",
    imageSrc: "/images/home/services/art-gynaecology-consultation.webp",
    imageAlt:
      "A gynaecologist explaining reproductive anatomy using a clinical uterus model during a consultation",
  },
  {
    title: "Pregnancy care",
    text: "Antenatal & high-risk obstetrics",
    href: "/services/prenatal",
    imageSrc: "/images/home/services/art-pregnancy-care.webp",
    imageAlt:
      "An expectant mother gently cradling her baby bump in calm natural daylight",
  },
  {
    title: "PCOS & hormones",
    text: "Cycles, hormones & nutrition",
    href: "/clinics/pcos",
    imageSrc: "/images/home/services/art-pcos-care.webp",
    imageAlt:
      "A woman resting on a sofa holding her abdomen during menstrual or PCOS discomfort",
  },
  {
    title: "Menopause care",
    text: "Hot flushes, sleep & bone health",
    href: "/services/menopause",
    imageSrc: "/images/home/services/art-menopause-care.webp",
    imageAlt:
      "An Indian woman in her fifties smiling warmly beside her daughter in a bright studio portrait",
  },
  {
    title: "Women's health check",
    text: "Annual review & Pap smear",
    href: "/services/womens-health-check",
    imageSrc: "/images/home/services/art-womens-health-check.webp",
    imageAlt:
      "A clinician collecting a routine preventive blood sample during an annual women's health check",
  },
  {
    title: "Pelvic physiotherapy",
    text: "Bladder & postpartum recovery",
    href: "/services/pelvic-floor-physiotherapy",
    imageSrc: "/images/home/services/art-pelvic-floor-physiotherapy.webp",
    imageAlt:
      "A woman performing a guided hip and pelvic floor stretch on a physiotherapy bench",
  },
];

const SPECIALTY_SERVICES: readonly SpecialtyService[] = [
  {
    index: "01",
    tone: "burgundy",
    title: "Nutrition counselling",
    text: "PCOS & pregnancy diet",
    href: "/services/nutrition-counselling",
  },
  {
    index: "02",
    tone: "garnet",
    title: "Skin & hair dermatology",
    text: "Acne, pigmentation & hair",
    href: "/services/dermatology",
  },
  {
    index: "03",
    tone: "plum",
    title: "Adolescent & teen care",
    text: "Teens, puberty & cycles",
    href: "/services/adolescent-health",
  },
  {
    index: "04",
    tone: "oxblood",
    title: "Psychology & mental health",
    text: "Therapy & psychiatry",
    href: "/services/psychology",
  },
];

export function HomeServicesRow() {
  const still = useStillAfterMount();

  return (
    <section className={styles.section} id="services" aria-labelledby="services-row-heading">
      {/* Band 1: Core 6 Services on Luminous MyStree Rose-Burgundy inside Pure White */}
      <div className={styles.coreFrame}>
        <header className={styles.coreHead}>
          <p className={styles.coreEyebrow}>Core Clinical Care · Indiranagar</p>
          <h2 id="services-row-heading" className={styles.coreHeading}>
            From routine check-ups to pregnancy, bring your whole self to MyStree.
          </h2>
        </header>

        <ul className={styles.coreGrid} aria-label="Core women's health services">
          {PRIMARY_SERVICES.map((service, index) => (
            <motion.li
              key={service.href}
              className={styles.coreItem}
              initial={still ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={
                still
                  ? { duration: 0 }
                  : { duration: 0.52, delay: (index % 3) * 0.085, ease: CARD_EASE }
              }
            >
              <Link href={service.href} className={styles.polaroidCard}>
                <span className={styles.photoFrame}>
                  <Image
                    src={service.imageSrc}
                    alt={service.imageAlt}
                    fill
                    loading="eager"
                    decoding="async"
                    sizes="(max-width: 639px) 46vw, (max-width: 1023px) 46vw, 30vw"
                    quality={88}
                    className={styles.photo}
                  />
                </span>
                <span className={styles.polaroidFoot}>
                  <span className={styles.polaroidCopy}>
                    <h3 className={styles.polaroidTitle}>{service.title}</h3>
                    <span className={styles.polaroidSub}>{service.text}</span>
                  </span>
                  <span className={styles.guideCircle} aria-hidden="true">
                    <ChevronRight size={15} strokeWidth={2.3} />
                  </span>
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* Band 2: Compact Numbered Supporting Specialties on Warm Alabaster sub-background */}
      <div className={styles.supportFrame}>
        <div className={styles.supportHead}>
          <div className={styles.supportHeadCopy}>
            <p className={styles.supportEyebrow}>Supporting Specialties</p>
            <h3 className={styles.supportHeading}>
              Coordinated nutrition, skin, teen, and mental health care in the same clinic.
            </h3>
          </div>
          <Link href="/doctors" className={styles.allDoctorsLink}>
            <span>Find the right doctor</span>
            <ArrowUpRight size={14} strokeWidth={1.9} className={styles.allDoctorsIcon} aria-hidden="true" />
          </Link>
        </div>

        <ul className={styles.supportGrid} aria-label="Supporting specialist clinics">
          {SPECIALTY_SERVICES.map((service, index) => (
            <motion.li
              key={service.href}
              className={styles.supportItem}
              initial={still ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={
                still
                  ? { duration: 0 }
                  : { duration: 0.42, delay: index * 0.065, ease: CARD_EASE }
              }
            >
              <Link
                href={service.href}
                className={`${styles.supportCard} ${styles[`tone_${service.tone}`]}`}
              >
                <span className={styles.supportNum} aria-hidden="true">
                  {service.index}
                </span>
                <span className={styles.supportCopy}>
                  <h4 className={styles.supportTitle}>{service.title}</h4>
                  <span className={styles.supportText}>{service.text}</span>
                </span>
                <span className={styles.supportFoot} aria-hidden="true">
                  <span className={styles.supportActionLabel}>Explore</span>
                  <span className={styles.supportArrow}>
                    <ArrowRight size={13} strokeWidth={2} />
                  </span>
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
