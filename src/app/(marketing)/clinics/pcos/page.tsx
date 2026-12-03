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
 * PCOS and metabolic health — /clinics/pcos (rebuilt 17 Nov 2026).
 *
 * Replaces the old four-card page ("Root-cause diagnosis…") with the locked
 * service-page template. Built from the SEO/AEO/GEO research brief of
 * 16–17 Nov 2026 (SEO.md §5, AEO.md §3, FAQ_DRAFTS.md PCO1–3, NUT3, ADO3,
 * DER2; GEO.md §5): PCOS is the clearest local content gap, and competitors
 * that surface for it explain assessment, metabolic, skin and cycle care,
 * and care for women who are not planning a pregnancy.
 *
 * Content rules:
 *   - no cure, "root cause", "reverse PCOS" or guaranteed-outcome language
 *     (NMC notice, 06.10.2026; Growthamp review, 13.11.2026)
 *   - PCOS is assessed, and thyroid and other causes are ruled out; thyroid
 *     is not presented as part of PCOS
 *   - adolescents are assessed differently (international PCOS guideline,
 *     Monash 2026): no ultrasound or AMH to diagnose PCOS in teens
 *   - fees and qualifications come from the booking system via the
 *     specialist cards, never hard-coded here
 *   - all medical answers are drafts for clinician review
 */

const PAGE_PATH = "/clinics/pcos";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "PCOS & PCOD Consultations in Indiranagar, Bengaluru",
  description:
    "PCOS and PCOD care in Indiranagar, Bengaluru: irregular periods, acne, hair growth and metabolic health with gynaecology, nutrition and dermatology.",
  alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  openGraph: {
    title: "PCOS & PCOD Consultations in Indiranagar, Bengaluru | MyStree",
    description:
      "Assessment and ongoing care for PCOS: cycles, skin and hair, weight and metabolic health, with gynaecology, nutrition and dermatology in one clinic.",
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
};

/*
 * Four high-intent local and clinical PCOS FAQs matching Search, AEO & GEO
 * guidance and strict JSON-LD parity.
 */
const PCOS_FAQS = [
  {
    question: "What happens at a PCOS consultation in Indiranagar at MyStree?",
    answer: `Your gynaecologist reviews your periods, skin and hair changes, weight history, family history and past reports at our clinic on ${clinic.streetAddress}. Scans or blood tests are advised only if needed. Care brings together gynaecology, nutritionist Priyanka Savina and dermatologist Dr. Nivetha under one roof.`,
  },
  {
    question: "Is PCOS the same as PCOD, and how is it diagnosed?",
    answer:
      "In India both terms are used for the same pattern of irregular or missed periods with acne, extra hair growth or polycystic-looking ovaries. Doctors assess your symptoms, menstrual history and selected blood tests after ruling out causes such as thyroid issues; an ultrasound is not needed for every adult.",
  },
  {
    question: "Do I need to be planning a pregnancy to see someone about PCOS?",
    answer:
      "No. Many women consult us for irregular periods, acne, facial hair, weight changes or fatigue with no plans for pregnancy. Treatment is tailored to your immediate symptoms and metabolic health, and fertility is discussed only when it matters to you.",
  },
  {
    question: "Does PCOS mean I cannot get pregnant, and can it be managed long term?",
    answer:
      "No. While PCOS can delay ovulation, many women conceive naturally or with medical guidance. Although there is no single permanent cure, steady nutrition, regular activity, blood-sugar and cholesterol monitoring, and medical treatment manage symptoms effectively.",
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
        name: "PCOS & PCOD Consultations in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: [
          { "@id": `${SITE_URL}${PAGE_PATH}#service` },
          {
            "@type": "MedicalCondition",
            name: "Polycystic ovary syndrome",
            alternateName: ["PCOS", "PCOD", "Polycystic ovarian disease"],
          },
        ],
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "PCOS and Metabolic Health Care",
        serviceType: [
          "PCOS consultation",
          "Irregular periods assessment",
          "Metabolic health assessment",
          "PCOS nutrition counselling",
          "Acne and hair growth consultation",
        ],
        provider: { "@id": CLINIC_ID },
        employee: [
          clinicianRef("dr-surbhi-sinha", "Dr. Surbhi Sinha"),
          clinicianRef("dr-smitha-ap", "Dr. Smitha A.P"),
          clinicianRef("priyanka-savina", "Priyanka Savina"),
          clinicianRef("dr-nivetha", "Dr. Nivetha"),
        ],
        areaServed: {
          "@type": "City",
          name: clinic.city,
          containsPlace: { "@type": "Place", name: clinic.locality },
        },
      },
      faqNode(PAGE_PATH, PCOS_FAQS),
      breadcrumbNode(PAGE_PATH, "PCOS Clinic"),
    ],
  };
}

export default function PcosPage() {
  const jsonLd = generateStructuredData();

  return (
    <main className={styles.pageRoot}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <ServiceBand>
        <ServiceHero
          image={{
            src: "/images/services/pages/pcos-multidisciplinary-care-indiranagar.webp",
            alt: "Integrated PCOS and metabolic care with cycle tracking, nutrition, and movement",
          }}
          headingId="pcos-hero-heading"
          title="PCOS and metabolic health care in Indiranagar"
          lead="Care for irregular periods, acne, hair growth, weight and metabolic health, with a gynaecologist, nutritionist and dermatologist in one clinic on 13th Main Road, Indiranagar, whether or not you are planning a pregnancy."
          primaryCta={{ label: "Book a PCOS consultation", href: "/book" }}
          secondaryCta={{ label: "Call the clinic", href: `tel:${clinic.telephone}` }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="pcos-specialists-heading"
        heading="Book a PCOS consultation"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          { bookingId: 1, tag: "Gynaecology", focus: ["PCOS", "Irregular periods"], profileHref: "/doctors/dr-surbhi-sinha" },
          { bookingId: 2, tag: "Gynaecology", focus: ["Hormonal health", "Menstrual health"], profileHref: "/doctors/dr-smitha-ap" },
          { bookingId: 3, tag: "Nutrition", focus: ["PCOS diet", "Weight and metabolism"], profileHref: "/doctors/priyanka-savina" },
          { bookingId: 8, tag: "Dermatology", focus: ["Acne", "Hair growth and hair thinning"], profileHref: "/doctors/dr-nivetha" },
        ]}
      />

      <ServiceConditions
        headingId="pcos-conditions-heading"
        heading="PCOS concerns we look at"
        conditions={[
          "Acne along the jaw and chin",
          "Difficulty getting pregnant",
          "Extra facial or body hair",
          "Hair thinning",
          "Heavy periods after long gaps",
          "Insulin resistance and blood sugar",
          "Irregular or missed periods",
          "Low mood and anxiety",
          "Raised cholesterol",
          "Sleep problems and tiredness",
          "Teen PCOS concerns",
          "Weight changes",
        ]}
        cta={{ label: "Book a PCOS consultation", href: "/book" }}
      />

      <ServiceFit
        headingId="pcos-fit-heading"
        heading="Our PCOS care is right for you if you have"
        items={[
          { icon: "cycle", label: "Periods that are irregular, far apart or have stopped" },
          { icon: "mind", label: "Acne, extra hair growth or hair thinning that worries you" },
          { icon: "monitor", label: "Weight changes, tiredness or concerns about blood sugar" },
          { icon: "conversation", label: "A PCOS diagnosis and questions no one has had time to answer" },
        ]}
      />

      <ServiceFaq
        headingId="pcos-faq-heading"
        heading="Frequently asked questions"
        items={PCOS_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="pcos-ask-heading"
        heading="Still have questions?"
        note="Message our care team on WhatsApp, or read answers to common questions."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20PCOS%20care.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceClosing
        headingId="pcos-closing-heading"
        heading="PCOS care in Indiranagar, planned around your goals."
        primary={{ label: "Book a PCOS consultation", href: "/book" }}
        secondary={{ label: "Meet our doctors", href: "/doctors" }}
      />
    </main>
  );
}
