import { NextResponse, type NextRequest } from "next/server";

import { isRecord, postContent } from "@/lib/content-api";
import { emptyDraft, toApiBody, validateBooking, type BookingDraft } from "@/lib/package-booking";
import { getPackageBySlug } from "@/lib/packages-repository";

/**
 * POST /api/package-bookings: the booking form's only endpoint.
 *
 * The browser never talks to the content API directly. This route:
 *   1. re-validates with the same rules as the form (lib/package-booking.ts)
 *   2. checks the package exists
 *   3. forwards to {CONTENT_API_URL}/v1/package-bookings with the shared
 *      BOOKING_INTAKE_KEY, so only this server can create requests
 *
 * Answers:
 *   201/200 { reference }            saved; 200 = the same request sent twice
 *   422     { errors }               something the person can fix
 *   503     { fallback: "whatsapp" } API not configured or down: the form
 *                                    offers the request as a WhatsApp message
 *
 * Personal data is never logged here.
 */

const MAX_BODY_BYTES = 8_000;

const DRAFT_KEYS = Object.keys(emptyDraft("")) as (keyof BookingDraft)[];

/** Copy only known fields, with their expected primitive types. O(fields). */
function toDraft(input: Record<string, unknown>): BookingDraft {
  const draft = emptyDraft("");
  for (const key of DRAFT_KEYS) {
    const value = input[key];
    if (key === "consent") draft.consent = value === true;
    else if (typeof value === "string") (draft as Record<string, unknown>)[key] = value.slice(0, 600);
  }
  if (draft.bookingFor !== "someone_else") draft.bookingFor = "self";
  if (draft.contactMethod !== "call") draft.contactMethod = "whatsapp";
  return draft;
}

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "request too large" }, { status: 413 });
  }

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  if (!isRecord(input) || !isRecord(input.draft)) {
    return NextResponse.json({ error: "missing draft" }, { status: 400 });
  }

  // Honeypot: a field people never see. Bots fill it; answer as if saved.
  if (typeof input.website === "string" && input.website.trim()) {
    return NextResponse.json({ reference: null }, { status: 201 });
  }

  const idempotencyKey = typeof input.idempotencyKey === "string" ? input.idempotencyKey : "";
  if (!/^[A-Za-z0-9-]{8,64}$/.test(idempotencyKey)) {
    return NextResponse.json({ error: "missing idempotency key" }, { status: 400 });
  }

  const draft = toDraft(input.draft);
  const errors = validateBooking(draft);
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 });

  const pkg = await getPackageBySlug(draft.packageSlug);
  if (!pkg) return NextResponse.json({ error: "unknown package" }, { status: 404 });

  const key = process.env.BOOKING_INTAKE_KEY;
  const result = await postContent(
    "/v1/package-bookings",
    toApiBody(draft, idempotencyKey),
    key ? { "X-Intake-Key": key } : {},
  );

  if (result.kind === "ok") {
    const reference = isRecord(result.body) && typeof result.body.reference === "string" ? result.body.reference : null;
    return NextResponse.json({ reference }, { status: result.status });
  }
  if (result.kind === "rejected") {
    // The API's stricter rules caught something the shared validator did not
    // (for example a day that has passed in a tab left open overnight).
    return NextResponse.json(
      { formError: "Some details could not be accepted. Check the day you chose, then send again." },
      { status: 422 },
    );
  }
  return NextResponse.json({ fallback: "whatsapp" }, { status: 503 });
}
