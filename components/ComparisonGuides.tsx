import TjLink from "@/components/TjLink";
import { comparisonLinks } from "@/lib/comparisonGuides";

export default function ComparisonGuides({ path, title, exclude = [] }: {
  path: string;
  title?: string;
  exclude?: string[];
}) {
  const items = comparisonLinks(path, title).filter(g => !exclude.includes(g.path.split("/").pop()!));
  const comparator = path !== "/confronta-iphone" && items.some(g => g.path.includes("iphone"));
  if (!items.length) return null;
  return (
    <section className="my-6 rounded-xl border border-border bg-content-bg p-5">
      <h2 className="text-lg font-semibold">Guide alla scelta</h2>
      <ul className="mt-2 divide-y divide-border">
        {items.map(g => (
          <li key={g.path}>
            <TjLink className="block py-3 text-sm font-medium underline decoration-accent underline-offset-4" href={g.path}>{g.title}</TjLink>
          </li>
        ))}
      </ul>
      {comparator && <TjLink href="/confronta-iphone" className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm font-semibold hover:border-accent">Confronta due modelli di iPhone</TjLink>}
    </section>
  );
}
