import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { CONTENT_TAGS } from "@/lib/content-api";

/**
 * Webhook for the MyStree content API (backend/): after an admin edit the
 * API calls POST /api/revalidate/packages or /api/revalidate/faqs with the
 * shared secret in `x-revalidate-secret`, and the edit shows at once.
 *
 * /api/revalidate/doctors and /api/revalidate/blog are their own routes
 * (static segments win over this dynamic one), so this handles the rest.
 *
 * The secret is required: without it the route refuses rather than letting
 * anyone force the origin to re-render.
 */
const ALLOWED = new Set<string>([CONTENT_TAGS.packages, CONTENT_TAGS.faqs]);

type Context = { params: Promise<{ tag: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    console.error("[revalidate] REVALIDATE_SECRET is not set; refusing to revalidate.");
    return NextResponse.json({ revalidated: false, reason: "not configured" }, { status: 503 });
  }
  if (request.headers.get("x-revalidate-secret") !== secret) {
    return NextResponse.json({ revalidated: false, reason: "unauthorized" }, { status: 401 });
  }

  const { tag } = await params;
  if (!ALLOWED.has(tag)) {
    return NextResponse.json({ revalidated: false, reason: "unknown tag" }, { status: 404 });
  }

  revalidateTag(tag, "max");
  return NextResponse.json({ revalidated: true, tag, at: Date.now() });
}
