/** Publication date only: edits must not move old stories above new ones. */
export function chronologicalPosts<T extends { date: string; id: number }>(posts: readonly T[]): T[] {
  const timestamp = (value: string) => Number.isFinite(Date.parse(value)) ? Date.parse(value) : 0;
  return [...posts].sort((a, b) => timestamp(b.date) - timestamp(a.date) || b.id - a.id);
}
export function categoryArchiveHeading(label:string,posts:readonly {date:string}[],now=Date.now()):string {
  const latest=Date.parse(posts[0]?.date??'');
  if(!Number.isFinite(latest))return `${label}: archivio articoli`;
  return now-latest>90*86400_000 ? `${label}: archivio — ultimo articolo ${new Date(latest).toLocaleDateString('it-IT',{timeZone:'Europe/Rome'})}` : `${label}: ultime notizie e articoli`;
}
