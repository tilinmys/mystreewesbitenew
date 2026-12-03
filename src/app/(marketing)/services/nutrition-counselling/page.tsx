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
 * Nutrition Counselling — /services/nutrition-counselling.
 *
 * The locked service-page template (color.md) with nutrition content.
 *
 * SEO / AEO / GEO (review of 12 Oct 2026):
 *   - What ranks for "dietitian Indiranagar" / "nutritionist Bangalore" is
 *     mostly directories (DocGenie, Apollo 24|7, MediBuddy, Practo) and
 *     hospital doctor profiles (Manipal Clinic Indiranagar). They list
 *     generic conditions; none is written for women's life stages, none
 *     ties diet to a gynaecologist's care, and none answers food questions
 *     in Indian terms (rice, roti, millets, dal, curd).
 *   - Google Search Central: helpful, people-first content; visible
 *     credentials and a named author (Who / How / Why); a higher accuracy
 *     bar for health (YMYL); no preferred word count. AI Overviews and AI
 *     Mode need no special markup, only indexable text that structured
 *     data matches. FAQ rich results were retired on 7 May 2026, so the
 *     FAQPage node stays only as a faithful mirror of the visible answers.
 *   - So: short, answer-first paragraphs in plain words, real numbers with
 *     their source (ICMR-NIN 2020, the 2023 International PCOS Guideline),
 *     the nutritionist named with her credentials, and Indiranagar and its
 *     neighbouring localities stated once, naturally.
 *
 * Content rules applied to the supplied brief:
 *   - no patient testimonials, "+500 happy clients", "2000+ families" or
 *     client photos (NMC notice, 06.10.2026; the counts are not recorded)
 *   - the brief's ₹600 fee is not stated: fees come from the booking
 *     system via the specialist card (directory listings show other fees)
 *   - Priyanka Savina's credentials and quote come from lib/doctors.ts;
 *     "Dr." is not used for her, as she is not a medical doctor
 *   - "biological precision mapping" and "metabolic harmony" are replaced
 *     with plain descriptions of what happens in the room
 *   - body composition analysis is the brief's own method; confirm the
 *     clinic's analyser before launch
 */

const PAGE_PATH = "/services/nutrition-counselling";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "Women's Nutritionist & Dietitian, Indiranagar",
  description:
    "Nutrition counselling for women in Indiranagar, Bengaluru: PCOS, thyroid, weight, pregnancy and menopause diet plans built around Indian home food.",
  alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  openGraph: {
    title: "Women's Nutritionist & Dietitian in Indiranagar, Bengaluru | MyStree",
    description:
      "No crash diets, no starving. Nutrition plans for PCOS, pregnancy, thyroid, weight and menopause, built around the food you already cook.",
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
};

/*
 * Four high-intent nutrition FAQs (ICMR-NIN, 2023 PCOS guideline) with
 * strict JSON-LD parity.
 */
const NUTRITION_FAQS = [
  {
    question: "What happens at my first nutrition consultation in Indiranagar, and do I need a referral?",
    answer:
      "You can book directly without a referral at our 13th Main Road clinic. Priyanka reviews your usual daily meals, sleep, work schedule, body composition and recent blood reports (sugar, HbA1c, thyroid, haemoglobin, vitamin D and B12) to build a realistic plan using everyday foods you enjoy, coordinated with your gynaecologist.",
  },
  {
    question: "What is the best diet for PCOS without giving up rice or roti?",
    answer:
      "There is no single banned-food diet for PCOS. Steady blood sugar matters most: pairing measured portions of rice or mixed-grain/millet rotis with dal, vegetables, curd or protein while cutting sweet drinks and packaged snacks. Losing 5 to 10 percent of excess weight often improves cycles and ovulation.",
  },
  {
    question: "How much weight can I safely lose per week, and why track body composition?",
    answer:
      "About half a kilo to one kilo per week is a sustainable pace that avoids losing muscle and water. Body composition analysis separates fat, muscle and water so your progress protects strength rather than just dropping a scale number.",
  },
  {
    question: "How should nutrition adjust for pregnancy, hypothyroidism and menopause?",
    answer:
      "India's ICMR-NIN guidelines recommend roughly 350 extra calories a day in the second and third trimesters (600 kcal while exclusively breastfeeding). For hypothyroidism, take thyroid medicine on an empty stomach 30 to 60 minutes before food and 4 hours away from iron or calcium; after menopause, aim for 1,200 mg of calcium daily plus protein and vitamin D.",
  },
] as const;

const NUTRITION_READING_SLUGS = ["pregnancy-after-35-prepare-dont-panic", "perimenopause-symptoms-age-40"] as const;

function generateStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      clinicNode(),
      {
        "@type": "MedicalWebPage",
        "@id": `${SITE_URL}${PAGE_PATH}#page`,
        url: `${SITE_URL}${PAGE_PATH}`,
        name: "Women's Nutritionist & Dietitian in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: { "@id": `${SITE_URL}${PAGE_PATH}#service` },
        reviewedBy: clinicianRef("priyanka-savina", "Priyanka Savina"),
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Nutrition Counselling for Women",
        serviceType: [
          "Nutrition counselling",
          "PCOS diet and insulin resistance",
          "Weight management",
          "Pregnancy nutrition",
          "Gestational diabetes diet",
          "Breastfeeding and postpartum nutrition",
          "Thyroid nutrition",
          "Menopause nutrition and bone health",
          "Body composition analysis",
          "Emotional eating counselling",
        ],
        provider: { "@id": CLINIC_ID },
        employee: [
          clinicianRef("priyanka-savina", "Priyanka Savina"),
          clinicianRef("dr-surbhi-sinha", "Dr. Surbhi Sinha"),
          clinicianRef("dr-smitha-ap", "Dr. Smitha A.P"),
        ],
        areaServed: {
          "@type": "City",
          name: clinic.city,
          containsPlace: { "@type": "Place", name: clinic.locality },
        },
      },
      faqNode(PAGE_PATH, NUTRITION_FAQS),
      breadcrumbNode(PAGE_PATH, "Nutrition Counselling"),
    ],
  };
}

export default async function NutritionCounsellingPage() {
  const reading = await getArticles(NUTRITION_READING_SLUGS);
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
          image={{ src: "/images/services/pages/nutritionist-consultation-indiranagar-bengaluru.webp", alt: "A nutritionist and a client go over a handwritten meal plan and her lunch box" }}
          headingId="nutrition-hero-heading"
          title="Nutrition counselling for women in Indiranagar"
          lead="Food plans for PCOS, thyroid, weight, pregnancy, breastfeeding and menopause, built around the food you already cook. No crash diets and no starving, with a nutritionist who works alongside your gynaecologist."
          primaryCta={{ label: "Book a nutrition consultation", href: "/book" }}
          secondaryCta={{ label: "Call the clinic", href: "tel:+916366573772" }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="nutrition-specialists-heading"
        heading="Book with our nutritionist"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic consultation"
        specialists={[
          {
            bookingId: 3,
            tag: "Nutrition",
            focus: ["PCOS and weight", "Pregnancy and after birth"],
            profileHref: "/doctors/priyanka-savina",
          },
        ]}
      />

      <ServiceConditions
        headingId="nutrition-conditions-heading"
        heading="What our nutritionist helps with"
        conditions={[
          "Anaemia and low iron",
          "Bloating and acidity",
          "Breastfeeding and postpartum recovery",
          "Diabetes and prediabetes",
          "Emotional and stress eating",
          "Gestational diabetes",
          "High cholesterol",
          "Menopause and bone health",
          "PCOS and insulin resistance",
          "Pregnancy nutrition",
          "Thyroid conditions",
          "Weight loss and weight gain",
        ]}
        cta={{ label: "Book a nutrition consultation", href: "/book" }}
      />

      <ServiceFit
        headingId="nutrition-fit-heading"
        heading="Nutrition counselling is right for you if you"
        items={[
          { icon: "ovary", label: "Have PCOS, a thyroid condition or rising blood sugar and want food to help" },
          { icon: "pregnancy", label: "Are planning a pregnancy, pregnant or breastfeeding" },
          { icon: "mind", label: "Struggle with cravings, stress eating or diets that never last" },
          { icon: "seedling", label: "Want steady, lasting change rather than a quick fix" },
        ]}
      />

      <ServiceFaq
        headingId="nutrition-faq-heading"
        heading="Frequently asked questions"
        items={NUTRITION_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="nutrition-ask-heading"
        heading="Still have questions?"
        note="Message our care team on WhatsApp, or read answers to common questions."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20have%20a%20question%20about%20nutrition%20counselling.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceReading
        headingId="nutrition-reading-heading"
        heading="Reading from our doctors"
        articles={reading}
        allLink={{ label: "All articles", href: "/blog" }}
        authorProfiles={authorProfiles}
      />

      <ServiceClosing
        headingId="nutrition-closing-heading"
        heading="Food that fits your life, and a plan that lasts."
        primary={{ label: "Book a nutrition consultation", href: "/book" }}
        secondary={{ label: "Meet our team", href: "/doctors" }}
      />
    </main>
  );
}
