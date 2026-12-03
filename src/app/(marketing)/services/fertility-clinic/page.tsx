import type { Metadata } from "next";

import { ServiceAsk } from "@/components/services/service-ask";
import { ServicePackages } from "@/components/services/service-packages";
import { ServiceBand } from "@/components/services/service-band";
import { ServiceClosing } from "@/components/services/service-closing";
import { ServiceFaq } from "@/components/services/service-faq";
import { ServiceHero } from "@/components/services/service-hero";
import { ServiceSpecialists } from "@/components/services/service-specialists";
import styles from "@/components/services/service-page.module.css";
import { SITE_URL, clinic } from "@/lib/clinic";
import { CLINIC_ID, breadcrumbNode, clinicNode, clinicianRef, faqNode } from "@/lib/service-schema";

/*
 * Fertility consultations — /services/fertility-clinic.
 *
 * Compliance (Growthamp website review, 13 Nov 2026, item 1; ART Act 2021
 * s.15, 25, 27; NMC Guidelines on Ethical Advertising 8.1(i), (iii), (ix);
 * CCPA): until the clinic's ART registration is confirmed, this page
 *   - is not linked from the menu, the home page or any other page, is left
 *     out of the sitemap and llms.txt, and is set to noindex;
 *   - states factual consultation information only: no IUI, IVF, ICSI, egg
 *     freezing, donor programme, PGT or treatment package, no outcome or
 *     success figures, no unsourced statistics, no named medicines, no
 *     comparison with other clinics and no accreditation claim.
 * Restore ART content only after the registration certificate (clinic and,
 * where relevant, bank) is on file.
 */

const PAGE_PATH = "/services/fertility-clinic";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "Fertility Consultations in Indiranagar, Bengaluru",
  description:
    "Fertility consultations are available at the MyStree clinic on 13th Main Road, Indiranagar, Bengaluru. A doctor reviews both partners' health and test results and explains the next steps.",
  alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const QUESTIONS = [
  {
    question: "What happens at a first fertility consultation at MyStree in Indiranagar?",
    answer: `A first fertility consultation at our clinic on ${clinic.streetAddress} is a 15-minute visit where both partners are reviewed together. Your doctor goes through your medical history, cycle pattern and earlier reports, and advises a pelvic ultrasound or initial blood and semen tests if needed.`,
  },
  {
    question: "When should a couple see a doctor about delayed conception?",
    answer:
      "See a doctor after 12 months of regular unprotected sex without a pregnancy if the woman is under 35, or after 6 months if she is 35 or older. Go sooner if periods are irregular or absent, or if there is known PCOS, endometriosis, past pelvic surgery or semen concerns.",
  },
  {
    question: "What fertility tests are done for both partners?",
    answer:
      "Initial evaluation usually includes a pelvic ultrasound to assess the uterus and ovaries, an AMH ovarian reserve blood test, cycle-day hormone, thyroid and prolactin checks, tubal patency testing and a semen analysis for the male partner. Only tests suited to your history are advised.",
  },
  {
    question: "What does a low AMH level mean, and how much does a consultation cost?",
    answer:
      "A low AMH suggests fewer eggs remain for your age, but it does not measure egg quality or predict whether natural conception is possible. Exact consultation fees depend on the doctor you select and are shown clearly on the booking page before confirmation.",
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
        name: "Fertility Consultations in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: { "@id": `${SITE_URL}${PAGE_PATH}#service` },
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Fertility consultation",
        serviceType: ["Fertility consultation for both partners", "Pelvic ultrasound", "Hormone blood tests", "Semen analysis"],
        provider: { "@id": CLINIC_ID },
        employee: [
          clinicianRef("dr-surbhi-sinha", "Dr. Surbhi Sinha"),
          clinicianRef("dr-smitha-ap", "Dr. Smitha A.P"),
          clinicianRef("dr-raksha-m", "Dr. Raksha M"),
        ],
        areaServed: {
          "@type": "City",
          name: clinic.city,
          containsPlace: { "@type": "Place", name: clinic.locality },
        },
      },
      faqNode(PAGE_PATH, QUESTIONS),
      breadcrumbNode(PAGE_PATH, "Fertility consultations"),
    ],
  };
}

export default function FertilityClinicPage() {
  const jsonLd = generateStructuredData();
  const whatsapp = "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20a%20fertility%20consultation.";

  return (
    <main className={styles.pageRoot}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <ServiceBand>
        <ServiceHero
          image={{ src: "/images/services/pages/fertility-consultation-couple-indiranagar-bengaluru.webp", alt: "A couple asks questions during a consultation, holding a folder of past reports" }}
          headingId="fertility-hero-heading"
          title="Fertility consultations in Indiranagar"
          lead="Fertility consultations are available at our clinic on 13th Main Road, Indiranagar. A doctor reviews both partners' health and any earlier test results, and explains the next steps."
          primaryCta={{ label: "Book a consultation", href: "/book" }}
          secondaryCta={{ label: "WhatsApp the clinic", href: whatsapp, external: true }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="fertility-specialists-heading"
        heading="Book a consultation"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          { bookingId: 1, tag: "Obstetrics and gynaecology", focus: ["Fertility consultations", "Gynaecology"], profileHref: "/doctors/dr-surbhi-sinha" },
          { bookingId: 2, tag: "High-risk obstetrics", focus: ["Recurrent pregnancy loss", "High-risk pregnancy"], profileHref: "/doctors/dr-smitha-ap" },
          { bookingId: 15, tag: "Obstetrics and gynaecology", focus: ["Laparoscopic evaluation", "PCOS and cycle care"], profileHref: "/doctors/dr-raksha-m" },
        ]}
      />

      <ServiceFaq headingId="fertility-faq-heading" heading="Frequently asked questions" items={QUESTIONS} allLink={{ label: "See all FAQs", href: "/faqs" }} />

      <ServiceAsk
        headingId="fertility-ask-heading"
        heading="Still have questions?"
        note="Message the clinic on WhatsApp, or read answers to common questions."
        whatsapp={{ label: "WhatsApp the clinic", href: whatsapp }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServicePackages slugs={["care-journey-basic", "care-journey-bloom", "nutrition-care-3-months"]} />

      <ServiceClosing
        headingId="fertility-closing-heading"
        heading="Fertility consultations at our Indiranagar clinic."
        primary={{ label: "Book a consultation", href: "/book" }}
        secondary={{ label: "Meet our doctors", href: "/doctors" }}
      />
    </main>
  );
}
