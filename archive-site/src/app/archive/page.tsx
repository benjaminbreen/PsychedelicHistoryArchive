import type { Metadata } from "next";
import { Suspense } from "react";
import { ArchiveBrowser } from "@/components/archive-browser";
import { ArchiveView } from "@/components/archive-view";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { filterArchiveSources } from "@/lib/archive-query";
import { listArchiveSourceSummariesFromSupabase } from "@/lib/supabase-archive";
import type { ArchiveSource } from "@/lib/types";

// Static: filter params are read in the browser, so crawlers walking filter
// combinations hit the CDN cache instead of running a server render each time.
// `?q=` requests are rewritten to /archive-search in next.config.ts.
export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Archive | The Psychedelic History Archive",
  description: "Search and browse primary sources in The Psychedelic History Archive.",
  alternates: {
    canonical: "/archive"
  }
};

export default async function ArchivePage() {
  const sources = await listArchiveSourceSummariesFromSupabase();

  return (
    <>
      <SiteHeader variant="source" showSourceSettings={false} />
      <Suspense fallback={<ArchiveView params={{}} results={filterArchiveSources(sources, {})} sources={sources} />}>
        <ArchiveBrowser sources={sources.map(toBrowserSource)} />
      </Suspense>
      <SiteFooter />
    </>
  );
}

// Fields only read by server-side text search; dropping them keeps the
// serialized source list in the static page smaller.
function toBrowserSource(source: ArchiveSource): ArchiveSource {
  return { ...source, excerpt: "", citation: "", rights: "", sourceUrl: "" };
}
