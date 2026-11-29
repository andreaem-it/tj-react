import { NextRequest, NextResponse } from "next/server";
import { acceptsMarkdown, isLikelyArticlePath } from "@/lib/markdownNegotiation";

export function proxy(request: NextRequest) {
  if (
    (request.method !== "GET" && request.method !== "HEAD") ||
    request.headers.get("x-skip-markdown-rewrite") === "1" ||
    !acceptsMarkdown(request.headers.get("accept"))
  ) {
    return NextResponse.next();
  }

  const pathname = request.nextUrl.pathname;
  const rewriteUrl = request.nextUrl.clone();
  const requestHeaders = new Headers(request.headers);

  if (isLikelyArticlePath(pathname)) {
    const [, category, slug] = pathname.split("/");
    rewriteUrl.pathname = "/api/markdown-article";
    rewriteUrl.search = "";
    rewriteUrl.searchParams.set("category", category);
    rewriteUrl.searchParams.set("slug", slug);
    requestHeaders.set("x-techjournal-markdown-category", category);
    requestHeaders.set("x-techjournal-markdown-slug", slug);
  } else {
    const originalPath = `${pathname}${request.nextUrl.search}`;
    rewriteUrl.pathname = "/api/markdown-page";
    rewriteUrl.search = "";
    rewriteUrl.searchParams.set("path", originalPath);
    requestHeaders.set("x-techjournal-markdown-path", originalPath);
  }

  const response = NextResponse.rewrite(rewriteUrl, {
    request: { headers: requestHeaders },
  });
  response.headers.set("vary", "Accept");
  return response;
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|_next(?:/|$)|\.well-known(?:/|$)|.*\\.(?:xml|json|txt|webmanifest|png|jpe?g|webp|avif|svg|ico|css|js|woff2?|mp3|mp4)$).*)",
  ],
};
