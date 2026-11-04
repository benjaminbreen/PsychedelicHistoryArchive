"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ArchiveView } from "@/components/archive-view";
import { filterArchiveSources, type ArchiveSearchParams } from "@/lib/archive-query";
import type { ArchiveSource } from "@/lib/types";

const paramKeys = [
  "era",
  "medium",
  "tag",
  "type",
  "region",
  "people",
  "access",
  "sort",
  "view",
  "page",
  "yearStart",
  "yearEnd"
] as const satisfies ReadonlyArray<keyof ArchiveSearchParams>;

// Filters in the browser so every /archive?… combination is served from the
// same static page; text queries are rewritten to /archive-search instead.
export function ArchiveBrowser({ sources }: { sources: ArchiveSource[] }) {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const params = useMemo(() => {
    const next: ArchiveSearchParams = {};
    for (const key of paramKeys) {
      const value = searchParams.get(key);
      if (value !== null) next[key] = value;
    }
    return next;
    // searchParams identity changes on every render; the string is the stable key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString]);
  const results = useMemo(() => filterArchiveSources(sources, params), [sources, params]);

  return <ArchiveView params={params} results={results} sources={sources} />;
}
