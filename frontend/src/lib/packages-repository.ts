import { CONTENT_TAGS, fetchContent, isNonEmptyString, isRecord, isStringArray } from "./content-api";
import { PACKAGES, type CarePackage } from "./packages";

/**
 * The read path for care packages: the content API when CONTENT_API_URL is
 * set, otherwise (or on any failure) the committed list in lib/packages.ts.
 *
 * Server-side only. The API validates every field on write (backend/app/
 * schemas.py, CarePackageContent); this check only guards against a wrong
 * URL or a half-deployed backend, so a bad answer falls back to the committed
 * packages instead of rendering a broken page.
 */

export const PACKAGES_CACHE_TAG = CONTENT_TAGS.packages;

function isImage(value: unknown): boolean {
  return isRecord(value) && isNonEmptyString(value.src) && typeof value.width === "number";
}

function isCarePackage(value: unknown): value is CarePackage {
  return (
    isRecord(value) &&
    isNonEmptyString(value.slug) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.metaTitle) &&
    isNonEmptyString(value.lead) &&
    isStringArray(value.chips) &&
    isStringArray(value.terms) &&
    Array.isArray(value.items) &&
    Array.isArray(value.steps) &&
    Array.isArray(value.suits) &&
    Array.isArray(value.facts) &&
    Array.isArray(value.stats) &&
    Array.isArray(value.faqs) &&
    isImage(value.image) &&
    isImage(value.glanceImage) &&
    isRecord(value.schema)
  );
}

/** Published packages in display order. One cached request per window. */
export async function getPackages(): Promise<readonly CarePackage[]> {
  const body = await fetchContent("/v1/packages", CONTENT_TAGS.packages);
  if (body === null) return PACKAGES;
  if (!Array.isArray(body)) {
    console.error("[packages] content API did not return an array; serving committed packages.");
    return PACKAGES;
  }

  const packages: CarePackage[] = [];
  for (const item of body) {
    if (isCarePackage(item)) packages.push(item);
    else console.error(`[packages] dropped an invalid package: ${JSON.stringify(item).slice(0, 200)}`);
  }
  if (!packages.length) {
    console.error("[packages] content API returned no usable packages; serving committed packages.");
    return PACKAGES;
  }
  return packages;
}

/**
 * One package by slug. Reads the same cached list as getPackages, so a page
 * and its metadata share one request; an unpublished or deleted package is
 * simply absent (the page then 404s).
 */
export async function getPackageBySlug(slug: string): Promise<CarePackage | undefined> {
  const packages = await getPackages();
  return packages.find((pkg) => pkg.slug === slug);
}
