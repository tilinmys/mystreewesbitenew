import type { NextRequest } from "next/server";

import { markdownHeaders, renderPathAsMarkdown } from "@/lib/agent-search";

export const dynamic = "force-dynamic";

/*
 * Internal Markdown renderer reached via src/proxy.ts when an AI agent
 * explicitly negotiates `Accept: text/markdown` on a MyStree marketing route.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug?: string[] }> },
) {
  const { slug } = await context.params;
  const path = slug && slug.length > 0 ? `/${slug.join("/")}` : "/";
  const markdown = await renderPathAsMarkdown(path);

  if (!markdown) {
    return new Response("Markdown representation not available for this route.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(markdown, {
    status: 200,
    headers: markdownHeaders(markdown),
  });
}
