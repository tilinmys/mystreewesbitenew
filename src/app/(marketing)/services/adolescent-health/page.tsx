import type { Metadata } from "next";

import { ServiceAsk } from "@/components/services/service-ask";
import { ServiceBand } from "@/components/services/service-band";
import { ServiceClosing } from "@/components/services/service-closing";
import { ServiceConditions } from "@/components/services/service-conditions";
import { ServiceFaq } from "@/components/services/service-faq";
import { ServiceFit } from "@/components/services/service-fit";
import { ServiceHero } from "@/components/services/service-hero";
import { ServiceSpecialists } from "@/components/services/service-specialists";
import styles from "@/components/services/service-page.module.css";
import { SITE_URL, clinic } from "@/lib/clinic";
import { CLINIC_ID, breadcrumbNode, clinicNode, clinicianRef, faqNode } from "@/lib/service-schema";

/*
 * Adolescent Health Clinic — /services/adolescent-health.
 *
 * The locked service-page design (color.md, "Service page system") with
 * adolescent content. Section 09 (care plan) is skipped: no package is
 * aimed at adolescents. Section 14 (reading) is skipped until the blog has
 * articles written for teens.
 *
 * Content rules applied to the supplied brief:
 *   - privacy is described accurately. The brief's "100% confidential, no
 *     letters home" cannot be promised to anyone under 18: the POCSO Act,
 *     section 19, requires doctors to report certain disclosures, and
 *     treatment of a minor generally needs a parent or guardian's consent.
 *     The page says what stays private and that the exceptions are explained
 *     at the start of the visit.
 *   - no testimonials, star ratings, "top rated" or "verified expert"
 *     badges (NMC notice, 06.10.2026); the opening quote is Dr. Surbhi
 *     Sinha's own words from her record in lib/doctors.ts
 *   - no emoji, hashtags or slang headings: they read as unserious on a
 *     health page and are not what teens or parents type into search. The
 *     brief's warmth is kept in plain words.
 *   - clinician credentials come from the live booking system via the
 *     specialist cards, not from the brief, whose degrees differ from it
 *   - no claim about consultation length: the booking system lists
 *     15-minute slots (visit length confirmed by the clinic, 17 Nov 2026)
 */

const PAGE_PATH = "/services/adolescent-health";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "Adolescent Health Clinic in Indiranagar, Bengaluru",
  description:
    "Judgement-free care for teens in Indiranagar, Bengaluru: period concerns, PCOS, acne, hormones, nutrition, mental wellbeing and sexual health.",
  alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  openGraph: {
    title: "Adolescent Health Clinic in Indiranagar, Bengaluru | MyStree",
    description:
      "Teen-friendly gynaecology, nutrition and mental health care, with consultations that start together and leave room for one-on-one time.",
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
};

/*
 * Section 08: questions teens and parents search before booking ("what age
 * first gynaecologist visit", "will my parents be told", "teen gynaecologist
 * Bangalore"). First sentence answers; privacy answered truthfully.
 */
/*
 * Four high-intent teen and parent FAQs matching clinical guidance (ACOG,
 * International PCOS Guideline, WHO) and strict JSON-LD parity.
 */
const ADOLESCENT_FAQS = [
  {
    question: "At what age should a girl first see a gynaecologist, and is an internal exam needed?",
    answer:
      "A first conversation between ages 13 and 15 is a good baseline, or sooner for severe pain, heavy bleeding or missed periods. Internal examinations are almost never needed at a first visit; if imaging helps, it is usually an abdominal ultrasound over the tummy, always explained first.",
  },
  {
    question: "Can a parent join the visit, and how is confidentiality handled?",
    answer:
      "Consultations at our clinic on 13th Main Road, Indiranagar can start with a parent or guardian in the room and continue one-on-one if you prefer. Your doctor explains clearly what stays confidential and what the law requires us to report; medical treatment under 18 usually needs a parent's consent.",
  },
  {
    question: "Is it normal for periods to be irregular or painful in the first few years?",
    answer:
      "Cycles can stay irregular for two to three years after the first period. See a doctor if periods come oftener than every 21 days or more than 90 days apart, last over seven days, have not started by age 15, or cause pain that keeps you out of school or worsens over time.",
  },
  {
    question: "How are teenage acne and PCOS checked without unnecessary scans?",
    answer:
      "Rising puberty hormones often cause acne, but severe acne with persistent irregular cycles or excess facial hair warrants checking for PCOS. Following international guidelines, doctors do not rely on ovarian ultrasounds or AMH tests in the first eight years after periods begin.",
  },
] as const;

function generateStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      clinicNode(),
      {
        "@type": "MedicalWebPage",
        "@id": `${SITE_URL}${PAGE_PATH}#page`,
        url: `${SITE_URL}${PAGE_PATH}`,
        name: "Adolescent Health Clinic in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        audience: { "@type": "PeopleAudience", suggestedMinAge: 10, suggestedMaxAge: 19 },
        isPartOf: { "@id": CLINIC_ID },
        about: { "@id": `${SITE_URL}${PAGE_PATH}#service` },
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Adolescent Health Care",
        serviceType: [
          "Adolescent gynaecology consultation",
          "Period problems and menstrual health",
          "PCOS in teenagers",
          "Cervical cancer prevention advice",
          "Adolescent nutrition counselling",
          "Adolescent mental health support",
          "Parent and child consultation",
        ],
        provider: { "@id": CLINIC_ID },
        employee: [
          clinicianRef("dr-surbhi-sinha", "Dr. Surbhi Sinha"),
          clinicianRef("dr-smitha-ap", "Dr. Smitha A.P"),
          clinicianRef("priyanka-savina", "Priyanka Savina"),
        ],
        areaServed: {
          "@type": "City",
          name: clinic.city,
          containsPlace: { "@type": "Place", name: clinic.locality },
        },
      },
      faqNode(PAGE_PATH, ADOLESCENT_FAQS),
      breadcrumbNode(PAGE_PATH, "Adolescent Health Clinic"),
    ],
  };
}

export default function AdolescentHealthPage() {
  const jsonLd = generateStructuredData();

  return (
    <main className={styles.pageRoot}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <ServiceBand>
        <ServiceHero
          image={{ src: "/images/services/pages/teen-gynaecology-consultation-indiranagar-bengaluru.webp", alt: "A gynaecologist sketches a diagram for a teenager and her mother during a consultation" }}
          headingId="adolescent-hero-heading"
          title="Adolescent health care in Indiranagar, without judgement"
          lead="Private care for teens and young women, from period problems and PCOS to skin, nutrition and mental wellbeing, with a parent in the room or not."
          primaryCta={{ label: "Book a teen consultation", href: "/book" }}
          secondaryCta={{
            label: "Message us on WhatsApp",
            href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20teen%20health%20care.",
            external: true,
          }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="adolescent-specialists-heading"
        heading="Book a teen consultation"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          {
            bookingId: 1,
            tag: "Teen gynaecology",
            focus: ["Period problems", "PCOS"],
            profileHref: "/doctors/dr-surbhi-sinha",
          },
          {
            bookingId: 8,
            tag: "Teen skin and hair",
            focus: ["Acne", "Hair fall"],
            profileHref: "/doctors/dr-nivetha",
          },
          {
            bookingId: 3,
            tag: "Nutrition",
            focus: ["Teen nutrition", "PCOS diet"],
            profileHref: "/doctors/priyanka-savina",
          },
          {
            bookingId: 12,
            tag: "Mental health",
            focus: ["Anxiety", "Low mood"],
          },
        ]}
      />

      <ServiceConditions
        headingId="adolescent-conditions-heading"
        heading="Teen health concerns we help with"
        conditions={[
          "Acne and skin changes",
          "Anxiety, low mood and stress",
          "Early or late puberty",
          "Eating concerns and nutrition",
          "Cervical cancer prevention advice",
          "Heavy or painful periods",
          "Irregular or missed periods",
          "Polycystic ovary syndrome (PCOS)",
          "Sexual health and consent questions",
          "Sleep problems",
          "Thyroid problems",
          "Vaginal discharge and infections",
        ]}
        cta={{ label: "Book a teen consultation", href: "/book" }}
      />

      <ServiceFit
        headingId="adolescent-fit-heading"
        heading="Our teen care is right for you if you have"
        items={[
          { icon: "cycle", label: "Periods that are painful, heavy or irregular" },
          { icon: "branch", label: "Acne, hair growth or weight changes that worry you" },
          { icon: "conversation", label: "Questions about your body you would rather not Google" },
          { icon: "mind", label: "Stress, low mood or trouble sleeping" },
        ]}
      />

      <ServiceFaq
        headingId="adolescent-faq-heading"
        heading="Frequently asked questions"
        items={ADOLESCENT_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="adolescent-ask-heading"
        heading="Still have questions?"
        note="Message our care team on WhatsApp, or read answers to common questions."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20teen%20health%20care.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceClosing
        headingId="adolescent-closing-heading"
        heading="Teen health care in Indiranagar that starts with listening."
        primary={{ label: "Book a teen consultation", href: "/book" }}
        secondary={{ label: "Meet our doctors", href: "/doctors" }}
      />
    </main>
  );
}
