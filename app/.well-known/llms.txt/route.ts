import { buildLlmsGuide } from "@/lib/llmsGuide";

export const revalidate = 3600;

export async function GET() {
  return new Response(buildLlmsGuide(), {
    status: 200,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "x-content-type-options": "nosniff",
    },
  });
}
