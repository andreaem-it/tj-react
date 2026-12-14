import type { PostListItem } from "./api";

export type ArticleCardData = Pick<PostListItem,
  "id" | "slug" | "title" | "date" | "modified" | "categoryName" | "categorySlug" | "imageUrl" | "imageAlt"
>;

// Limita sia i dati serializzati dal server sia quelli trattenuti durante lo scroll.
export function articleCardData(post: ArticleCardData): ArticleCardData {
  const { id, slug, title, date, modified, categoryName, categorySlug, imageUrl, imageAlt } = post;
  return { id, slug, title, date, ...(modified ? { modified } : {}), categoryName, categorySlug, imageUrl, imageAlt };
}
