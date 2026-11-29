const RESERVED_FIRST_SEGMENTS = new Set([
  ".well-known",
  "api",
  "autore",
  "category",
  "compatibility",
  "price-radar",
  "search",
  "topic",
]);

export function acceptsMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  return acceptHeader
    .toLowerCase()
    .split(",")
    .some((entry) => {
      const [mediaType, ...parameters] = entry.trim().split(";");
      const quality = parameters
        .map((parameter) => parameter.trim())
        .find((parameter) => parameter.startsWith("q="));
      const qualityValue = quality ? Number(quality.slice(2)) : 1;
      return (
        (mediaType === "text/markdown" || mediaType === "application/markdown") &&
        Number.isFinite(qualityValue) &&
        qualityValue > 0
      );
    });
}

export function isLikelyArticlePath(pathname: string): boolean {
  const segments = pathname.split("/").filter(Boolean);
  return segments.length === 2 && !RESERVED_FIRST_SEGMENTS.has(segments[0].toLowerCase());
}
