import type { Metadata } from "next";
import { ServiceBand } from "@/components/services/service-band";
import { ServiceHero } from "@/components/services/service-hero";
import { ServiceClosing } from "@/components/services/service-closing";
import { ServiceConditions } from "@/components/services/service-conditions";
import { ServiceFaq } from "@/components/services/service-faq";
import { ServiceAsk } from "@/components/services/service-ask";
import { ServiceFit } from "@/components/services/service-fit";
import { ServicePlan } from "@/components/services/service-plan";
import { ServiceReading } from "@/components/services/service-reading";
import { ServiceSpecialists } from "@/components/services/service-specialists";
import { getArticles } from "@/lib/cms";
import { SITE_URL, clinic } from "@/lib/clinic";
import { getDoctors } from "@/lib/doctors-repository";
import { CLINIC_ID, breadcrumbNode, clinicNode, clinicianRef, faqNode, planNode } from "@/lib/service-schema";
import styles from "@/components/services/service-page.module.css";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "Gynaecologist Consultations in Indiranagar, Bengaluru",
  description:
    "Consult a gynaecologist in Indiranagar, Bengaluru for irregular, heavy or painful periods, pelvic pain, PCOS, screening or pregnancy planning.",
  alternates: {
    canonical: `${SITE_URL}/services/obgyn-consults`,
  },
  openGraph: {
    title: "Gynaecologist Consultations in Indiranagar, Bengaluru | MyStree",
    description:
      "15-minute consultations with gynaecologists who listen to your symptoms and respect your choices, with a pelvic scan in the same visit if it is needed.",
    url: `${SITE_URL}/services/obgyn-consults`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gynaecologist Consultations in Indiranagar, Bengaluru | MyStree",
    description:
      "15-minute consultations with gynaecologists who listen to your symptoms and respect your choices.",
  },
};

/*
 * Section 13 FAQ. Clinical questions women search ("are my periods too
 * heavy", "how is endometriosis diagnosed", "when to start cervical
 * screening"), phrased as they are asked, each answered in its first
 * sentence. Clinical lines follow current guidance (ESHRE 2022 on
 * endometriosis, FOGSI/WHO on screening); clinic lines use only facts in
 * this repository. No overlap with LOCAL_QUESTIONS (section 08). Both lists
 * feed the FAQPage schema verbatim.
 */
/*
 * Four high-intent local and clinical OB-GYN FAQs (Indian patient privacy,
 * in-clinic ultrasound, heavy periods/cervical screening, fees/video) with
 * strict JSON-LD parity.
 */
const OBGYN_FAQS = [
  {
    question: "Can I see a woman gynaecologist in Indiranagar if I am unmarried, and will I need an internal exam?",
    answer:
      "Yes. MyStree welcomes women of every age and marital status in complete privacy, with senior obstetricians and gynaecologists Dr. Smitha A.P, Dr. Surbhi Sinha, Dr. Raksha M and Dr. Isha Shetty. Many first 15-minute visits involve conversation only; an internal examination is suggested only when needed and always with your consent.",
  },
  {
    question: "Can I have a pelvic ultrasound in the same visit for heavy bleeding, PCOS or endometriosis?",
    answer:
      "Yes, in most cases pelvic ultrasound is performed inside our 13th Main Road clinic during the same appointment, helping evaluate heavy periods, fibroids, PCOS or endometriosis without travelling elsewhere. Sex determination of the foetus is strictly prohibited by law in India and is never done.",
  },
  {
    question: "When should I start cervical screening, and do you care for high-risk pregnancies?",
    answer:
      "Indian guidance generally advises starting cervical screening (Pap smear or HPV test) between ages 25 and 30 and repeating every three to five years. High-risk pregnancies, recurrent pregnancy loss and endocrine concerns in pregnancy are cared for by Dr. Smitha A.P alongside outpatient scans and nutrition support.",
  },
  {
    question: "How much does a gynaecology consultation cost, and do you offer video consultations?",
    answer:
      "Consultation fees depend on the clinician and are shown live before you confirm your booking (MyStree Care Journey Basic includes two gynaecologist visits, three follicular scans and one nutrition session in one package). Video consultations are available for report reviews and follow-ups, with clinic hours Mon–Sat, 9 am to 8 pm.",
  },
] as const;

const OBGYN_READING_SLUGS = ["pregnancy-after-35-prepare-dont-panic", "perimenopause-symptoms-age-40"] as const;

const CARE_JOURNEY_BASIC = {
  name: "MyStree Care Journey Basic",
  items: [
    { count: "2", label: "Gynaecologist consultations" },
    { count: "3", label: "Follicular scans" },
    { count: "1", label: "Nutrition consultation" },
  ],
} as const;

const PAGE_PATH = "/services/obgyn-consults";

function generateStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      clinicNode(),
      {
        "@type": "MedicalWebPage",
        "@id": `${SITE_URL}${PAGE_PATH}#page`,
        url: `${SITE_URL}${PAGE_PATH}`,
        name: "Gynaecologist Consultations in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: { "@id": `${SITE_URL}${PAGE_PATH}#service` },
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Obstetric & Gynecological Consultations",
        serviceType: [
          "Gynecological consultation",
          "Menstrual cycle evaluation",
          "Pelvic pain diagnosis",
          "High-risk obstetric consultation",
          "In-house pelvic ultrasound",
          "Cervical cancer screening",
          "Preconception and fertility assessment",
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
      faqNode(PAGE_PATH, OBGYN_FAQS),
      planNode(PAGE_PATH, {
        id: "care-journey-basic",
        name: CARE_JOURNEY_BASIC.name,
        description:
          "For women trying to conceive: two gynaecologist consultations, three follicular scans and one nutrition consultation.",
      }),
      breadcrumbNode(PAGE_PATH, "OB-GYN Consults"),
    ],
  };
}

export default async function ObgynConsultsPage() {
  const reading = await getArticles(OBGYN_READING_SLUGS);
  const jsonLd = generateStructuredData();
  // Bylines link to each author's profile.
  const authorProfiles = Object.fromEntries(
    (await getDoctors()).map((doctor) => [doctor.name, `/doctors/${doctor.slug}`]),
  );

  return (
    <main className={styles.pageRoot}>
      {/* SECTION 11: SEO Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ====================================================================
         SECTIONS 1-2 — the opening band (locked, shared by every service
         page). Hero and quote share one Twilight Wine gradient.

         Copy is written for direct extraction: the H1 names the service in
         the words people search with, and the lead answers "what is this
         and where" in a single sentence, naming the street for local search.
         The breadcrumb trail lives in this page's BreadcrumbList data.
         ==================================================================== */}
      <ServiceBand>
        <ServiceHero
          image={{ src: "/images/services/pages/gynaecologist-consultation-indiranagar-bengaluru.webp", alt: "A gynaecologist takes notes while a patient describes her symptoms" }}
          headingId="obgyn-hero-heading"
          title="Gynaecology and pregnancy care in Indiranagar"
          lead="15-minute consultations and in-clinic scans for irregular cycles, PCOS and pregnancy, on 13th Main Road, Indiranagar."
          primaryCta={{ label: "Book a consultation", href: "/book" }}
          secondaryCta={{
            label: "Talk to the care team",
            href: "https://wa.me/916366573772",
            external: true,
          }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="obgyn-specialists-heading"
        heading="Book with a gynaecologist"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          {
            bookingId: 2,
            tag: "High-risk obstetrics",
            focus: ["High-risk pregnancy", "Recurrent pregnancy loss"],
            profileHref: "/doctors/dr-smitha-ap",
          },
          {
            bookingId: 1,
            tag: "Gynaecology",
            focus: ["Fertility", "Minimal access surgery"],
            profileHref: "/doctors/dr-surbhi-sinha",
          },
          {
            bookingId: 14,
            tag: "Gynaecology",
            focus: ["Antenatal care", "PCOS"],
          },
          {
            bookingId: 15,
            tag: "Gynaecology",
            focus: ["Minimally invasive surgery", "Infertility"],
          },
        ]}
      />

      {/* SECTION — conditions, revealed with the Roll Call animation.
          Clinical scope only, alphabetical, no outcome claims. */}

      <ServiceConditions
        headingId="obgyn-conditions-heading"
        heading="Gynaecology conditions we treat"
        conditions={[
          "Adenomyosis",
          "Cervical cancer screening and prevention advice",
          "Endometriosis",
          "Heavy or painful periods",
          "High-risk pregnancy",
          "Irregular periods",
          "Pain during intercourse (dyspareunia)",
          "Perimenopause",
          "Polycystic ovary syndrome (PCOS)",
          "Pre-conception planning",
          "Recurrent pregnancy loss",
          "Uterine fibroids",
        ]}
        cta={{ label: "Book a consultation", href: "/book" }}
      />

      <ServicePlan
        headingId="obgyn-plan-heading"
        heading="A care plan for trying to conceive"
        lead="Gynaecologist consultations, follicular scans and nutrition advice together in one plan, at our Indiranagar clinic."
        plan={{
          name: CARE_JOURNEY_BASIC.name,
          audience: "For women trying to conceive",
        }}
        items={CARE_JOURNEY_BASIC.items}
        cta={{ label: "Book a consultation", href: "/book" }}
      />

      <ServiceFit
        headingId="obgyn-fit-heading"
        heading="Our gynaecology care is right for you if you have"
        items={[
          { icon: "cycle", label: "Periods that are irregular, heavy or painful" },
          { icon: "uterus", label: "Pelvic symptoms that have not settled with earlier treatment" },
          { icon: "seedling", label: "Plans for pregnancy, now or in the years ahead" },
          { icon: "branch", label: "Changes in your cycle or body in your forties and beyond" },
        ]}
      />

      <ServiceFaq
        headingId="obgyn-faq-heading"
        heading="Frequently asked questions"
        items={OBGYN_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="obgyn-ask-heading"
        heading="Still have questions?"
        note="Message our care team on WhatsApp, or read answers to common questions."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20gynaecology%20care.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceReading
        headingId="obgyn-reading-heading"
        heading="Reading from our gynaecologists"
        articles={reading}
        allLink={{ label: "All articles", href: "/blog" }}
        authorProfiles={authorProfiles}
      />

      <ServiceClosing
        headingId="obgyn-closing-heading"
        heading="Gynaecology care in Indiranagar starts with one visit."
        primary={{ label: "Book a consultation", href: "/book" }}
        secondary={{ label: "Meet our doctors", href: "/doctors" }}
      />
    </main>
  );
}
