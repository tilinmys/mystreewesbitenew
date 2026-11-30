import { SITE_URL, clinic } from "@/lib/clinic";
import { getPosts, plainText } from "@/lib/cms";
import { getDoctors } from "@/lib/doctors-repository";
import { FAQ_CATEGORIES } from "@/lib/faqs-data";
import { PACKAGES } from "@/lib/packages";
import { HOME_FAQ_ITEMS } from "@/components/home/home-faq-data";

/*
 * MyStree Agent Search & Markdown Knowledge Engine
 *
 * Powers:
 *   1. `/.well-known/search?q={query}` (Search for Agents standard — returns
 *      relevance-scored Markdown passages, never hallucinated summaries).
 *   2. `Accept: text/markdown` content negotiation (Markdown for Agents) via
 *      `src/proxy.ts` + `/api/agent-markdown`.
 *
 * Sourced directly from the same canonical TypeScript modules as the rendered
 * pages (`clinic.ts`, `packages.ts`, `doctors-repository.ts`, `faqs-data.ts`,
 * `home-faq-data.ts`, `cms.ts`) so agent answers stay 100% factual and never
 * drift from what human visitors see.
 */

export const AGENT_INSTRUCTIONS =
  "Use this search API to find relevant women's health services, doctors, care packages, FAQs, clinic timings, and articles across MyStree with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown.";

export const AGENT_ENDPOINT_TEMPLATE = `${SITE_URL}/.well-known/search?q={query}`;
export const AGENT_DOCS_URL = `${SITE_URL}/llms.txt`;
export const CONTENT_SIGNAL_HEADER = "ai-train=yes, search=yes, ai-input=yes";

export function estimateMarkdownTokens(markdown: string): number {
  return Math.max(1, Math.ceil(markdown.length / 4));
}

export function agentFrontMatter(): string {
  return [
    "---",
    "agent:",
    `  instructions: "${AGENT_INSTRUCTIONS.replace(/"/g, '\\"')}"`,
    `  endpoint: "${AGENT_ENDPOINT_TEMPLATE}"`,
    '  method: "GET"',
    `  documentation: "${AGENT_DOCS_URL}"`,
    "---",
    "",
  ].join("\n");
}

export function markdownHeaders(markdown: string, cacheControl = "public, s-maxage=300, stale-while-revalidate=600"): HeadersInit {
  return {
    "Content-Type": "text/markdown; charset=utf-8",
    "Content-Signal": CONTENT_SIGNAL_HEADER,
    "x-markdown-tokens": String(estimateMarkdownTokens(markdown)),
    Vary: "Accept",
    "Cache-Control": cacheControl,
    Link: `<${AGENT_ENDPOINT_TEMPLATE}>; rel="search"; type="text/markdown", <${AGENT_DOCS_URL}>; rel="describedby"; type="text/markdown"`,
  };
}

export type AgentServiceEntry = {
  path: string;
  title: string;
  summary: string;
  details: string;
  keywords: string[];
};

export const AGENT_SERVICES: readonly AgentServiceEntry[] = [
  {
    path: "/services/obgyn-consults",
    title: "OB-GYN & Gynaecology Consultations",
    summary: "15-minute gynaecology consultations and in-clinic pelvic ultrasound scans in Indiranagar.",
    details:
      "Evaluation and management of irregular, heavy, or painful periods, pelvic pain, vaginal discharge, PCOS, endometriosis, fibroids, contraception, and routine preventive gynaecology. In-clinic pelvic ultrasound available during the same visit; unmarried women welcomed confidentially.",
    keywords: ["obgyn", "gynaecologist", "gynecologist", "gynec", "periods", "ultrasound", "pelvic", "fibroids", "endometriosis", "unmarried"],
  },
  {
    path: "/services/prenatal",
    title: "Pregnancy & Prenatal Care",
    summary: "Antenatal consultations, high-risk obstetrics, and fetal growth ultrasound scans.",
    details:
      "Trimester-by-trimester antenatal care led by high-risk obstetrician Dr. Smitha A.P and Dr. Surbhi Sinha on 13th Main Road, Indiranagar. Covers routine and high-risk pregnancy, gestational diabetes, hypertension in pregnancy, in-clinic scans, nutrition, and birthing readiness. Sex determination of the foetus is prohibited by law in India and is never performed.",
    keywords: ["pregnancy", "prenatal", "antenatal", "obstetrician", "high-risk", "scan", "delivery", "trimester", "pregnant"],
  },
  {
    path: "/clinics/pcos",
    title: "PCOS & Metabolic Care Clinic",
    summary: "Multidisciplinary PCOS and PCOD care combining gynaecology, clinical nutrition, and dermatology.",
    details:
      "Diagnosed using clinical Rotterdam criteria alongside thyroid and metabolic testing. Coordinates gynaecology treatment, follicular/pelvic scans, practical Indian meal plans with our nutritionist, and dermatology care for hormonal acne or hair fall.",
    keywords: ["pcos", "pcod", "hormones", "insulin", "irregular periods", "acne", "weight", "metabolic"],
  },
  {
    path: "/services/menopause",
    title: "Menopause & Perimenopause Clinic",
    summary: "Midlife care for hot flushes, night sweats, sleep changes, mood, and bone health.",
    details:
      "Evidence-based perimenopause and menopause consultations covering cycle changes in your 40s and 50s, vasomotor symptoms, sleep disruption, bone density, cardiovascular screening, and doctor-guided midlife care options.",
    keywords: ["menopause", "perimenopause", "hot flushes", "night sweats", "midlife", "bone health", "midlife care"],
  },
  {
    path: "/services/womens-health-check",
    title: "Women's Health Check & Pap Smear",
    summary: "Annual gynaecology check-ups, Pap smear cervical screening, and clinical breast exams.",
    details:
      "Preventive screening visits including Pap smear and HPV testing as clinically indicated, clinical breast examination, blood pressure and metabolic checks, and cycle wellness review.",
    keywords: ["health check", "pap smear", "hpv", "cervical screening", "breast exam", "preventive", "annual checkup"],
  },
  {
    path: "/services/pelvic-floor-physiotherapy",
    title: "Pelvic Floor Physiotherapy & Recovery",
    summary: "30-minute physiotherapy for bladder leaks, pelvic pain, vaginismus, and postpartum core recovery.",
    details:
      "Led by pelvic floor physiotherapist Dr. Jasmine Flora. Treats urinary incontinence, pelvic organ prolapse support, vaginismus, diastasis recti, pregnancy back/pelvic pain, and C-section or vaginal birth recovery.",
    keywords: ["pelvic floor", "physiotherapy", "physio", "vaginismus", "incontinence", "bladder", "postpartum", "diastasis"],
  },
  {
    path: "/services/nutrition-counselling",
    title: "Clinical Nutrition Counselling",
    summary: "30-minute Indian meal planning for PCOS, fertility, pregnancy, thyroid, and menopause.",
    details:
      "Practical, sustainable South and North Indian home-food nutrition plans led by Ms. Priyanka Savina for PCOS insulin resistance, thyroid balance, pre-conception, pregnancy, breastfeeding, and skin/hair nutrition.",
    keywords: ["nutrition", "dietitian", "nutritionist", "diet", "meal plan", "pcos diet", "thyroid", "weight", "priyanka"],
  },
  {
    path: "/services/dermatology",
    title: "Clinical Dermatology & Skin Care",
    summary: "Hormonal acne, pigmentation, melasma, hair fall, and pregnancy-safe skin care.",
    details:
      "Dermatology consultations coordinated with gynaecology and clinical nutrition for adult hormonal acne, PCOS skin changes, postpartum hair fall, melasma, and safe dermatology routines during pregnancy and breastfeeding.",
    keywords: ["dermatology", "dermatologist", "skin", "acne", "hair fall", "pigmentation", "melasma", "scalp"],
  },
  {
    path: "/services/adolescent-health",
    title: "Adolescent & Teen Health Clinic",
    summary: "Gentle first gynaecology visits for puberty, period pain, irregular teen cycles, and HPV guidance.",
    details:
      "Private, reassuring parent-and-teen consultations for menstrual cramps, heavy or irregular periods, early PCOS signs, acne, nutrition, and cervical cancer prevention advice.",
    keywords: ["adolescent", "teen", "teenager", "puberty", "first period", "daughter", "hpv vaccine"],
  },
  {
    path: "/services/psychology",
    title: "Psychology & Psychiatry (Mental Health)",
    summary: "30-minute therapy and 60-minute psychiatry consultations for anxiety, postpartum mood, and stress.",
    details:
      "Confidential counselling and psychiatric care tailored to women's life transitions, including perinatal and postpartum mood changes, fertility stress, pregnancy loss, PMDD, relationship stress, and burnout.",
    keywords: ["psychology", "psychiatry", "therapy", "therapist", "counselling", "anxiety", "postpartum depression", "mental health"],
  },
  {
    path: "/services/fertility-clinic",
    title: "Fertility & Pre-Conception Care",
    summary: "Pre-conception evaluations, follicular tracking scans, and fertility workups in Indiranagar.",
    details:
      "Structured fertility consultations, hormone testing, in-clinic follicular ultrasound tracking, and partner guidance before pursuing advanced assisted reproduction.",
    keywords: ["fertility", "conceive", "trying to conceive", "ttc", "follicular scan", "infertility", "preconception"],
  },
];

type SearchDoc = {
  path: string;
  title: string;
  body: string;
  tags: string;
};

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for",
  "from", "get", "have", "how", "i", "if", "in", "is", "it", "me", "my", "of",
  "on", "or", "our", "should", "the", "their", "there", "to", "what", "when",
  "where", "which", "who", "with", "you", "your",
]);

const SYNONYMS: Record<string, string[]> = {
  gynec: ["gynaecologist", "gynaecology", "obgyn"],
  gynecologist: ["gynaecologist", "gynaecology", "obgyn"],
  gynecology: ["gynaecology", "obgyn"],
  obgyn: ["gynaecologist", "gynaecology", "obstetrics"],
  pcod: ["pcos", "hormones", "metabolic"],
  pcos: ["pcod", "hormones", "metabolic", "irregular"],
  pregnant: ["pregnancy", "prenatal", "antenatal", "obstetrics"],
  cost: ["price", "fee", "fees", "package", "rupees"],
  price: ["cost", "fee", "fees", "package"],
  fee: ["fees", "cost", "price"],
  fees: ["fee", "cost", "price"],
  hours: ["timings", "open", "monday", "saturday", "schedule"],
  timings: ["hours", "open", "monday", "saturday"],
  location: ["address", "indiranagar", "directions", "map", "bengaluru"],
  address: ["location", "indiranagar", "13th", "bengaluru"],
  bangalore: ["bengaluru", "indiranagar"],
  physio: ["physiotherapy", "pelvic"],
  diet: ["nutrition", "nutritionist", "meal"],
  skin: ["dermatology", "dermatologist", "acne", "hair"],
  mental: ["psychology", "psychiatry", "therapy", "counselling"],
  unmarried: ["confidential", "private", "marital"],
  scan: ["ultrasound", "follicular", "pelvic"],
  book: ["appointment", "booking", "slot", "video"],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9₹]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

async function safeGetPosts() {
  try {
    return await Promise.race([
      getPosts(),
      new Promise<Awaited<ReturnType<typeof getPosts>>>((resolve) => setTimeout(() => resolve([]), 1500)),
    ]);
  } catch {
    return [];
  }
}

async function buildSearchCorpus(): Promise<SearchDoc[]> {
  const [doctors, posts] = await Promise.all([getDoctors(), safeGetPosts()]);
  const fullAddress = `${clinic.streetAddress}, ${clinic.city} ${clinic.postalCode}, Karnataka, India`;
  const docs: SearchDoc[] = [];

  // 1. Core Clinic Overview & Contact
  docs.push({
    path: "/contact",
    title: "MyStree Clinic Location, Timings, Contact & Booking",
    tags: "address location hours timings phone whatsapp email directions map indiranagar bengaluru book appointment video",
    body: [
      `# MyStree Women's Health Clinic, Indiranagar, Bengaluru`,
      "",
      `- **Address:** ${fullAddress} (just off 100 Feet Road; accessible from Domlur, Jeevan Bhima Nagar, HAL, Old Airport Road, Ulsoor, Koramangala)`,
      `- **Clinic Hours:** Monday to Saturday, 9:00 am to 8:00 pm`,
      `- **Phone & WhatsApp:** ${clinic.telephoneDisplay}`,
      `- **Email:** ${clinic.email}`,
      `- **Google Maps:** ${clinic.mapsPlaceUrl}`,
      `- **Online Booking:** https://my-stree.com/booking (in-clinic visits in Indiranagar and private video consultations)`,
      `- **Consultation Durations:** 15 minutes with doctors (OB-GYN / Dermatology); 30 minutes for nutrition, pelvic physiotherapy, yoga therapy & psychology; 60 minutes for psychiatry.`,
    ].join("\n"),
  });

  // 2. Services
  for (const svc of AGENT_SERVICES) {
    docs.push({
      path: svc.path,
      title: svc.title,
      tags: svc.keywords.join(" "),
      body: [`# ${svc.title}`, "", svc.summary, "", svc.details, "", `- Book online: https://my-stree.com/booking`].join("\n"),
    });
  }

  // 3. Public Fixed-Price Care Packages (excluding mtp-care per compliance policy)
  for (const pkg of PACKAGES.filter((p) => p.slug !== "mtp-care")) {
    const itemsList = pkg.items
      .map((item) => {
        const cleanName = item.name.replace(/^0\d\s+/, "");
        return item.detail ? `- ${cleanName}: ${item.detail}` : `- ${cleanName}`;
      })
      .join("\n");
    docs.push({
      path: `/packages/${pkg.slug}`,
      title: `${pkg.name} (${pkg.priceDisplay})`,
      tags: `package price cost fee ${pkg.name} ${pkg.priceNote ?? ""} ${pkg.tagline}`,
      body: [
        `# ${pkg.name}`,
        "",
        `- **Published Price:** ${pkg.priceDisplay}${pkg.priceNote ? ` (${pkg.priceNote})` : ""}`,
        `- **Summary:** ${pkg.tagline}`,
        "",
        "## What is included",
        itemsList,
        "",
        `- **Note:** ${pkg.terms[0] ?? ""}`,
      ].join("\n"),
    });
  }

  // 4. Clinicians / Doctors
  for (const doc of doctors) {
    const creds = doc.credentials?.length ? doc.credentials.join(" · ") : "";
    const langs = doc.languages?.length ? doc.languages.join(", ") : "";
    docs.push({
      path: `/doctors/${doc.slug}`,
      title: `${doc.name}, ${doc.title}`,
      tags: `doctor clinician specialist ${doc.name} ${doc.specialty} ${doc.title} ${creds}`,
      body: [
        `# ${doc.name}`,
        "",
        `- **Role:** ${doc.title}`,
        `- **Specialty:** ${doc.specialty}`,
        creds ? `- **Credentials:** ${creds}` : null,
        langs ? `- **Languages:** ${langs}` : null,
        doc.bio ? `\n${doc.bio}` : null,
        doc.bookingUrl ? `\n- **Book appointment:** ${doc.bookingUrl}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
    });
  }

  // 5. Homepage SEO/AEO/GEO FAQs
  for (const faq of HOME_FAQ_ITEMS) {
    docs.push({
      path: `/#faq`,
      title: faq.question,
      tags: `faq question indiranagar clinic ${faq.id}`,
      body: [`### ${faq.question}`, "", faq.answer].join("\n"),
    });
  }

  // 6. Full 125-question Clinical FAQ Knowledge Base
  for (const cat of FAQ_CATEGORIES) {
    for (const faq of cat.faqs) {
      docs.push({
        path: `/faqs#${cat.id}`,
        title: `${faq.question} (${cat.shortTitle})`,
        tags: `faq ${cat.title} ${cat.shortTitle}`,
        body: [
          `### ${faq.question}`,
          "",
          faq.answer,
          faq.internalLink ? `\n- Related page: ${SITE_URL}${faq.internalLink.href}` : null,
        ]
          .filter(Boolean)
          .join("\n"),
      });
    }
  }

  // 7. Published Clinician Articles
  for (const post of posts) {
    const title = plainText(post.title);
    const excerpt = plainText(post.excerpt);
    docs.push({
      path: `/blog/${post.slug}`,
      title,
      tags: `blog article guide ${post.slug.replace(/-/g, " ")}`,
      body: [`# ${title}`, "", excerpt].join("\n"),
    });
  }

  return docs;
}

export async function searchAgentCorpus(rawQuery: string, limit = 6): Promise<{ query: string; markdown: string; matchCount: number }> {
  const query = rawQuery.trim();
  const clampedLimit = Math.max(1, Math.min(limit, 12));

  if (!query) {
    const overview = [
      agentFrontMatter(),
      `# MyStree Search for Agents`,
      "",
      `Send keywords or natural-language questions about MyStree Women's Health Clinic (Indiranagar, Bengaluru) using \`GET /.well-known/search?q={query}\` or \`POST /.well-known/search\`.`,
      "",
      "## Example queries",
      `- \`${SITE_URL}/.well-known/search?q=PCOS+doctor+Indiranagar\``,
      `- \`${SITE_URL}/.well-known/search?q=consultation+fees+and+care+packages\``,
      `- \`${SITE_URL}/.well-known/search?q=clinic+address+and+timings\``,
      `- \`${SITE_URL}/.well-known/search?q=can+unmarried+women+visit+for+gynaecology\``,
      "",
      `For the full Markdown site directory, fetch [${SITE_URL}/llms.txt](${SITE_URL}/llms.txt).`,
    ].join("\n");
    return { query: "", markdown: overview, matchCount: 0 };
  }

  const docs = await buildSearchCorpus();
  const baseTokens = tokenize(query);
  const expanded = new Set<string>(baseTokens);
  for (const tok of baseTokens) {
    for (const syn of SYNONYMS[tok] ?? []) expanded.add(syn);
  }
  const queryLower = query.toLowerCase();

  const scored: Array<{ doc: SearchDoc; rawScore: number }> = [];

  for (const doc of docs) {
    const titleLower = doc.title.toLowerCase();
    const tagsLower = doc.tags.toLowerCase();
    const bodyLower = doc.body.toLowerCase();
    let score = 0;

    if (queryLower.length >= 4 && (titleLower.includes(queryLower) || bodyLower.includes(queryLower))) {
      score += titleLower.includes(queryLower) ? 14 : 7;
    }

    let matchedBase = 0;
    for (const tok of baseTokens) {
      let hit = false;
      if (titleLower.includes(tok)) {
        score += 5;
        hit = true;
      }
      if (tagsLower.includes(tok)) {
        score += 3;
        hit = true;
      }
      if (bodyLower.includes(tok)) {
        score += 2;
        hit = true;
      }
      if (hit) matchedBase += 1;
    }

    for (const tok of expanded) {
      if (baseTokens.includes(tok)) continue;
      if (titleLower.includes(tok)) score += 2.2;
      else if (tagsLower.includes(tok)) score += 1.4;
      else if (bodyLower.includes(tok)) score += 0.8;
    }

    // Coverage bonus when most query terms match the same passage
    if (baseTokens.length > 1 && matchedBase > 0) {
      score *= 1 + (matchedBase / baseTokens.length) * 0.55;
    }

    if (score > 0) {
      scored.push({ doc, rawScore: score });
    }
  }

  scored.sort((a, b) => b.rawScore - a.rawScore);

  // Deduplicate identical titles/paths while preserving highest-scoring entry
  const seen = new Set<string>();
  const top: Array<{ doc: SearchDoc; rawScore: number }> = [];
  for (const item of scored) {
    const key = `${item.doc.path}::${item.doc.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    top.push(item);
    if (top.length >= clampedLimit) break;
  }

  if (top.length === 0) {
    const empty = [
      agentFrontMatter(),
      `# Search results for: "${query}"`,
      "",
      `No exact passages matched "${query}". Try searching by specialty (gynaecology, pregnancy, PCOS, menopause, pelvic physiotherapy, nutrition, dermatology, psychology), doctor name, care package, or clinic location/timings.`,
      "",
      `- Full site directory: ${SITE_URL}/llms.txt`,
      `- Contact & booking: ${clinic.telephoneDisplay} · https://my-stree.com/booking`,
    ].join("\n");
    return { query, markdown: empty, matchCount: 0 };
  }

  const maxScore = top[0].rawScore;
  const sections = top.map(({ doc, rawScore }) => {
    const normalized = Math.min(1, rawScore / maxScore).toFixed(3);
    const cleanPath = doc.path.replace(/^\//, "") || "index";
    return [
      `## ${cleanPath} (score: ${normalized})`,
      `URL: ${SITE_URL}${doc.path}`,
      "",
      doc.body,
    ].join("\n");
  });

  const markdown = [
    agentFrontMatter(),
    `# Search results for: "${query}"`,
    "",
    sections.join("\n\n---\n\n"),
    "",
  ].join("\n");

  return { query, markdown, matchCount: top.length };
}

/**
 * Renders a clean, token-efficient Markdown representation for key MyStree
 * pages when an AI agent negotiates `Accept: text/markdown`.
 */
export async function renderPathAsMarkdown(pathname: string): Promise<string | null> {
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const fullAddress = `${clinic.streetAddress}, ${clinic.city} ${clinic.postalCode}, Karnataka, India`;

  if (normalized === "/") {
    const doctors = await getDoctors();
    const publicPackages = PACKAGES.filter((p) => p.slug !== "mtp-care");
    return [
      agentFrontMatter(),
      `# MyStree: Women's Health Clinic in Indiranagar, Bengaluru`,
      "",
      `> Women's health care that always feels personal. Gynaecology, pregnancy, PCOS, menopause, clinical nutrition, pelvic floor physiotherapy, dermatology, and mental health under one roof at ${fullAddress}.`,
      "",
      `- **Clinic Hours:** Monday to Saturday, 9:00 am to 8:00 pm`,
      `- **Phone & WhatsApp:** ${clinic.telephoneDisplay}`,
      `- **Book Online:** https://my-stree.com/booking`,
      "",
      "## Core Services",
      ...AGENT_SERVICES.map((s) => `- [${s.title}](${SITE_URL}${s.path}): ${s.summary}`),
      "",
      "## Care Team",
      ...doctors.slice(0, 6).map((d) => `- [${d.name}](${SITE_URL}/doctors/${d.slug}): ${d.title}`),
      `- [View all ${doctors.length} clinicians](${SITE_URL}/doctors)`,
      "",
      "## Fixed-Price Care Packages",
      ...publicPackages.map((p) => `- [${p.name}](${SITE_URL}/packages/${p.slug}): ${p.priceDisplay}${p.priceNote ? ` (${p.priceNote})` : ""}: ${p.tagline}`),
      "",
      "## Frequently Asked Questions",
      ...HOME_FAQ_ITEMS.map((f) => `### ${f.question}\n\n${f.answer}\n`),
    ].join("\n");
  }

  const matchedService = AGENT_SERVICES.find((s) => s.path === normalized);
  if (matchedService) {
    return [
      agentFrontMatter(),
      `# ${matchedService.title} at MyStree Indiranagar`,
      "",
      `URL: ${SITE_URL}${matchedService.path}`,
      "",
      matchedService.summary,
      "",
      matchedService.details,
      "",
      `- **Clinic:** ${fullAddress}`,
      `- **Hours:** Monday to Saturday, 9:00 am to 8:00 pm`,
      `- **Phone & WhatsApp:** ${clinic.telephoneDisplay}`,
      `- **Book Online:** https://my-stree.com/booking`,
    ].join("\n");
  }

  if (normalized.startsWith("/doctors/")) {
    const slug = normalized.slice("/doctors/".length);
    const doctors = await getDoctors();
    const doc = doctors.find((d) => d.slug === slug);
    if (!doc) return null;
    return [
      agentFrontMatter(),
      `# ${doc.name}, MyStree Indiranagar`,
      "",
      `URL: ${SITE_URL}/doctors/${doc.slug}`,
      "",
      `- **Role:** ${doc.title}`,
      `- **Specialty:** ${doc.specialty}`,
      doc.credentials?.length ? `- **Credentials:** ${doc.credentials.join(" · ")}` : null,
      doc.languages?.length ? `- **Languages:** ${doc.languages.join(", ")}` : null,
      doc.bio ? `\n## Clinical Profile\n\n${doc.bio}` : null,
      doc.bookingUrl ? `\n- **Book appointment:** ${doc.bookingUrl}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (normalized === "/doctors" || normalized === "/team") {
    const doctors = await getDoctors();
    return [
      agentFrontMatter(),
      `# MyStree Care Team, Indiranagar, Bengaluru`,
      "",
      `URL: ${SITE_URL}${normalized}`,
      "",
      ...doctors.map(
        (d) =>
          `- [${d.name}](${SITE_URL}/doctors/${d.slug}): ${d.title}${d.credentials.length ? ` (${d.credentials.join(", ")})` : ""}`,
      ),
    ].join("\n");
  }

  if (normalized.startsWith("/packages/")) {
    const slug = normalized.slice("/packages/".length);
    const pkg = PACKAGES.find((p) => p.slug === slug);
    if (!pkg) return null;
    return [
      agentFrontMatter(),
      `# ${pkg.name}: MyStree Care Package`,
      "",
      `URL: ${SITE_URL}/packages/${pkg.slug}`,
      "",
      `- **Price:** ${pkg.priceDisplay}${pkg.priceNote ? ` (${pkg.priceNote})` : ""}`,
      `- **Overview:** ${pkg.tagline}`,
      "",
      "## Included Care",
      ...pkg.items.map((item) => {
        const cleanName = item.name.replace(/^0\d\s+/, "");
        return item.detail ? `- **${cleanName}:** ${item.detail}` : `- **${cleanName}**`;
      }),
      "",
      `- **Book Online:** https://my-stree.com/booking`,
    ].join("\n");
  }

  if (normalized === "/faqs" || normalized === "/faq") {
    return [
      agentFrontMatter(),
      `# Women's Health FAQs from MyStree Indiranagar, Bengaluru`,
      "",
      `URL: ${SITE_URL}/faqs`,
      "",
      ...FAQ_CATEGORIES.map((cat) =>
        [
          `## ${cat.title}`,
          "",
          ...cat.faqs.map((f) => `### ${f.question}\n\n${f.answer}\n`),
        ].join("\n"),
      ),
    ].join("\n");
  }

  if (normalized === "/about" || normalized === "/contact") {
    return [
      agentFrontMatter(),
      `# MyStree Women's Health Clinic, Indiranagar, Bengaluru`,
      "",
      `URL: ${SITE_URL}${normalized}`,
      "",
      `- **Address:** ${fullAddress}`,
      `- **Hours:** Monday to Saturday, 9:00 am to 8:00 pm`,
      `- **Phone & WhatsApp:** ${clinic.telephoneDisplay}`,
      `- **Email:** ${clinic.email}`,
      `- **Google Maps:** ${clinic.mapsPlaceUrl}`,
      `- **Book Online:** https://my-stree.com/booking`,
      "",
      `Use \`${AGENT_ENDPOINT_TEMPLATE}\` to query specific clinical topics, doctors, packages, or FAQs.`,
    ].join("\n");
  }

  return null;
}
