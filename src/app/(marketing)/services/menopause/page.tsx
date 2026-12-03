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
 * Menopause & Midlife Clinic — /services/menopause.
 *
 * The locked service-page template (color.md) with menopause content.
 *
 * SEO / AEO / GEO (competitor review, 12 Oct 2026): the Bengaluru pages
 * ranking for "menopause clinic Bangalore" (Manipal's per-branch menopause
 * clinic pages, Apollo's menopause listing) carry ~200 words of body copy,
 * no FAQs, no symptom list and no named clinicians. This page answers the
 * questions women actually search (perimenopause signs, HRT safety, tests,
 * bone health, early menopause) in short answer-first paragraphs, marks
 * them up as FAQPage, names the clinicians with Person references, and
 * ties the service to Indiranagar and neighbouring localities.
 *
 * Content rules applied to the supplied brief:
 *   - no patient testimonials, star ratings, review counts or "Verified
 *     Expert" badges (NMC notice, 06.10.2026); no "best" claims
 *   - fees and qualifications come from the booking system and doctor
 *     records via the specialist cards, not the brief (the brief's
 *     qualifications for Dr. Smitha A.P differ from lib/doctors.ts)
 *   - the opening quote is Dr. Surbhi Sinha's own words from lib/doctors.ts
 *   - the brief's WhatsApp "menopause community" is not presented as a
 *     group: its existence is not recorded in the repository
 *   - clinical answers follow the Indian Menopause Society, IMS/NAMS
 *     hormone therapy statements and NICE NG23 (2024)
 */

const PAGE_PATH = "/services/menopause";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "Menopause & Perimenopause Care, Indiranagar",
  description:
    "Menopause & perimenopause care in Indiranagar: hot flushes, sleep, mood, hormone tests and bone health with gynaecologists, nutrition & pelvic physio.",
  alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  openGraph: {
    title: "Menopause & Perimenopause Clinic in Indiranagar, Bengaluru | MyStree",
    description:
      "Menopause care: symptoms, treatment options, bone and heart health, nutrition and pelvic health in one clinic.",
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
};

/*
 * Four high-intent local and clinical menopause FAQs (Indian Menopause Society,
 * NICE NG23, FSRH) with strict JSON-LD parity.
 */
const MENOPAUSE_FAQS = [
  {
    question: "What happens at a menopause consultation in Indiranagar, and do I need tests first?",
    answer:
      "Your gynaecologist reviews your periods, hot flushes, sleep, mood, blood pressure, weight and family history at our 13th Main Road clinic, alongside nutrition and pelvic physiotherapy support if needed. Bring any recent thyroid, sugar, vitamin D, mammogram or DEXA reports; blood tests are only ordered if needed.",
  },
  {
    question: "What is the average age of menopause in India, and what are early perimenopause signs?",
    answer:
      "Menopause (12 consecutive months without a period) occurs at an average age of 46 to 47 in Indian women. Perimenopause often starts in the 40s with irregular or heavier cycles, hot flushes, night sweats, disrupted sleep, mood shifts, brain fog, joint aches and vaginal dryness.",
  },
  {
    question: "What hormonal and non-hormonal treatments help menopause symptoms?",
    answer:
      "Options range from nutrition, regular strength exercise, CBT and local vaginal moisturisers or pelvic floor physiotherapy to hormonal or non-hormonal medicines. Your gynaecologist weighs the benefits and risks against your age, health and family history before recommending a plan.",
  },
  {
    question: "When should I get a bone density (DEXA) scan, and which symptoms need urgent care?",
    answer:
      "A DEXA scan is recommended from age 65, or earlier with risk factors such as early menopause, low body weight, steroid use or fracture history. Seek prompt evaluation for any vaginal bleeding 12 months after your last period or a new breast lump; continue contraception for 1 to 2 years after periods stop.",
  },
] as const;

const MENOPAUSE_READING_SLUGS = ["perimenopause-symptoms-age-40"] as const;

function generateStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      clinicNode(),
      {
        "@type": "MedicalWebPage",
        "@id": `${SITE_URL}${PAGE_PATH}#page`,
        url: `${SITE_URL}${PAGE_PATH}`,
        name: "Menopause & Perimenopause Clinic in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: [
          { "@id": `${SITE_URL}${PAGE_PATH}#service` },
          { "@type": "MedicalCondition", name: "Menopause", alternateName: ["Perimenopause", "Climacteric"] },
        ],
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Menopause and Perimenopause Care",
        serviceType: [
          "Menopause consultation",
          "Perimenopause care",
          "Menopause care consultation",
          "Care for hot flushes and night sweats",
          "Hormone and thyroid evaluation",
          "Bone health and osteoporosis screening",
          "Genitourinary syndrome of menopause care",
          "Menopause nutrition and weight management",
          "Pelvic floor physiotherapy",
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
      faqNode(PAGE_PATH, MENOPAUSE_FAQS),
      breadcrumbNode(PAGE_PATH, "Menopause Clinic"),
    ],
  };
}

export default async function MenopausePage() {
  const reading = await getArticles(MENOPAUSE_READING_SLUGS);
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
          image={{ src: "/images/services/pages/menopause-consultation-indiranagar-bengaluru.webp", alt: "A woman in her fifties describes her symptoms during a consultation" }}
          headingId="menopause-hero-heading"
          title="Menopause and perimenopause care in Indiranagar"
          lead="Menopause care for hot flushes, sleep, mood and bone health, with gynaecologists, nutrition and pelvic physiotherapy in one clinic on 13th Main Road, Indiranagar."
          primaryCta={{ label: "Book a menopause consultation", href: "/book" }}
          secondaryCta={{ label: "Call the clinic", href: "tel:+916366573772" }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="menopause-specialists-heading"
        heading="Book a menopause consultation"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          {
            bookingId: 2,
            tag: "Gynaecology",
            focus: ["Menopause care", "Bone health"],
            profileHref: "/doctors/dr-smitha-ap",
          },
          {
            bookingId: 1,
            tag: "Hormonal health",
            focus: ["Perimenopause", "Early menopause"],
            profileHref: "/doctors/dr-surbhi-sinha",
          },
          {
            bookingId: 3,
            tag: "Nutrition",
            focus: ["Menopause diet", "Weight and metabolism"],
            profileHref: "/doctors/priyanka-savina",
          },
          {
            bookingId: 7,
            tag: "Pelvic physiotherapy",
            focus: ["Pelvic floor", "Bladder health"],
            profileHref: "/doctors/dr-jasmine-flora",
          },
        ]}
      />

      <ServiceConditions
        headingId="menopause-conditions-heading"
        heading="Menopause concerns we care for"
        conditions={[
          "Bladder leaks and urgency",
          "Brain fog and poor concentration",
          "Early and premature menopause",
          "Heavy or irregular periods in perimenopause",
          "Hot flushes and night sweats",
          "Joint pain and muscle aches",
          "Low libido and painful sex",
          "Mood changes and anxiety",
          "Osteoporosis and bone health",
          "Sleep problems",
          "Vaginal dryness",
          "Weight gain and metabolic changes",
        ]}
        cta={{ label: "Book a menopause consultation", href: "/book" }}
      />

      <ServiceFit
        headingId="menopause-fit-heading"
        heading="Our menopause care is right for you if you have"
        items={[
          { icon: "cycle", label: "Periods that have become irregular, heavier or stopped, with new symptoms" },
          { icon: "mind", label: "Hot flushes, night sweats, poor sleep, low mood or brain fog" },
          { icon: "conversation", label: "Questions about treatment options that need a proper conversation, not a quick yes or no" },
          { icon: "monitor", label: "Concerns about bone, heart, weight or pelvic health after menopause" },
        ]}
      />

      <ServiceFaq
        headingId="menopause-faq-heading"
        heading="Frequently asked questions"
        items={MENOPAUSE_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="menopause-ask-heading"
        heading="Still have questions?"
        note="Message our care team on WhatsApp, or read answers to common questions."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20menopause%20care.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceReading
        headingId="menopause-reading-heading"
        heading="Reading on menopause from our doctors"
        articles={reading}
        allLink={{ label: "All articles", href: "/blog" }}
        authorProfiles={authorProfiles}
      />

      <ServiceClosing
        headingId="menopause-closing-heading"
        heading="Menopause care in Indiranagar with time for every question."
        primary={{ label: "Book a menopause consultation", href: "/book" }}
        secondary={{ label: "Meet our doctors", href: "/doctors" }}
      />
    </main>
  );
}
