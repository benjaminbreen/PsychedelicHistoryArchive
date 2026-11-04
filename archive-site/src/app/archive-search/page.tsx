import type { Metadata } from "next";
import { ArchiveView } from "@/components/archive-view";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { ArchiveSearchParams } from "@/lib/archive-query";
import { searchArchiveSourcesWithMode } from "@/lib/hybrid-search";
import { listArchiveSourceSummariesFromSupabase } from "@/lib/supabase-archive";

// Server-rendered text search for /archive?q=… (rewritten here in next.config.ts),
// since semantic and keyword ranking need the database and embeddings API.
export const metadata: Metadata = {
  title: "Archive search | The Psychedelic History Archive",
  description: "Search primary sources in The Psychedelic History Archive.",
  alternates: {
    canonical: "/archive"
  },
  robots: {
    index: false,
    follow: true
  }
};

type ArchiveSearchPageProps = {
  searchParams: Promise<ArchiveSearchParams>;
};

export default async function ArchiveSearchPage({ searchParams }: ArchiveSearchPageProps) {
  const params = await searchParams;
  const sources = await listArchiveSourceSummariesFromSupabase();
  const searchResults = await searchArchiveSourcesWithMode(sources, params);

  return (
    <>
      <SiteHeader variant="source" showSourceSettings={false} />
      <ArchiveView
        matches={searchResults.matches}
        params={params}
        results={searchResults.sources}
        searchMode={searchResults.mode}
        sources={sources}
        usedFallback={searchResults.usedFallback}
      />
      <SiteFooter />
    </>
  );
}
