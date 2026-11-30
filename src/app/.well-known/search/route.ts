import type { NextRequest } from "next/server";

import { markdownHeaders, searchAgentCorpus } from "@/lib/agent-search";

/*
 * /.well-known/search — Native "Search for Agents" endpoint for MyStree.
 *
 * Implements the open discovery & retrieval contract popularized by
 * Cloudflare's Search for Agents:
 *   - GET  /.well-known/search?q=PCOS+Indiranagar&limit=6
 *   - POST /.well-known/search  (plain text body OR {"q": "...", "limit": 6})
 *
 * Returns relevance-scored Markdown passages from MyStree's authoritative
 * clinical data (never AI-synthesized answers), with Content-Signal and
 * x-markdown-tokens headers.
 */

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const q = sp.get("q") ?? sp.get("query") ?? "";
  const limitRaw = Number(sp.get("limit") ?? "6");
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 12) : 6;

  const { markdown } = await searchAgentCorpus(q, limit);
  return new Response(markdown, {
    status: 200,
    headers: markdownHeaders(markdown),
  });
}

export async function POST(request: NextRequest) {
  let q = request.nextUrl.searchParams.get("q") ?? "";
  let limit = 6;

  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const json = (await request.json()) as { q?: unknown; query?: unknown; limit?: unknown };
      if (typeof json.q === "string") q = json.q;
      else if (typeof json.query === "string") q = json.query;
      if (typeof json.limit === "number" && Number.isFinite(json.limit)) limit = json.limit;
    } else {
      const text = (await request.text()).trim();
      if (text) q = text;
    }
  } catch {
    // Fall back to query-string parameter if body is empty or malformed
  }

  const { markdown } = await searchAgentCorpus(q, limit);
  return new Response(markdown, {
    status: 200,
    headers: markdownHeaders(markdown, "no-store"),
  });
}

export async function HEAD(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const { markdown } = await searchAgentCorpus(q, 6);
  return new Response(null, {
    status: 200,
    headers: markdownHeaders(markdown),
  });
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: "GET, POST, HEAD, OPTIONS",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, HEAD, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept",
    },
  });
}
