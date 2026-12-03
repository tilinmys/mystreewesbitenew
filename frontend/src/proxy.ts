import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/*
 * Next.js 16 Proxy — Native "Markdown for Agents" content negotiation.
 *
 * When an AI agent sends `Accept: text/markdown` (without preferring
 * `text/html`) to a supported MyStree marketing route, rewrite internally to
 * `/api/agent-markdown?path=...` so the agent receives clean, token-efficient
 * Markdown with YAML agent front matter, `Content-Signal`, and
 * `x-markdown-tokens` headers.
 *
 * Normal browsers always include `text/html` in `Accept` and bypass this
 * immediately with zero behavioral change.
 */

const MARKDOWN_ELIGIBLE =
  /^\/($|about$|contact$|faqs?$|team$|doctors(\/[^/]+)?$|services\/[^/]+$|clinics\/[^/]+$|packages\/[^/]+$)/;

function prefersMarkdown(acceptHeader: string): boolean {
  const lower = acceptHeader.toLowerCase();
  if (!lower.includes("text/markdown")) return false;
  if (!lower.includes("text/html")) return true;
  // Compare explicit quality weights when both media types appear
  const qOf = (mime: string) => {
    const match = lower.match(new RegExp(`${mime.replace("/", "\\/")}[^,]*;\\s*q=([0-9.]+)`));
    return match ? Number.parseFloat(match[1]) : 1;
  };
  return qOf("text/markdown") > qOf("text/html");
}

export function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }

  const accept = request.headers.get("accept") ?? "";
  if (!prefersMarkdown(accept)) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  if (!MARKDOWN_ELIGIBLE.test(pathname)) {
    return NextResponse.next();
  }

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = pathname === "/" ? "/api/agent-markdown" : `/api/agent-markdown${pathname}`;
  rewriteUrl.search = "";
  return NextResponse.rewrite(rewriteUrl);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|images|brand|\\.well-known|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt).*)",
  ],
};
