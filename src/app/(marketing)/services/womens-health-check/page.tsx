import type { Metadata } from "next";
import { ServiceBand } from "@/components/services/service-band";
import { ServiceHero } from "@/components/services/service-hero";
import { ServiceClosing } from "@/components/services/service-closing";
import { ServiceConditions } from "@/components/services/service-conditions";
import { ServiceFaq } from "@/components/services/service-faq";
import { ServiceAsk } from "@/components/services/service-ask";
import { ServiceFit } from "@/components/services/service-fit";
import { ServiceReading } from "@/components/services/service-reading";
import { ServiceSpecialists } from "@/components/services/service-specialists";
import { getArticles } from "@/lib/cms";
import { SITE_URL, clinic } from "@/lib/clinic";
import { getDoctors } from "@/lib/doctors-repository";
import { CLINIC_ID, breadcrumbNode, clinicNode, clinicianRef, faqNode } from "@/lib/service-schema";
import styles from "@/components/services/service-page.module.css";

const PAGE_PATH = "/services/womens-health-check";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Women's Health Check & Pap Smear, Indiranagar",
  description:
    "Preventive women's health check-ups, cervical cancer screening (Pap smear and HPV testing as advised) and clinical breast exams in Indiranagar, Bengaluru.",
  alternates: {
    canonical: `${SITE_URL}${PAGE_PATH}`,
  },
  openGraph: {
    title: "Women's Health Check & Pap Smear in Indiranagar | MyStree",
    description:
      "Routine preventive gynaecology checks, Pap smear cervical screening and breast exams with a gynaecologist on 13th Main Road, Indiranagar.",
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
  twitter: {
    card: "summary_large_image",
    title: "Women's Health Check & Pap Smear in Indiranagar | MyStree",
    description:
      "Preventive gynaecology visits, Pap smear screening and clinical breast examinations in Indiranagar, Bengaluru.",
  },
};

/*
 * Four high-intent preventive health check & Pap smear FAQs with strict
 * JSON-LD parity.
 */
const HEALTH_CHECK_FAQS = [
  {
    question: "Can I book a Pap smear or health check in Indiranagar if I am unmarried or new to visits?",
    answer:
      "Yes. MyStree welcomes adult women regardless of marital status in private rooms with obstetricians and gynaecologists Dr. Smitha A.P, Dr. Surbhi Sinha, Dr. Isha Shetty and Dr. Raksha M at our 13th Main Road clinic. Every step is explained first and done only with your consent.",
  },
  {
    question: "What does a preventive women's health check include, and can I have an ultrasound in the same visit?",
    answer:
      "Your 15-minute consultation covers your cycles, medical and family history, and may include cervical screening, a clinical breast exam, blood tests (haemoglobin, thyroid, blood sugar) or an in-clinic pelvic ultrasound during the same visit when clinically advised.",
  },
  {
    question: "When should I start Pap smear screening, and how often should I go for check-ups?",
    answer:
      "Indian guidelines advise starting cervical screening (Pap smear or HPV test) between ages 25 and 30 and repeating every three to five years when earlier results are normal. Many women also book an annual routine review even without symptoms to catch iron, thyroid or cervical changes early.",
  },
  {
    question: "How should I prepare for a Pap smear test, and is it painful?",
    answer:
      "Taking the cervical sample takes just a few minutes and most women feel brief pressure rather than pain (your doctor pauses or stops whenever you ask). Book on a non-period day and avoid vaginal douching, internal creams, tampons or intercourse for 24 to 48 hours beforehand.",
  },
] as const;

const READING_SLUGS = ["perimenopause-symptoms-age-40", "pregnancy-after-35-prepare-dont-panic"] as const;

function generateStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      clinicNode(),
      {
        "@type": "MedicalWebPage",
        "@id": `${SITE_URL}${PAGE_PATH}#page`,
        url: `${SITE_URL}${PAGE_PATH}`,
        name: "Women's Health Check & Pap Smear in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: { "@id": `${SITE_URL}${PAGE_PATH}#service` },
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Preventive Women's Health Check & Pap Smear Screening",
        serviceType: [
          "Pap smear cervical screening",
          "HPV cervical screening",
          "Preventive gynaecology check-up",
          "Clinical breast examination",
          "Pelvic ultrasound when clinically indicated",
        ],
        provider: { "@id": CLINIC_ID },
        employee: [
          clinicianRef("dr-smitha-ap", "Dr. Smitha A.P"),
          clinicianRef("dr-surbhi-sinha", "Dr. Surbhi Sinha"),
        ],
        areaServed: {
          "@type": "City",
          name: clinic.city,
          containsPlace: { "@type": "Place", name: clinic.locality },
        },
      },
      faqNode(PAGE_PATH, HEALTH_CHECK_FAQS),
      breadcrumbNode(PAGE_PATH, "Women's Health Check & Pap Smear"),
    ],
  };
}

export default async function WomensHealthCheckPage() {
  const reading = await getArticles(READING_SLUGS);
  const jsonLd = generateStructuredData();
  const authorProfiles = Object.fromEntries(
    (await getDoctors()).map((doctor) => [doctor.name, `/doctors/${doctor.slug}`]),
  );

  return (
    <main className={styles.pageRoot}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ServiceBand>
        <ServiceHero
          image={{
            src: "/images/services/pages/gynaecologist-consultation-indiranagar-bengaluru.webp",
            alt: "A gynaecologist discusses preventive screening options with a woman at MyStree Indiranagar",
          }}
          headingId="health-check-hero-heading"
          title="Women's health check and Pap smear in Indiranagar"
          lead="Preventive gynaecology visits, cervical cancer screening and clinical breast examinations on 13th Main Road, Indiranagar."
          primaryCta={{ label: "Book a health check", href: "/book" }}
          secondaryCta={{
            label: "Talk to the care team",
            href: "https://wa.me/916366573772",
            external: true,
          }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="health-check-doctors-heading"
        heading="Book with a gynaecologist"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          {
            bookingId: 1,
            tag: "Preventive gynaecology",
            focus: ["Pap smear", "Routine health checks"],
            profileHref: "/doctors/dr-surbhi-sinha",
          },
          {
            bookingId: 2,
            tag: "Gynaecology",
            focus: ["Annual review", "Midlife screening"],
            profileHref: "/doctors/dr-smitha-ap",
          },
          {
            bookingId: 14,
            tag: "Gynaecology",
            focus: ["Cervical screening", "Cycle health"],
          },
          {
            bookingId: 15,
            tag: "Gynaecology",
            focus: ["Preventive exams", "General gynaecology"],
          },
        ]}
      />

      <ServiceConditions
        headingId="health-check-scope-heading"
        heading="What a preventive visit can cover"
        conditions={[
          "Annual gynaecology consultation",
          "Breast health awareness and clinical breast exam",
          "Cervical cancer screening advice",
          "Hormone and thyroid checks where indicated",
          "HPV test when advised by your doctor",
          "Iron, vitamin D and blood sugar checks where needed",
          "Menstrual cycle and discharge review",
          "Pap smear (cervical cytology)",
          "Pelvic examination only when clinically helpful",
          "Pelvic ultrasound if clinically indicated",
          "Perimenopause baseline review",
          "Pre-pregnancy readiness check",
        ]}
        cta={{ label: "Book a health check", href: "/book" }}
      />

      <ServiceFit
        headingId="health-check-fit-heading"
        heading="A women's health check is useful if you"
        items={[
          { icon: "cycle", label: "Are aged 25 or over and have never had a Pap smear or cervical check" },
          { icon: "monitor", label: "Have not had a routine gynaecology check-up in the past three years" },
          { icon: "branch", label: "Want an age-appropriate plan for blood work, breast checks and cycle health" },
          { icon: "conversation", label: "Prefer a calm, private conversation before any physical examination" },
        ]}
      />

      <ServiceFaq
        headingId="health-check-faq-heading"
        heading="Frequently asked questions"
        items={HEALTH_CHECK_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="health-check-ask-heading"
        heading="Still have questions?"
        note="Message our care team on WhatsApp to ask about timing your visit or preparing for a Pap smear."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20would%20like%20to%20ask%20about%20a%20women%27s%20health%20check%20or%20Pap%20smear.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceReading
        headingId="health-check-reading-heading"
        heading="Reading from our doctors"
        articles={reading}
        allLink={{ label: "All articles", href: "/blog" }}
        authorProfiles={authorProfiles}
      />

      <ServiceClosing
        headingId="health-check-closing-heading"
        heading="Clear, gentle preventive care in Indiranagar."
        primary={{ label: "Book a health check", href: "/book" }}
        secondary={{ label: "Meet our doctors", href: "/doctors" }}
      />
    </main>
  );
}
