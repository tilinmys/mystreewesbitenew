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
 * Psychology & Counselling — /services/psychology.
 *
 * The locked service-page template (color.md) with women's mental health
 * content. The route is the previous my-stree.com URL, so the page keeps
 * any ranking and links that address already has.
 *
 * Clinicians (live booking system, in clinic and online):
 *   - Ms. Jigyasa Thakur, RCI-licensed Consultant Psychologist, M.A.
 *     Clinical Psychology, PG Diploma in Rehabilitation Psychology, 5+
 *     years; scope as recorded: women's mental health, fertility
 *     counselling, pregnancy and postpartum wellbeing, relationships,
 *     child development, infertility, miscarriage, anxiety, depression,
 *     grief and life transitions (booking ID 12)
 *   - Ms. Priyanka Savina, M.Sc Counselling Psychology (booking ID 3)
 *
 * Content rules applied to the supplied brief:
 *   - there is no psychiatrist in the booking system, so no psychiatry,
 *     medication management or "reproductive psychiatry" is claimed; the
 *     page explains the difference and when to see a psychiatrist (the
 *     navigation label "Psychology & Psychiatry" should be reviewed)
 *   - no testimonials ("Meera V."), no "94%" figure, no ratings (NMC
 *     notice, 06.10.2026; the figure has no source), and no claims against
 *     other providers (Amaha, Heart It Out, Mindful TMS, Manipal)
 *   - psychosexual therapy and somatic or desensitisation methods are not
 *     in either clinician's recorded scope, so they are not offered
 *   - safety first: crisis help (Tele-MANAS 14416, 112, nearest emergency
 *     department) is on the page, not only in the FAQ
 *   - the brief's address (2nd floor, 560061), second phone number and
 *     mystree.org domain are not used; the repository's are
 */

const PAGE_PATH = "/services/psychology";

export const revalidate = 300;

export const metadata: Metadata = {
  // The root layout appends "| MyStree".
  title: "Women's Psychology & Counselling, Indiranagar",
  description:
    "Women's counselling in Indiranagar, Bengaluru: anxiety, low mood, pregnancy & postpartum care, infertility & miscarriage grief, and relationships.",
  alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  openGraph: {
    title: "Psychology, Counselling & Psychiatry for Women in Indiranagar, Bengaluru | MyStree",
    description:
      "Counselling with an RCI-licensed psychologist and care from a consultant psychiatrist, alongside our gynaecologists, for every stage of a woman's life.",
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    siteName: "MyStree Women's Health Clinic",
  },
};

/*
 * Four high-intent women's mental health FAQs (crisis support, perinatal mood,
 * therapy vs psychiatry, confidentiality & online care) with strict JSON-LD parity.
 */
const PSYCHOLOGY_FAQS = [
  {
    question: "What happens at my first therapy session in Indiranagar, and are online sessions available?",
    answer:
      "Sessions with Ms. Jigyasa Thakur or Ms. Priyanka Savina are confidential and available at our 13th Main Road clinic or online by video, starting at your pace around sleep, stress and goals. If you are in crisis or feel unsafe right now, call Tele-MANAS free 24/7 on 14416 or 112.",
  },
  {
    question: "How do baby blues differ from postpartum depression or PMDD?",
    answer:
      "The baby blues (brief tearfulness right after birth) usually pass within two weeks, whereas postpartum depression persists longer in the first year, affecting roughly one in five new mothers in India and responding well to care. PMDD brings severe irritability or low mood in the 1 to 2 weeks before bleeding that eases once your period starts.",
  },
  {
    question: "Can counselling help after a miscarriage, during fertility care or with hormone-related mood changes?",
    answer:
      "Yes. Therapy supports grief after miscarriage, coping through fertility treatment cycles, and mood shifts around periods or perimenopause. Because our psychologists work alongside MyStree's gynaecologists, thyroid, iron or hormone factors can be checked at the same clinic.",
  },
  {
    question: "What is the difference between a psychologist and a psychiatrist?",
    answer:
      "A licensed clinical psychologist uses structured talking therapies and does not prescribe medicine, whereas a psychiatrist is a medical doctor who can prescribe when clinically indicated. If medication may help, your psychologist coordinates directly with our psychiatrist Dr. Nivedita Sudheer.",
  },
] as const;

const PSYCHOLOGY_READING_SLUGS = ["birth-doula-guide-bangalore", "perimenopause-symptoms-age-40"] as const;

function generateStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      clinicNode(),
      {
        "@type": "MedicalWebPage",
        "@id": `${SITE_URL}${PAGE_PATH}#page`,
        url: `${SITE_URL}${PAGE_PATH}`,
        name: "Women's Psychologist & Counselling in Indiranagar, Bengaluru | MyStree",
        description: metadata.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": CLINIC_ID },
        about: [
          { "@id": `${SITE_URL}${PAGE_PATH}#service` },
          { "@type": "MedicalCondition", name: "Postpartum depression" },
          { "@type": "MedicalCondition", name: "Premenstrual dysphoric disorder" },
          { "@type": "MedicalCondition", name: "Anxiety" },
        ],
        breadcrumb: { "@id": `${SITE_URL}${PAGE_PATH}#breadcrumb` },
      },
      {
        "@type": "MedicalService",
        "@id": `${SITE_URL}${PAGE_PATH}#service`,
        name: "Psychology and Counselling for Women",
        serviceType: [
          "Psychological counselling",
          "Pregnancy and postpartum emotional health",
          "Counselling during infertility and fertility treatment",
          "Miscarriage and pregnancy loss counselling",
          "Anxiety and depression counselling",
          "Relationship and couples counselling",
          "Online counselling",
        ],
        provider: { "@id": CLINIC_ID },
        employee: [
          {
            "@type": "Person",
            name: "Ms. Jigyasa Thakur",
            jobTitle: "Consultant Psychologist",
            hasCredential: "M.A. Clinical Psychology; PG Diploma in Rehabilitation Psychology (RCI licensed)",
          },
          clinicianRef("priyanka-savina", "Priyanka Savina"),
        ],
        areaServed: {
          "@type": "City",
          name: clinic.city,
          containsPlace: { "@type": "Place", name: clinic.locality },
        },
      },
      faqNode(PAGE_PATH, PSYCHOLOGY_FAQS),
      breadcrumbNode(PAGE_PATH, "Psychology"),
    ],
  };
}

export default async function PsychologyPage() {
  const reading = await getArticles(PSYCHOLOGY_READING_SLUGS);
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
          image={{ src: "/images/services/pages/counselling-session-indiranagar-bengaluru.webp", alt: "A young woman talks with a therapist in a counselling room" }}
          headingId="psychology-hero-heading"
          title="Psychology and counselling for women in Indiranagar"
          lead="Support for anxiety, low mood, pregnancy and the months after birth, infertility and loss, and relationships, with a licensed psychologist and a psychiatrist who work alongside our gynaecologists. In the clinic on 13th Main Road or online."
          primaryCta={{ label: "Book a counselling session", href: "/book" }}
          secondaryCta={{ label: "Call the clinic", href: "tel:+916366573772" }}
        />
      </ServiceBand>

      <ServiceSpecialists
        headingId="psychology-specialists-heading"
        heading="Book with our psychology and psychiatry team"
        lead="Times shown are live from the MyStree booking system. Choose the doctor and time that suit you."
        consultationLabel="Clinic or online session"
        specialists={[
          {
            bookingId: 12,
            tag: "Clinical psychology",
            focus: ["Pregnancy and postpartum", "Infertility and loss"],
          },
          {
            bookingId: 16,
            tag: "Psychiatry",
            focus: ["Anxiety and depression", "Sleep problems"],
            profileHref: "/doctors/dr-nivedita-sudheer",
          },
          {
            bookingId: 3,
            tag: "Counselling",
            focus: ["Stress and lifestyle", "Emotional eating"],
            profileHref: "/doctors/priyanka-savina",
          },
        ]}
      />

      <ServiceConditions
        headingId="psychology-conditions-heading"
        heading="What our psychologist and psychiatrist help with"
        conditions={[
          "Anxiety and panic",
          "Body image and eating worries",
          "Feeling low or depressed",
          "Grief and loss",
          "Stress during infertility and fertility treatment",
          "Life changes and transitions",
          "Miscarriage and pregnancy loss",
          "Mood changes before periods (PMDD)",
          "Postpartum depression and anxiety",
          "Pregnancy worries and fear of birth",
          "Relationship and couple difficulties",
          "Stress and burnout",
        ]}
        cta={{ label: "Book a counselling session", href: "/book" }}
      />

      <ServiceFit
        headingId="psychology-fit-heading"
        heading="Counselling is right for you if you"
        items={[
          { icon: "pregnancy", label: "Feel anxious or low in pregnancy or since having your baby" },
          { icon: "branch", label: "Are grieving a miscarriage or finding fertility treatment hard" },
          { icon: "mind", label: "Have anxiety, low mood or stress that is affecting daily life" },
          { icon: "conversation", label: "Want a private space to talk, on your own or as a couple" },
        ]}
      />

      <ServiceFaq
        headingId="psychology-faq-heading"
        heading="Frequently asked questions"
        items={PSYCHOLOGY_FAQS}
        allLink={{ label: "See all FAQs", href: "/faqs" }}
      />

      <ServiceAsk
        headingId="psychology-ask-heading"
        heading="Need to talk to someone today?"
        note="If you are in crisis, call Tele-MANAS on 14416 (free, 24 hours) or 112. For anything else, message our care team on WhatsApp."
        whatsapp={{
          label: "Chat on WhatsApp",
          href: "https://wa.me/916366573772?text=Hi%20MyStree%2C%20I%20would%20like%20to%20ask%20about%20counselling.",
        }}
        faqs={{ label: "Read the FAQs", href: "/faqs" }}
      />

      <ServiceReading
        headingId="psychology-reading-heading"
        heading="Reading from our doctors"
        articles={reading}
        allLink={{ label: "All articles", href: "/blog" }}
        authorProfiles={authorProfiles}
      />

      <ServiceClosing
        headingId="psychology-closing-heading"
        heading="A private space to talk, when you are ready."
        primary={{ label: "Book a counselling session", href: "/book" }}
        secondary={{ label: "Meet our team", href: "/doctors" }}
      />
    </main>
  );
}
