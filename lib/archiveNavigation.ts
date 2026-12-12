export const archiveSize = 20;
export const archiveHref = (page: number) => page === 1 ? "/archivio" : `/page/${page}`;

export function archiveGroups(total: number) {
  return Array.from({ length: Math.ceil(total / 10) }, (_, group) =>
    Array.from({ length: Math.min(10, total - group * 10) }, (_, i) => group * 10 + i + 1)
  );
}
