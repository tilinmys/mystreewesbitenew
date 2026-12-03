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
 * Dermatology & Skin Care — /services/dermatology.
 *
 * The locked service-page template (color.md) with dermatology content. The
 * route is the previous my-stree.com URL, so the page keeps any ranking and
 * links that address already has.
 *
 * Clinician: Dr. Nivetha, MBBS, MD (DVL), dermatologist at the 13th Main
 * Road clinic, booking ID 8 in the live booking system (in clinic and
 * online). Her experience and bio are empty there, so the page states only
 * her degree. She has no profile page yet.
 *
 * Content rules applied to the supplied brief:
 *   - no testimonials ("Divya K."), no "89% clearance" figure, no ratings
 *     (NMC notice, 06.10.2026; the figure has no source)
 *   - no claims against named or unnamed competitors ("skin chains on 100
 *     Feet Road", Oliva, Kaya, Kosmoderma, Cutis)
 *   - procedures not on record are not offered (PRP, mesotherapy,
 *     microneedling, medical peels, peptide serums, trichoscopy as a
 *     named service); the page says the dermatologist will discuss
 *     procedures where they would help
 *   - the brief's address (2nd floor, 560061), second phone number,
 *     mystree.org domain and map coordinates are not used; the repository's
 *     are (lib/clinic.ts, lib/service-schema.ts)
 *   - medicines are named only where safety requires it (pregnancy)
 *   - no "best", "leading" or similar wording (Google Ads review, Oct 2026)
 */

const PAGE_PATH = "/services/dermatology";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "Dermatologist for Women in Indiranagar, Bengaluru",
  description:
    "Women's dermatology in Indiranagar, Bengaluru: hormonal and PCOS acne, postpartum hair fall, melasma, pregnancy-safe skin and scalp care.",
  alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  openGraph: {
    title: "Dermatologist for Women in Indiranagar, Bengaluru | MyStree",
    description:
      "Skin and hair care that looks at hormones, pregnancy and nutrition too, with a dermatologist who works alongside our gynaecologists.",
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
};

/*
 * Local questions: what women ask before booking a dermatologist in
 * Indiranagar. Repository and booking-system facts only.
 */
/*
 * Four high-intent dermatology FAQs (hormonal skin, postpartum hair fall,
 * pregnancy-safe care, and coordinated clinic workflow).
 */
const DERMATOLOGY_FAQS = [
  {
    question: "What happens at my first dermatology visit in Indiranagar, and can I see a gynaecologist too?",
    answer:
      "At our 13th Main Road clinic, Dr. Nivetha examines your skin, scalp or hair and asks about your cycle, products and pregnancy plans; please bring recent blood reports or photos of skincare products you use. When PCOS or thyroid issues are involved, she coordinates directly with our gynaecologists and nutritionist.",
  },
  {
    question: "Can PCOS cause acne and facial hair, and will I need blood tests?",
    answer:
      "Yes. Elevated androgens in PCOS often drive jawline or chin acne and unwanted facial hair. Blood tests for hormones, thyroid function, iron stores or vitamin D are suggested only when your history points to an internal cause, and acne treatment works best alongside PCOS care.",
  },
  {
    question: "Why am I losing so much hair after having a baby, and when is hair fall abnormal?",
    answer:
      "Losing 50 to 100 hairs a day is normal, and heavier shedding two to four months after birth is common postpartum telogen effluvium that usually settles within 6 to 12 months. See a dermatologist if shedding stays heavy longer, or if you notice widening partings or bald patches.",
  },
  {
    question: "Which skin and melasma treatments are safe during pregnancy or breastfeeding?",
    answer:
      "Always tell your dermatologist if you are pregnant, trying to conceive or breastfeeding, as some acne creams and tablets must be avoided. Melasma responds well to daily broad-spectrum sunscreen (SPF 30+) reapplied through the day alongside pregnancy-safe medical guidance.",
  },
] as const;

const DERMATOLOGY_READING_SLUGS = [] as const;

function generateStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      clinicNode(),
      {
        "@type": "MedicalWebPage",
        "@id": `${SITE_URL}${PAGE_PATH}#page`,
        url: `${SITE_URL}${PAGE_PATH}`,
        name: "Dermatologist for Women in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: [
          { "@id": `${SITE_URL}${PAGE_PATH}#service` },
          { "@type": "MedicalCondition", name: "Acne vulgaris" },
          { "@type": "MedicalCondition", name: "Telogen effluvium" },
          { "@type": "MedicalCondition", name: "Melasma" },
          { "@type": "MedicalCondition", name: "Hirsutism" },
        ],
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Dermatology and Skin Care for Women",
        serviceType: [
          "Dermatology consultation",
          "Hormonal and PCOS acne care",
          "Hair loss and postpartum hair fall care",
          "Melasma and pigmentation care",
          "Pregnancy and breastfeeding skin care",
          "Eczema, fungal infection and scalp care",
          "Genital skin conditions",
        ],
        medicalSpecialty: "Dermatology",
        provider: { "@id": CLINIC_ID },
        employee: [
          { "@type": "Person", name: "Dr. Nivetha", jobTitle: "Dermatologist", hasCredential: "MBBS, MD (DVL)" },
          clinicianRef("dr-surbhi-sinha", "Dr. Surbhi Sinha"),
          clinicianRef("priyanka-savina", "Priyanka Savina"),
        ],
        areaServed: {
          "@type": "City",
          name: clinic.city,
          containsPlace: { "@type": "Place", name: clinic.locality },
        },
      },
      faqNode(PAGE_PATH, DERMATOLOGY_FAQS),
      breadcrumbNode(PAGE_PATH, "Dermatology"),
    ],
  };
}

export default async function DermatologyPage() {
  const reading = await getArticles(DERMATOLOGY_READING_SLUGS);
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
          image={{ src: "/images/services/pages/hormonal-acne-dermatology-indiranagar-bengaluru.webp", alt: "A woman examines acne along her jaw in a bathroom mirror" }}
          headingId="dermatology-hero-heading"
          title="Dermatology and skin care for women in Indiranagar"
          lead="Care for acne, hair fall, pigmentation and skin changes in pregnancy and menopause, with a dermatologist who works alongside our gynaecologists and nutritionist on 13th Main Road, Indiranagar."
          primaryCta={{ label: "Book a skin consultation", href: "/book" }}
          secondaryCta={{ label: "Call the clinic", href: "tel:+916366573772" }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="dermatology-specialists-heading"
        heading="Book with our dermatologist and nutritionist"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          {
            bookingId: 3,
            tag: "Nutrition",
            focus: ["PCOS diet", "Hair and skin nutrition"],
            profileHref: "/doctors/priyanka-savina",
          },
          {
            bookingId: 8,
            tag: "Dermatology",
            focus: ["Acne and pigmentation", "Hair and scalp"],
            profileHref: "/doctors/dr-nivetha",
          },
        ]}
      />

      <ServiceConditions
        headingId="dermatology-conditions-heading"
        heading="Skin and hair concerns we care for"
        conditions={[
          "Acne along the jaw and chin",
          "Dandruff and scalp conditions",
          "Eczema and dry, itchy skin",
          "Excess facial or body hair",
          "Fungal skin infections",
          "Genital skin conditions",
          "Hair fall after delivery",
          "Hair thinning and hair loss",
          "Hives and skin allergies",
          "Melasma and dark patches",
          "Skin changes in pregnancy",
          "Teenage acne",
        ]}
        cta={{ label: "Book a skin consultation", href: "/book" }}
      />

      <ServiceFit
        headingId="dermatology-fit-heading"
        heading="Our dermatology care is right for you if you have"
        items={[
          { icon: "ovary", label: "Acne, excess hair or hair thinning with irregular periods or PCOS" },
          { icon: "pregnancy", label: "Skin or hair changes in pregnancy, after birth or while breastfeeding" },
          { icon: "cycle", label: "Breakouts that flare every month before your period" },
          { icon: "conversation", label: "Tried many products and want a plan that explains why" },
        ]}
      />

      <ServiceFaq
        headingId="dermatology-faq-heading"
        heading="Frequently asked questions"
        items={DERMATOLOGY_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="dermatology-ask-heading"
        heading="Still have questions?"
        note="Message our care team on WhatsApp, or read answers to common questions."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20dermatology.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceReading
        headingId="dermatology-reading-heading"
        heading="Reading from our doctors"
        articles={reading}
        allLink={{ label: "All articles", href: "/blog" }}
        authorProfiles={authorProfiles}
      />

      <ServiceClosing
        headingId="dermatology-closing-heading"
        heading="Skin care that looks beneath the surface."
        primary={{ label: "Book a skin consultation", href: "/book" }}
        secondary={{ label: "Meet our doctors", href: "/doctors" }}
      />
    </main>
  );
}
