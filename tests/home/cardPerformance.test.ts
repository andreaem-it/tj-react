import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { articleCardData } from "../../lib/articleCardData";
import ArticleCard from "../../components/ArticleCard";

const card = {
  id: 1, title: "Notizia", slug: "notizia", date: "2026-01-03T08:00:00Z",
  categoryName: "Tech", categorySlug: "tech", imageUrl: "/test.webp", imageAlt: "Foto",
};

test("le card escludono contenuto e metadati editoriali dal payload client", () => {
  const post = { ...card, content: "Testo", excerpt: "Estratto", tldr: ["Punto"], authorName: "Autore" };
  assert.deepEqual(articleCardData(post), card);
});

test("la hero ha priorità alta e la griglia usa il caricamento differito", () => {
  const hero = renderToStaticMarkup(createElement(ArticleCard, {
    post: card, variant: "hero", size: "large", priority: true,
  }));
  const grid = renderToStaticMarkup(createElement(ArticleCard, { post: card }));
  assert.match(hero, /<img[^>]*fetchPriority="high"/i);
  assert.match(hero, /<img[^>]*loading="eager"/);
  assert.match(hero, /<img[^>]*sizes="[^"]*100vw"/);
  assert.match(grid, /<img[^>]*loading="lazy"/);
  assert.doesNotMatch(grid, /fetchPriority="high"/i);
});
