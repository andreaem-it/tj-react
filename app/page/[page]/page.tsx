import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import ArticleCardStatic from "@/components/ArticleCardStatic";
import { fetchPosts } from "@/lib/api";
import { SITE_URL } from "@/lib/constants";

export const revalidate = 3600;
export const dynamicParams = true;

interface ArchivePageProps {
  params: Promise<{ page: string }>;
}

async function loadArchivePage(pageParam: string) {
  const page = Number(pageParam);
  if (!Number.isInteger(page) || page < 1) notFound();
  if (page === 1) redirect("/");

  const result = await fetchPosts({ perPage: 20, page });
  if (result.error) throw new Error(`Errore caricando l'archivio, pagina ${page}`);
  if (result.posts.length === 0 || page > result.totalPages) notFound();
  return { page, ...result };
}

export async function generateMetadata({ params }: ArchivePageProps): Promise<Metadata> {
  const { page: pageParam } = await params;
  const { page } = await loadArchivePage(pageParam);
  const canonical = `${SITE_URL.replace(/\/$/, "")}/page/${page}`;
  return {
    title: `Archivio notizie: pagina ${page} | TechJournal`,
    description: `Notizie e articoli TechJournal nell'archivio, pagina ${page}.`,
    alternates: { canonical },
  };
}

export default async function ArchivePage({ params }: ArchivePageProps) {
  const { page: pageParam } = await params;
  const { page, posts, totalPages } = await loadArchivePage(pageParam);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8">
      <header className="mb-8">
        <p className="text-sm text-muted">Archivio TechJournal</p>
        <h1 className="mt-2 text-3xl font-bold">Notizie, pagina {page}</h1>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        {posts.map((post) => (
          <ArticleCardStatic key={post.id} post={post} />
        ))}
      </div>

      <nav aria-label="Paginazione archivio" className="mt-10 flex items-center justify-between gap-4">
        {page > 2 ? (
          <Link className="rounded border border-border px-4 py-2 hover:border-accent" href={`/page/${page - 1}`}>
            Articoli più recenti
          </Link>
        ) : (
          <Link className="rounded border border-border px-4 py-2 hover:border-accent" href="/">
            Articoli più recenti
          </Link>
        )}
        <span className="text-sm text-muted">Pagina {page} di {totalPages}</span>
        {page < totalPages ? (
          <Link className="rounded border border-border px-4 py-2 hover:border-accent" href={`/page/${page + 1}`}>
            Articoli meno recenti
          </Link>
        ) : <span />}
      </nav>
    </main>
  );
}
