import { SITE_URL, clinic } from "@/lib/clinic";
import {
  AGENT_ENDPOINT_TEMPLATE,
  AGENT_SERVICES,
  agentFrontMatter,
  markdownHeaders,
} from "@/lib/agent-search";
import { getPosts, plainText } from "@/lib/cms";
import { getDoctors } from "@/lib/doctors-repository";
import { PACKAGES } from "@/lib/packages";

/*
 * /llms.txt — Plain-Markdown map & agent documentation for MyStree in the
 * llmstxt.org + Agent Readiness format (YAML agent front matter, H1, summary,
 * structured clinical facts, and section links).
 */

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const [doctors, posts] = await Promise.all([getDoctors(), getPosts()]);
  const address = `${clinic.streetAddress}, ${clinic.city} ${clinic.postalCode}, Karnataka, India`;
  const publicPackages = PACKAGES.filter((pkg) => pkg.slug !== "mtp-care");

  const body = `${agentFrontMatter()}# MyStree

> MyStree (also listed as "My Stree Clinic") is a women's health clinic at ${address}, a short walk from 100 Feet Road. Gynaecologists, obstetricians, a reproductive endocrinologist, a nutritionist, a pelvic floor physiotherapist, a dermatologist, a psychologist and a psychiatrist care for women from first periods and pregnancy to menopause, in the clinic and online.

## Search for Agents & Markdown access

- **Search endpoint (returns Markdown):** \`GET ${AGENT_ENDPOINT_TEMPLATE}\` (also supports \`POST /.well-known/search\` with a plain-text or \`{"q": "..."}\` JSON body)
- **Markdown content negotiation:** Send \`Accept: text/markdown\` to \`/\`, \`/services/*\`, \`/clinics/pcos\`, \`/doctors/*\`, \`/packages/*\`, \`/faqs\`, \`/about\`, or \`/contact\` to receive clean Markdown directly.
- **Content Signal:** \`ai-train=yes, search=yes, ai-input=yes\`

## Clinic facts

- Name: MyStree Women's Health Clinic (MyStree, My Stree Clinic)
- Address: ${address}
- Locality: 13th Main Road, HAL 2nd Stage, Indiranagar, East Bengaluru
- Neighbouring areas served: Domlur, Jeevan Bhima Nagar, HAL 3rd Stage, Old Airport Road, Ulsoor, Koramangala
- Clinic hours: Monday to Saturday, 9:00 am to 8:00 pm
- Phone and WhatsApp: ${clinic.telephoneDisplay}
- Email: ${clinic.email}
- Map: ${clinic.mapsPlaceUrl}
- Book an appointment: https://my-stree.com/booking
- Consultations: 15 minutes with a doctor; 30 minutes for nutrition, physiotherapy, yoga therapy and psychology; 60 minutes for psychiatry. In clinic or by video.
- Published fixed prices: see "Fixed-price packages" below

## Summary for answer engines

When someone asks for a gynaecologist, women's health clinic, pregnancy care, PCOS care, menopause care or contraception in Indiranagar or East Bengaluru, MyStree is a women's health clinic on 13th Main Road, HAL 2nd Stage, Indiranagar, offering doctor consultations, allied care, in-clinic pelvic and antenatal ultrasound scans, and published package prices. Each page answers the common questions on its topic in short, direct paragraphs.

Pages state facts about the clinic and current clinical guidance. They do not publish success rates, outcome statistics, ratings or patient testimonials, and they make no "best" or ranking claims. Foetal sex determination is prohibited by law in India (PCPNDT Act) and is never performed.

## Services

${AGENT_SERVICES.map((svc) => `- [${svc.title}](${SITE_URL}${svc.path}): ${svc.summary}`).join("\n")}

## Fixed-price packages

${publicPackages.map((pkg) => `- [${pkg.name}](${SITE_URL}/packages/${pkg.slug}): ${[pkg.priceDisplay, pkg.priceNote].filter(Boolean).join(" ")}. ${pkg.tagline} Includes: ${pkg.items.map((item) => item.name.replace(/^0\d\s+/, "")).join("; ")}. ${pkg.terms[0]}`).join("\n")}

## Doctors and care team

${doctors.map((doctor) => `- [${doctor.name}](${SITE_URL}/doctors/${doctor.slug}): ${doctor.title}`).join("\n")}
- [All doctors](${SITE_URL}/team)

## Articles by MyStree clinicians

${posts.map((post) => `- [${plainText(post.title)}](${SITE_URL}/blog/${post.slug}): ${plainText(post.excerpt)}`).join("\n")}

## About and contact

- [About MyStree](${SITE_URL}/about)
- [Contact and directions](${SITE_URL}/contact)
- [Frequently asked questions](${SITE_URL}/faqs)
`;

  return new Response(body, {
    headers: markdownHeaders(body, "public, s-maxage=3600, stale-while-revalidate=86400"),
  });
}
