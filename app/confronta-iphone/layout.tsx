import ComparisonGuides from "@/components/ComparisonGuides";

export default function ComparisonLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <aside className="mx-auto w-full max-w-5xl px-4" aria-label="Guide iPhone">
        <ComparisonGuides path="/confronta-iphone" />
      </aside>
    </>
  );
}
