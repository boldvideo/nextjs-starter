import { SearchResults } from "@/components/search-results";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const q = (await searchParams).q;
  const query = typeof q === "string" ? q : "";
  const hasQuery = !!query;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">
          {hasQuery ? "Search Results" : "Search"}
        </h1>

        {/* A plain GET form, so the page works when someone lands here directly. */}
        <form action="/s" method="get" role="search" className="mb-6 mt-4">
          <label htmlFor="search-page-q" className="sr-only">Search</label>
          <input
            id="search-page-q"
            name="q"
            type="search"
            defaultValue={query}
            autoFocus={!hasQuery}
            placeholder="Search every episode…"
            className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-[var(--signal-line,var(--ring))]"
          />
        </form>

        <div className="mb-8">
          <SearchResults />
        </div>
      </div>
    </div>
  );
}
