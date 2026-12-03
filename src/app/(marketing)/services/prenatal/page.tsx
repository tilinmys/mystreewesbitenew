import type { Metadata } from "next";

import { ServiceAsk } from "@/components/services/service-ask";
import { ServiceBand } from "@/components/services/service-band";
import { ServiceClosing } from "@/components/services/service-closing";
import { ServiceConditions } from "@/components/services/service-conditions";
import { ServiceFaq } from "@/components/services/service-faq";
import { ServiceFit } from "@/components/services/service-fit";
import { ServiceHero } from "@/components/services/service-hero";
import { ServiceReading } from "@/components/services/service-reading";
import { ServiceSpecialists } from "@/components/services/service-specialists";
import styles from "@/components/services/service-page.module.css";
import { getArticles } from "@/lib/cms";
import { SITE_URL, clinic } from "@/lib/clinic";
import { getDoctors } from "@/lib/doctors-repository";
import { CLINIC_ID, breadcrumbNode, clinicNode, clinicianRef, faqNode } from "@/lib/service-schema";

/*
 * Pre-Natal & High-Risk Pregnancy Clinic — /services/prenatal.
 *
 * The locked service-page template (color.md) with pregnancy content. The
 * route is kept: the navbar, footer and sitemap already link it. The
 * previous design of this page is retired; its components in
 * components/prenatal/ are no longer used by any route.
 *
 * Content rules applied to the supplied brief:
 *   - no "98% report reduced anxiety" figure, no patient testimonials or
 *     star ratings, no comparison with other clinics' appointment lengths
 *     (NMC notice, 06.10.2026); the opening quote is Dr. Smitha A.P's own
 *     words from her record in lib/doctors.ts
 *   - named partner hospitals and "admission privileges" are not stated:
 *     the repository records only that delivery is planned at a tertiary
 *     hospital in Bengaluru; the brief also names competitor hospitals
 *   - no in-clinic NST or emergency-desk claims; urgent symptoms are sent to
 *     the nearest hospital emergency department, which is the safe advice
 *   - fees and consultation length come from the booking system via the
 *     specialist cards, not the brief (visits are 15 minutes, confirmed 17 Nov 2026)
 *   - address and contact details are the repository's; the brief's second
 *     floor, 560061, parking, valet and metro distance are not confirmed
 *   - the pricing pathways are not built: no prenatal package is in the
 *     clinic's package list, so section 09 is skipped
 */

const PAGE_PATH = "/services/prenatal";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "Pregnancy & High-Risk Care in Indiranagar",
  description:
    "Antenatal & high-risk pregnancy care in Indiranagar, Bengaluru: senior obstetricians, NT & anomaly scans, gestational diabetes, nutrition & delivery planning.",
  alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  openGraph: {
    title: "Pregnancy & High-Risk Pregnancy Care in Indiranagar, Bengaluru | MyStree",
    description:
      "Antenatal care from the first scan to delivery planning, with obstetrics, nutrition and pelvic physiotherapy in one clinic.",
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
};

/*
 * Four high-intent antenatal, high-risk, scan schedule & safety FAQs with
 * strict JSON-LD parity.
 */
const PRENATAL_FAQS = [
  {
    question: "How does pregnancy care and hospital delivery work at MyStree in Indiranagar?",
    answer:
      "Antenatal consultations, high-risk pregnancy care led by Dr. Smitha A.P, nutrition support with Priyanka Savina and pregnancy physiotherapy with Dr. Jasmine Flora take place at our 13th Main Road clinic. Birth takes place in a Bengaluru hospital planned well before your due date to suit your medical needs.",
  },
  {
    question: "When are the NT scan, anomaly scan and gestational diabetes test done?",
    answer:
      "The NT scan is done between 11 weeks and 13 weeks 6 days, the detailed anomaly (level II/TIFFA) scan at 18 to 20 weeks, and India's 75 g oral glucose tolerance test at the first antenatal visit and again at 24 to 28 weeks. Foetal sex determination is prohibited by law in India and is never done.",
  },
  {
    question: "How often are prenatal check-ups scheduled, and do you support VBAC or pregnancy after 35?",
    answer:
      "Routine visits are typically monthly until 28 weeks, every two weeks until 36 weeks and weekly until birth, with closer monitoring for maternal age 35+, twins, diabetes, blood pressure or prior loss. Many women with one previous caesarean can discuss VBAC based on scar type and current pregnancy findings.",
  },
  {
    question: "Which pregnancy symptoms require urgent hospital emergency care?",
    answer:
      "Go straight to the nearest hospital emergency department for heavy bleeding, fluid leaking, a severe headache or blurred vision, sudden swelling of face or hands, severe abdominal pain, fever, fits or reduced baby movements rather than waiting for your clinic visit.",
  },
] as const;

const PRENATAL_READING_SLUGS = ["pregnancy-after-35-prepare-dont-panic", "birth-doula-guide-bangalore"] as const;

function generateStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      clinicNode(),
      {
        "@type": "MedicalWebPage",
        "@id": `${SITE_URL}${PAGE_PATH}#page`,
        url: `${SITE_URL}${PAGE_PATH}`,
        name: "Pregnancy & High-Risk Pregnancy Care in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: { "@id": `${SITE_URL}${PAGE_PATH}#service` },
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Antenatal and High-Risk Pregnancy Care",
        serviceType: [
          "Antenatal consultation",
          "High-risk pregnancy care",
          "Early pregnancy and viability assessment",
          "NT and anomaly scan planning",
          "Gestational diabetes care",
          "Pregnancy blood pressure and thyroid care",
          "Pregnancy nutrition",
          "Pregnancy pelvic physiotherapy",
          "Delivery planning",
        ],
        provider: { "@id": CLINIC_ID },
        employee: [
          clinicianRef("dr-smitha-ap", "Dr. Smitha A.P"),
          clinicianRef("dr-surbhi-sinha", "Dr. Surbhi Sinha"),
          clinicianRef("priyanka-savina", "Priyanka Savina"),
          clinicianRef("dr-jasmine-flora", "Dr. Jasmine Flora"),
        ],
        areaServed: {
          "@type": "City",
          name: clinic.city,
          containsPlace: { "@type": "Place", name: clinic.locality },
        },
      },
      faqNode(PAGE_PATH, PRENATAL_FAQS),
      breadcrumbNode(PAGE_PATH, "Pre-Natal Clinic"),
    ],
  };
}

export default async function PrenatalPage() {
  const reading = await getArticles(PRENATAL_READING_SLUGS);
  const jsonLd = generateStructuredData();
  // Bylines link to each author's profile.
  const authorProfiles = Object.fromEntries(
    (await getDoctors()).map((doctor) => [doctor.name, `/doctors/${doctor.slug}`]),
  );

  return (
    <main className={styles.pageRoot}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <ServiceBand>
        <ServiceHero
          image={{ src: "/images/services/pages/pregnancy-ultrasound-scan-indiranagar-bengaluru.webp", alt: "A pregnant woman and her husband watch the screen during an ultrasound" }}
          headingId="prenatal-hero-heading"
          title="Pregnancy and high-risk pregnancy care in Indiranagar"
          lead="Antenatal care from your first scan to delivery planning, with senior obstetricians, nutrition and pelvic physiotherapy in one clinic on 13th Main Road, Indiranagar."
          primaryCta={{ label: "Book a pregnancy consultation", href: "/book" }}
          secondaryCta={{ label: "Call the clinic", href: "tel:+916366573772" }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="prenatal-specialists-heading"
        heading="Book a pregnancy consultation"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          {
            bookingId: 2,
            tag: "High-risk obstetrics",
            focus: ["High-risk pregnancy", "Gestational diabetes"],
            profileHref: "/doctors/dr-smitha-ap",
          },
          {
            bookingId: 1,
            tag: "Obstetrics",
            focus: ["Early pregnancy", "Pregnancy loss"],
            profileHref: "/doctors/dr-surbhi-sinha",
          },
          {
            bookingId: 3,
            tag: "Nutrition",
            focus: ["Pregnancy nutrition", "Nutrition after birth"],
            profileHref: "/doctors/priyanka-savina",
          },
          {
            bookingId: 7,
            tag: "Pelvic physiotherapy",
            focus: ["Pelvic girdle pain", "Birth preparation"],
            profileHref: "/doctors/dr-jasmine-flora",
          },
        ]}
      />

      <ServiceConditions
        headingId="prenatal-conditions-heading"
        heading="Pregnancy conditions we care for"
        conditions={[
          "Antenatal and breastfeeding preparation",
          "Cervical insufficiency",
          "Fetal growth restriction",
          "Gestational diabetes",
          "High blood pressure and preeclampsia",
          "Pelvic girdle pain in pregnancy",
          "Pre-conception planning",
          "Pregnancy after 35",
          "Previous caesarean (VBAC counselling)",
          "Recurrent pregnancy loss",
          "Thyroid disorders in pregnancy",
          "Twin pregnancy",
        ]}
        cta={{ label: "Book a pregnancy consultation", href: "/book" }}
      />

      <ServiceFit
        headingId="prenatal-fit-heading"
        heading="Our pregnancy care is right for you if you have"
        items={[
          { icon: "monitor", label: "High blood pressure, diabetes, a thyroid condition or an IVF pregnancy" },
          { icon: "branch", label: "A previous miscarriage, preterm birth or difficult delivery" },
          { icon: "conversation", label: "Questions that need more than a rushed appointment" },
          { icon: "pregnancy", label: "A wish for physiotherapy and nutrition alongside your obstetric care" },
        ]}
      />

      <ServiceFaq
        headingId="prenatal-faq-heading"
        heading="Frequently asked questions"
        items={PRENATAL_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="prenatal-ask-heading"
        heading="Worried about a symptom right now?"
        note="Bleeding, severe pain in your tummy, fluid leaking, a severe headache or blurred vision, or your baby moving less than usual: go to the nearest hospital emergency department or call 112, and do not wait for an appointment. For anything else, message our care team on WhatsApp."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20pregnancy%20care.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceReading
        headingId="prenatal-reading-heading"
        heading="Reading on pregnancy from our doctors"
        articles={reading}
        allLink={{ label: "All articles", href: "/blog" }}
        authorProfiles={authorProfiles}
      />

      <ServiceClosing
        headingId="prenatal-closing-heading"
        heading="Pregnancy care in Indiranagar with time for every question."
        primary={{ label: "Book a pregnancy consultation", href: "/book" }}
        secondary={{ label: "Meet our doctors", href: "/doctors" }}
      />
    </main>
  );
}
