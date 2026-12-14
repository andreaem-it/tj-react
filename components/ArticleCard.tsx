"use client";

import Image from "next/image";
import TjLink from "@/components/TjLink";
import { useState } from "react";
import type { ArticleCardData } from "@/lib/articleCardData";
import { getCategoryUrlSlugFromWpSlug } from "@/lib/categorySlugs";
import { BLUR_DATA_URL } from "@/lib/constants";
import { withCloudflareImageAspect } from "@/lib/cloudflareImageUrl";

interface ArticleCardProps {
  post: ArticleCardData;
  variant?: "default" | "hero" | "strip";
  size?: "large" | "medium" | "small";
  /** Imposta priority per le immagini above-the-fold (hero, prime card). */
  priority?: boolean;
  sizes?: string;
}

function formatAbsoluteDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Rome",
  });
}

export default function ArticleCard({ post, variant = "default", size, priority, sizes = "(min-width: 1280px) 608px, (min-width: 768px) 50vw, 100vw" }: ArticleCardProps) {
  const [heroImageError, setHeroImageError] = useState(false);
  const categoryUrlSlug = getCategoryUrlSlugFromWpSlug(post.categorySlug);
  const href = `/${categoryUrlSlug}/${post.slug}`;
  const categoryHref = `/${categoryUrlSlug}`;
  const showHeroImage = variant === "hero" && post.imageUrl && !heroImageError;
  const heroSizes = size === "large"
    ? "(min-width: 1280px) 618px, (min-width: 1024px) 50vw, 100vw"
    : "(min-width: 1280px) 303px, (min-width: 1024px) 25vw, 100vw";

  if (variant === "strip") {
    return (
      <TjLink href={href} className="group block">
        <div className="relative overflow-hidden rounded-lg aspect-[4/3] bg-content-bg mb-2">
          {post.imageUrl && (
            <Image
              src={withCloudflareImageAspect(post.imageUrl, 4, 3)}
              alt={post.imageAlt}
              fill
              className="object-cover transition-transform md:group-hover:scale-105"
              sizes="(min-width: 1280px) 240px, (min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              loading="lazy"
            />
          )}
        </div>
        <h2 className="text-foreground font-semibold text-sm line-clamp-2 group-hover:text-accent transition-colors">
          {post.title}
        </h2>
      </TjLink>
    );
  }

  if (variant === "hero") {
    const titleLines = size === "large" ? 2 : size === "medium" ? 3 : 2;
    const titleSize = size === "large" ? "text-base md:text-xl" : size === "medium" ? "text-sm md:text-base" : "text-xs md:text-sm";
    return (
      <TjLink
        href={href}
        className="group block absolute inset-0 overflow-hidden rounded-lg w-full bg-sidebar-bg lg:min-h-0"
      >
        {showHeroImage ? (
          <Image
            src={withCloudflareImageAspect(post.imageUrl!, 16, 9)}
            alt={post.imageAlt}
            fill
            className="object-cover transition-transform md:group-hover:scale-105"
            sizes={heroSizes}
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            onError={() => setHeroImageError(true)}
          />
        ) : (
          <div className="absolute inset-0 bg-sidebar-bg" aria-hidden />
        )}
        {/* Overlay scuro in basso: titolo sempre leggibile anche con immagine chiara o mancante */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" aria-hidden />
        {/* In basso: label categoria (arancione); sotto, titolo con sfondo nero che segue ogni riga del testo */}
        <div className="absolute bottom-0 left-0 right-0 p-2 md:p-3 max-w-full z-[1]">
          <span className="block bg-accent text-gray-900 text-[10px] md:text-xs font-semibold uppercase tracking-wide px-2 py-0.5 mb-1 w-fit">
            {post.categoryName}
          </span>
          <time dateTime={post.date} className="block text-xs text-white bg-black/80 w-fit px-2 mb-1">{formatAbsoluteDate(post.date)}</time>
          {post.modified && Date.parse(post.modified) > Date.parse(post.date) && <span className="block text-xs text-white bg-black/80 w-fit px-2 mb-1">Aggiornato: <time dateTime={post.modified}>{formatAbsoluteDate(post.modified)}</time></span>}
          {/* box-decoration-clone: lo sfondo nero viene applicato a ogni riga del testo, non a un contenitore */}
          <span
            className={`block overflow-hidden max-w-full ${titleLines === 2 ? "line-clamp-2" : "line-clamp-3"}`}
            style={{ display: "block" }}
          >
            <span
              className={`inline text-white font-bold ${titleSize} uppercase leading-tight bg-black px-2 py-0.5 md:px-3 md:py-1`}
              style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
            >
              {post.title}
            </span>
          </span>
        </div>
      </TjLink>
    );
  }

  return (
    <article className="flex flex-col group">
      {/* Stesso motivo di `ArticleCardStatic`: l'`alt` arriva dal CMS e spesso è
          vuoto, lasciando il link immagine senza nome accessibile. */}
      <TjLink
        href={href}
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
      </TjLink>
      <div className="pt-2">
        <TjLink
          href={categoryHref}
          className="text-accent text-xs font-semibold uppercase tracking-wide hover:underline"
        >
          {post.categoryName}
        </TjLink>
        <TjLink href={href}>
          <h2 className="text-foreground font-bold text-base mt-1 line-clamp-2 min-h-11 hover:text-accent transition-colors">
            {post.title}
          </h2>
        </TjLink>
        <time className="text-muted text-sm mt-1 block" dateTime={post.date}>
          {formatAbsoluteDate(post.date)}
        </time>
      </div>
    </article>
  );
}
