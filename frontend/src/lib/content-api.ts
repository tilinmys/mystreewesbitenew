/**
 * Client for the MyStree content API (backend/, Python/FastAPI).
 *
 * Server-side only: reads process.env and is imported by repositories that
 * server components call. Never import it from a "use client" module.
 *
 * Wiring:
 *   CONTENT_API_URL   base URL of the API, e.g. https://api.my-stree.com
 *                     (unset = the site renders its committed content, exactly
 *                     as before the backend existed)
 *
 * Every read is cached in the Next data cache under a tag (`doctors`,
 * `packages`, `faqs`) for CONTENT_REVALIDATE_SECONDS; the backend calls
 * POST /api/revalidate/{tag} after an admin edit to refresh it at once.
 *
 * Failure policy, shared with doctors-repository: a missing variable, a
 * timeout, a non-2xx answer or a body of the wrong shape returns `null`, and
 * the caller serves its committed fallback. A content outage must never take
 * a clinic page down.
 */

export const CONTENT_REVALIDATE_SECONDS = 300;

/** Give up on a slow API quickly; the fallback is always ready. */
const TIMEOUT_MS = 5000;

export const CONTENT_TAGS = {
  doctors: "doctors",
  packages: "packages",
  faqs: "faqs",
} as const;

export type ContentTag = (typeof CONTENT_TAGS)[keyof typeof CONTENT_TAGS];

function baseUrl(): string | null {
  const url = process.env.CONTENT_API_URL?.trim().replace(/\/+$/, "");
  return url ? url : null;
}

export function contentApiConfigured(): boolean {
  return baseUrl() !== null;
}

/**
 * GET {CONTENT_API_URL}{path}. Returns the parsed JSON, or null (logged) when
 * the API is not configured or the request fails for any reason.
 */
export async function fetchContent(path: string, tag: ContentTag): Promise<unknown | null> {
  const base = baseUrl();
  if (!base) return null;

  try {
    const response = await fetch(`${base}${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [tag] },
    });
    if (!response.ok) {
      console.error(`[content-api] GET ${path} answered ${response.status}; serving committed content.`);
      return null;
    }
    return (await response.json()) as unknown;
  } catch (error) {
    console.error(`[content-api] GET ${path} failed; serving committed content.`, error);
    return null;
  }
}

/* ------------------------------------------------------ shape helpers */

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/* --------------------------------------------------------------- writes */

export type PostResult =
  | { kind: "ok"; status: number; body: unknown }
  | { kind: "rejected"; status: number; body: unknown }
  | { kind: "unavailable" };

/**
 * POST JSON to the content API, never cached. "unavailable" covers a missing
 * CONTENT_API_URL, a timeout, a network error and a 5xx/401 answer, so the
 * caller can offer its fallback; "rejected" is a 4xx the user can fix.
 * Never logs the request body (it may hold personal data).
 */
export async function postContent(
  path: string,
  body: unknown,
  headers: Record<string, string> = {},
): Promise<PostResult> {
  const base = baseUrl();
  if (!base) return { kind: "unavailable" };

  try {
    const response = await fetch(`${base}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    if (response.ok) return { kind: "ok", status: response.status, body: payload };
    if (response.status >= 500 || response.status === 401 || response.status === 403) {
      console.error(`[content-api] POST ${path} answered ${response.status}.`);
      return { kind: "unavailable" };
    }
    return { kind: "rejected", status: response.status, body: payload };
  } catch (error) {
    console.error(`[content-api] POST ${path} failed.`, error instanceof Error ? error.name : "error");
    return { kind: "unavailable" };
  }
}
