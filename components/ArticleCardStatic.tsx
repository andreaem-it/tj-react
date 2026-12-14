import Image from "next/image";
import Link from "next/link";
import { getCategoryUrlSlugFromWpSlug, type PostListItem } from "@/lib/api";
import { BLUR_DATA_URL } from "@/lib/constants";
import { withCloudflareImageAspect } from "@/lib/cloudflareImageUrl";

interface ArticleCardStaticProps {
  post: PostListItem;
  priority?: boolean;
  sizes?: string;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = Math.max(0, now.getTime() - d.getTime());
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 60) return `${diffMins} min fa`;
  if (diffHours < 24) return `${diffHours} ore fa`;
  if (diffDays < 7) return `${diffDays} giorni fa`;
  return d.toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" });
}

export default function ArticleCardStatic({ post, priority, sizes = "(min-width: 1280px) 608px, (min-width: 768px) 50vw, 100vw" }: ArticleCardStaticProps) {
  const categoryUrlSlug = getCategoryUrlSlugFromWpSlug(post.categorySlug);
  const href = `/${categoryUrlSlug}/${post.slug}`;
  const categoryHref = `/${categoryUrlSlug}`;

  return (
    <article className="flex flex-col group">
      {/* `aria-label` sul link immagine: l'`alt` proviene dal CMS ed è spesso
          vuoto, e in quel caso il link non aveva alcun nome accessibile. Il
          titolo è la destinazione, quindi è il nome corretto. */}
      <Link
        href={href}
        prefetch={false}
        aria-label={post.title}
        className="block overflow-hidden rounded-lg aspect-[16/10] relative bg-content-bg"
      >
        {post.imageUrl ? (
          <Image
            src={withCloudflareImageAspect(post.imageUrl, 16, 10)}
            alt={post.imageAlt}
            fill
            className="object-cover transition-transform md:group-hover:scale-105"
            sizes={sizes}
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
          />
        ) : (
          <div className="absolute inset-0 bg-sidebar-bg" />
        )}
      </Link>
      <div className="pt-2">
        <Link href={categoryHref} className="text-accent text-xs font-semibold uppercase tracking-wide hover:underline">
          {post.categoryName}
        </Link>
        <Link href={href} prefetch={false}>
          <h2 className="text-foreground font-bold text-base mt-1 line-clamp-2 min-h-11 hover:text-accent transition-colors">
            {post.title}
          </h2>
        </Link>
        <time className="text-muted text-sm mt-1 block" dateTime={post.date}>
          {formatDate(post.date)}
        </time>
      </div>
    </article>
  );
}
