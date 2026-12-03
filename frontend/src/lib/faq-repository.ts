import { CONTENT_TAGS, fetchContent, isNonEmptyString, isRecord } from "./content-api";
import { FAQ_TOPICS, type FaqEntry, type FaqTopic, type FaqTopicId } from "./faq-hub";

/**
 * The read path for the /faqs hub: the content API when CONTENT_API_URL is
 * set, otherwise (or on any failure) the committed FAQ_TOPICS.
 *
 * Server-side only. Every question returned here is also emitted as FAQPage
 * structured data, so entries are checked one by one and anything malformed
 * is dropped rather than rendered.
 */

export const FAQS_CACHE_TAG = CONTENT_TAGS.faqs;

function toEntry(value: unknown): FaqEntry | null {
  if (!isRecord(value) || !isNonEmptyString(value.question) || !isNonEmptyString(value.answer)) {
    return null;
  }
  return { question: value.question.trim(), answer: value.answer.trim() };
}

function toTopic(value: unknown): FaqTopic | null {
  if (!isRecord(value) || !isNonEmptyString(value.id) || !isNonEmptyString(value.label)) return null;
  if (!Array.isArray(value.entries)) return null;
  const entries: FaqEntry[] = [];
  for (const raw of value.entries) {
    const entry = toEntry(raw);
    if (entry) entries.push(entry);
  }
  if (!entries.length) return null;
  // Topic ids are anchors and filter keys; a new id from the dashboard works
  // like the built-in ones.
  return { id: value.id as FaqTopicId, label: value.label.trim(), entries };
}

/** FAQ topics in display order, each with its questions in order. */
export async function getFaqTopics(): Promise<readonly FaqTopic[]> {
  const body = await fetchContent("/v1/faq-topics", CONTENT_TAGS.faqs);
  if (body === null) return FAQ_TOPICS;
  if (!Array.isArray(body)) {
    console.error("[faqs] content API did not return an array; serving committed FAQs.");
    return FAQ_TOPICS;
  }

  const topics: FaqTopic[] = [];
  for (const raw of body) {
    const topic = toTopic(raw);
    if (topic) topics.push(topic);
    else console.error(`[faqs] dropped an invalid topic: ${JSON.stringify(raw).slice(0, 200)}`);
  }
  if (!topics.length) {
    console.error("[faqs] content API returned no usable topics; serving committed FAQs.");
    return FAQ_TOPICS;
  }
  return topics;
}
