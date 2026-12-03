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
 * Pelvic Floor Physiotherapy & Recovery — /services/pelvic-floor-physiotherapy.
 *
 * The locked service-page template (color.md) with women's physiotherapy
 * content. Replaces the thin /clinics/pelvic-health page, which now
 * redirects here (next.config.ts) so the two never compete in search.
 *
 * SEO / AEO / GEO (review of 12 Oct 2026):
 *   - Local results for pelvic physiotherapy in Indiranagar are a single
 *     doctor profile at Motherhood Hospital Indiranagar (keyword-dense FAQs,
 *     no condition content), Gunasheela's "Vaginismus Treatment in
 *     Bangalore" (~800 words, no named clinician credentials, no sources,
 *     IVF branding in the title), Manipal and Aster physiotherapist profiles
 *     and blog posts. No page covers women's pelvic physiotherapy as a whole,
 *     explains consent for internal assessment, or answers with evidence.
 *   - Google Search Central: people-first, accurate health content with a
 *     visible, qualified author; no preferred length; AI Overviews need only
 *     indexable text that the structured data mirrors (FAQ rich results were
 *     retired on 7 May 2026).
 *   - So: plain-language condition names next to the clinical ones (what
 *     women type and what doctors say), answer-first FAQs citing Cochrane
 *     and NICE, the physiotherapist's real credentials, and one natural
 *     statement of the locality.
 *
 * Content rules applied to the supplied brief:
 *   - no testimonials, star ratings or "Verified Patient" quotes, and no
 *     claims about other clinics (NMC notice, 06.10.2026)
 *   - the "93% within 8 to 10 sessions" and "over 85%" figures are not
 *     traceable to a source; the Cochrane review's own result is used
 *   - the brief's address (2nd floor, 560061), parking, valet, metro time,
 *     second phone number, mystree.org domain and "Ex-AIIMS" are not
 *     confirmed; the repository's details are used
 *   - Dr. Jasmine Flora's credentials, years and quote come from
 *     lib/doctors.ts (MPT OBG physiotherapy, lactation counsellor, 21 years
 *     overall, 9 specialist); she is marked up as a Person, not a Physician
 *   - the priced pathways (₹600 intake, session packages) are not built: no
 *     physiotherapy package is in the clinic's package list
 *   - "private therapy suites" is softened to private one-to-one sessions
 */

const PAGE_PATH = "/services/pelvic-floor-physiotherapy";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "Pelvic Floor Physiotherapy in Indiranagar",
  description:
    "Women's pelvic floor physiotherapy in Indiranagar, Bengaluru for leaks, vaginismus, painful sex, diastasis recti, C-section recovery & pregnancy pain.",
  alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  openGraph: {
    title: "Pelvic Floor Physiotherapy for Women in Indiranagar, Bengaluru | MyStree",
    description:
      "Private physiotherapy for leaks, pelvic pain, vaginismus and recovery after birth, alongside our gynaecologists.",
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
};

/*
 * Four high-intent pelvic floor physiotherapy FAQs (NICE NG210, Cochrane,
 * postnatal recovery & Indiranagar booking) with strict JSON-LD parity.
 */
const PHYSIO_FAQS = [
  {
    question: "What happens at my first pelvic floor physiotherapy appointment in Indiranagar?",
    answer:
      "You can book directly without a referral at our 13th Main Road clinic. Dr. Jasmine Flora starts in a private room with your symptoms, bladder, bowel and birth history, then assesses your posture, breathing and tummy muscles; any internal check is optional, explained first and done only with your consent.",
  },
  {
    question: "Are Kegel exercises right for everyone, or can they worsen pelvic pain?",
    answer:
      "No. Kegels help when pelvic floor muscles are weak, but if your pelvic floor is overly tight (common with pelvic pain, painful sex or vaginismus), extra squeezing can worsen symptoms. Those muscles first need guided relaxation, which is why an assessment precedes any exercise plan.",
  },
  {
    question: "Can physiotherapy treat urine leakage or vaginismus without surgery?",
    answer:
      "Supervised pelvic floor muscle training is NICE's recommended first treatment for stress urine leakage before surgery is considered. For vaginismus, gentle pacing, breathing, hands-on release of tight muscles and gradual dilator work help most women progress to comfortable intimacy and exams.",
  },
  {
    question: "When can I exercise after childbirth, and does it help diastasis recti or pregnancy pelvic pain?",
    answer:
      "Gentle breathing, walking and pelvic floor exercises can start within days if comfortable, with a postnatal core check at six weeks and high-impact exercise generally from three months onward. Physiotherapy also trains deep core load management for diastasis recti and relieves pregnancy pelvic girdle pain.",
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
        name: "Pelvic Floor Physiotherapy for Women in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: [
          { "@id": `${SITE_URL}${PAGE_PATH}#service` },
          { "@type": "MedicalCondition", name: "Urinary incontinence" },
          { "@type": "MedicalCondition", name: "Vaginismus" },
          { "@type": "MedicalCondition", name: "Diastasis recti" },
          { "@type": "MedicalCondition", name: "Pelvic girdle pain" },
        ],
        reviewedBy: clinicianRef("dr-jasmine-flora", "Dr. Jasmine Flora"),
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Pelvic Floor Physiotherapy and Women's Recovery",
        serviceType: [
          "Pelvic floor assessment",
          "Pelvic floor muscle training",
          "Bladder training",
          "Vaginismus and painful sex physiotherapy",
          "Diastasis recti rehabilitation",
          "C-section and episiotomy scar rehabilitation",
          "Pregnancy pelvic girdle pain physiotherapy",
          "Postnatal core and return-to-exercise rehabilitation",
          "Pelvic organ prolapse physiotherapy",
        ],
        provider: { "@id": CLINIC_ID },
        employee: [
          clinicianRef("dr-jasmine-flora", "Dr. Jasmine Flora"),
          clinicianRef("dr-smitha-ap", "Dr. Smitha A.P"),
          clinicianRef("dr-surbhi-sinha", "Dr. Surbhi Sinha"),
        ],
        areaServed: {
          "@type": "City",
          name: clinic.city,
          containsPlace: { "@type": "Place", name: clinic.locality },
        },
      },
      faqNode(PAGE_PATH, PHYSIO_FAQS),
      breadcrumbNode(PAGE_PATH, "Pelvic Floor Physiotherapy"),
    ],
  };
}

export default function PelvicFloorPhysiotherapyPage() {
  const jsonLd = generateStructuredData();

  return (
    <main className={styles.pageRoot}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <ServiceBand>
        <ServiceHero
          image={{ src: "/images/services/pages/pelvic-floor-physiotherapy-indiranagar-bengaluru.webp", alt: "A physiotherapist guides a patient through a breathing exercise on a treatment table" }}
          headingId="physio-hero-heading"
          title="Pelvic floor physiotherapy for women in Indiranagar"
          lead="Private physiotherapy for bladder leaks, pelvic pain, vaginismus, diastasis recti and recovery after birth, working alongside our gynaecologists on 13th Main Road, Indiranagar."
          primaryCta={{ label: "Book a pelvic health assessment", href: "/book" }}
          secondaryCta={{ label: "Call the clinic", href: "tel:+916366573772" }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="physio-specialists-heading"
        heading="Book with our pelvic floor physiotherapist"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          {
            bookingId: 7,
            tag: "Pelvic physiotherapy",
            focus: ["Vaginismus and pelvic pain", "Leaks and postnatal recovery"],
            profileHref: "/doctors/dr-jasmine-flora",
          },
        ]}
      />

      <ServiceConditions
        headingId="physio-conditions-heading"
        heading="What pelvic floor physiotherapy helps with"
        conditions={[
          "Back pain and core weakness after birth",
          "Bladder leaks when you cough, sneeze or run",
          "C-section and episiotomy scar pain",
          "Diastasis recti (tummy gap after pregnancy)",
          "Feeling of heaviness or mild prolapse",
          "Overactive bladder and sudden urgency",
          "Painful sex (dyspareunia)",
          "Pelvic pain and a tight pelvic floor",
          "Pubic bone and pelvic girdle pain in pregnancy",
          "Sciatica and SI joint pain in pregnancy",
          "Tailbone pain (coccydynia)",
          "Vaginismus",
        ]}
        cta={{ label: "Book a pelvic health assessment", href: "/book" }}
      />

      <ServiceFit
        headingId="physio-fit-heading"
        heading="Pelvic floor physiotherapy is right for you if you"
        items={[
          { icon: "seedling", label: "Had a baby, by normal delivery or C-section, and your core or back still feels weak" },
          { icon: "conversation", label: "Feel pain or tightness with sex, tampons or a gynaecological examination" },
          { icon: "monitor", label: "Leak when you laugh, sneeze or exercise, or rush to reach the toilet" },
          { icon: "pregnancy", label: "Are pregnant and have pubic bone, hip or lower back pain" },
        ]}
      />

      <ServiceFaq
        headingId="physio-faq-heading"
        heading="Frequently asked questions"
        items={PHYSIO_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="physio-ask-heading"
        heading="Not sure if physiotherapy is right for you?"
        note="Message our care team on WhatsApp in confidence, or read answers to common questions."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20pelvic%20floor%20physiotherapy.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceClosing
        headingId="physio-closing-heading"
        heading="Pelvic floor physiotherapy at our Indiranagar clinic."
        primary={{ label: "Book a pelvic health assessment", href: "/book" }}
        secondary={{ label: "Meet our team", href: "/doctors" }}
      />
    </main>
  );
}
