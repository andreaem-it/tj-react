import { NextResponse } from "next/server";
import { fetchPostBySlug, getCategoryUrlSlugFromWpSlug } from "@/lib/api";
import { SITE_URL } from "@/lib/constants";
import { estimateMarkdownTokens } from "@/lib/markdown";
import { articleToMarkdown } from "@/lib/articleMarkdown";

export const revalidate = 300;

const MARKDOWN_CACHE_CONTROL =
  "public, s-maxage=300, stale-while-revalidate=86400";

function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = (
    searchParams.get("category") ??
    request.headers.get("x-techjournal-markdown-category")
  )?.trim().toLowerCase();
  const slug = (
    searchParams.get("slug") ??
    request.headers.get("x-techjournal-markdown-slug")
  )?.trim();

  if (!category || !slug) {
    return badRequest("Missing required query parameters.");
  }

  let post: Awaited<ReturnType<typeof fetchPostBySlug>>;
  try {
    post = await fetchPostBySlug(slug);
  } catch {
    return NextResponse.json({ error: "Article source unavailable." }, { status: 502 });
  }
  if (!post) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const postCategory = getCategoryUrlSlugFromWpSlug(post.categorySlug).toLowerCase();
  if (postCategory !== category) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const canonicalUrl = `${SITE_URL.replace(/\/$/, "")}/${postCategory}/${post.slug}`;
  const markdown = articleToMarkdown({ ...post, canonicalUrl });

  const headers = new Headers({
    "content-type": "text/markdown; charset=utf-8",
    "cache-control": MARKDOWN_CACHE_CONTROL,
    "x-content-format": "markdown",
    "x-markdown-tokens": String(estimateMarkdownTokens(markdown)),
    Link: `</api>; rel="service-desc", </docs>; rel="service-doc", </.well-known/api-catalog>; rel="api-catalog"`,
  });
  const modified = post.modified?.trim() || post.date;
  const modifiedDate = new Date(modified);
  if (!Number.isNaN(modifiedDate.getTime())) {
    headers.set("last-modified", modifiedDate.toUTCString());
  }

  return new NextResponse(markdown, {
    status: 200,
    headers,
  });
}
