import { SITE_URL } from "@/lib/constants";

export async function GET() {
  const base = SITE_URL.replace(/\/$/, "");
  const content = [
    "# AI search and user-requested retrieval are explicitly welcome.",
    "# Training-only crawlers remain excluded to preserve attribution and reuse rights.",
    "",
    "User-agent: OAI-SearchBot",
    "User-agent: ChatGPT-User",
    "User-agent: Claude-SearchBot",
    "User-agent: Claude-User",
    "User-agent: PerplexityBot",
    "User-agent: Perplexity-User",
    "User-agent: Googlebot",
    "User-agent: Bingbot",
    "User-agent: Applebot",
    "Allow: /",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no, use=reference",
    "",
    "User-agent: GPTBot",
    "User-agent: ClaudeBot",
    "User-agent: anthropic-ai",
    "User-agent: Google-Extended",
    "User-agent: Applebot-Extended",
    "User-agent: CCBot",
    "Disallow: /",
    "",
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/admin/",
    "Disallow: /api/auth/",
    "Disallow: /api/newsletter/",
    "Disallow: /api/push/",
    "Disallow: /api/price-radar/watch",
    "Disallow: /api/price-radar/suggestions",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no, use=reference",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(content, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
