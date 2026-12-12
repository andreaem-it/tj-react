import TjLink from "@/components/TjLink";
import { fetchPosts, getCategoryUrlSlugFromWpSlug } from "@/lib/api";
import { archiveGroups, archiveHref, archiveSize } from "@/lib/archiveNavigation";
import { SITE_URL } from "@/lib/constants";

export const revalidate = 3600;
export const metadata = {
  title: "Archivio degli articoli",
  description: "Sfoglia le notizie, le guide e le recensioni di TechJournal e consulta le date di pubblicazione originali.",
  alternates: { canonical: `${SITE_URL.replace(/\/$/, "")}/archivio` },
};

export default async function ArchiveIndex() {
  const { posts, totalPages, error } = await fetchPosts({ page: 1, perPage: archiveSize });
  if (error || !posts.length) throw new Error("Archivio non disponibile");
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">Archivio degli articoli</h1>
      <p className="my-4 text-muted">Scegli una pagina per consultare {archiveSize} articoli alla volta. Le date indicano la pubblicazione originale.</p>
      <nav aria-label="Indice delle pagine" className="grid gap-3 sm:grid-cols-2">
        {archiveGroups(totalPages).map(group => (
          <details key={group[0]} open={group[0] === 1} className="self-start rounded-xl border border-border p-3">
            <summary className="cursor-pointer py-2 font-semibold">Pagine {group[0]}–{group.at(-1)}</summary>
            <div className="mt-2 grid grid-cols-5 gap-1">
              {group.map(n => n === 1
                ? <span key={n} aria-current="page" className="p-3 text-center text-muted">1</span>
                : <TjLink key={n} aria-label={`Pagina ${n}`} className="rounded border border-border py-3 text-center hover:border-accent" href={archiveHref(n)}>{n}</TjLink>)}
            </div>
          </details>
        ))}
      </nav>
      <h2 className="mt-10 text-xl font-bold">Articoli della prima pagina</h2>
      <ol className="my-5 divide-y divide-border">
        {posts.map(post => (
          <li key={post.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-5">
            <time className="shrink-0 text-muted" dateTime={post.date}>{new Date(post.date).toLocaleDateString("it-IT", { timeZone: "Europe/Rome" })}</time>
            <TjLink className="font-medium hover:underline" href={`/${getCategoryUrlSlugFromWpSlug(post.categorySlug)}/${post.slug}`}>{post.title}</TjLink>
          </li>
        ))}
      </ol>
      {totalPages > 1 && <TjLink className="underline" href={archiveHref(2)}>Pagina successiva</TjLink>}
    </main>
  );
}
