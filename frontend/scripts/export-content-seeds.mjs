/**
 * Export the site's committed content to the backend's seed files.
 *
 *   node scripts/export-content-seeds.mjs [outDir]
 *
 * Reads the same TypeScript modules the pages render from (doctors, care
 * packages, FAQ topics) and writes them as JSON in the shapes the Python
 * content API serves, so the database starts identical to the live site.
 * outDir defaults to ../backend/seeds (the repo layout is frontend/ beside
 * backend/).
 *
 * Doctors are written as snake_case rows, the same contract as the Supabase
 * `doctors` table (backend/supabase/migrations/0001_doctors.sql) and the
 * validator in src/lib/doctors-repository.ts. Packages and FAQ topics keep the
 * frontend's own field names, so the site can use them without remapping.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(process.argv[2] ?? join(root, "..", "backend", "seeds"));
const jiti = createJiti(import.meta.url, { alias: { "@/": join(root, "src") + "/" } });

const { seedDoctors } = await jiti.import(join(root, "src/lib/doctors.ts"));
const { PACKAGES } = await jiti.import(join(root, "src/lib/packages.ts"));
const { FAQ_TOPICS } = await jiti.import(join(root, "src/lib/faq-hub.ts"));

const doctors = seedDoctors.map((d, index) => ({
  slug: d.slug,
  sort_order: index,
  published: true,
  category: d.category,
  name: d.name,
  title: d.title,
  specialty: d.specialty,
  image: d.image,
  bio: d.bio,
  background: d.background ?? null,
  credentials: [...d.credentials],
  languages: d.languages ? [...d.languages] : null,
  experience: d.experience ? [...d.experience] : null,
  action_label: d.actionLabel ?? null,
  booking_url: d.bookingUrl ?? null,
  founder: d.founder === true,
  practises_elsewhere: d.practisesElsewhere === true,
}));

const packages = PACKAGES.map((pkg, index) => ({ ...pkg, sortOrder: index, published: true }));

const faqTopics = FAQ_TOPICS.map((topic, index) => ({
  id: topic.id,
  label: topic.label,
  sortOrder: index,
  entries: topic.entries.map((entry) => ({ question: entry.question, answer: entry.answer })),
}));

mkdirSync(outDir, { recursive: true });
const write = (name, data) => {
  writeFileSync(join(outDir, name), JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`${name}: ${data.length} records`);
};
write("doctors.json", doctors);
write("packages.json", packages);
write("faq_topics.json", faqTopics);
