import { extractSources } from "@/lib/content/sources";
import { sanitizeRichHtml } from "@/lib/sanitizeRichHtml";
import { htmlToMarkdown } from "@/lib/markdown";

export interface ArticleMarkdownInput {
  title: string;
  canonicalUrl: string;
  authorName: string;
  date: string;
  modified?: string;
  categoryName: string;
  excerpt?: string;
  content: string;
}

function isoDate(value: string | undefined): string | null {
  if (!value?.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function articleToMarkdown(article: ArticleMarkdownInput): string {
  const published = isoDate(article.date);
  const modified = isoDate(article.modified);
  const safeContent = sanitizeRichHtml(article.content);
  const body = htmlToMarkdown(safeContent);
  const sources = extractSources(safeContent);
  const metadata = [
    `- URL canonico: ${article.canonicalUrl}`,
    `- Autore: ${article.authorName}`,
    published ? `- Pubblicato: ${published}` : null,
    modified ? `- Modificato: ${modified}` : null,
    `- Categoria: ${article.categoryName}`,
  ].filter((line): line is string => Boolean(line));
  const sourceSection = sources.length
    ? `## Fonti\n\n${sources
        .map((source) => `- [${source.name.replace(/[\[\]]/g, "\\$&")}](${source.url})`)
        .join("\n")}`
    : null;

  return [
    `# ${article.title}`,
    metadata.join("\n"),
    article.excerpt?.trim() ? `> ${article.excerpt.trim()}` : null,
    body,
    sourceSection,
  ]
    .filter((section): section is string => Boolean(section))
    .join("\n\n") + "\n";
}
