"use client";

import { useEffect } from "react";
import { saveRecentSearch } from "@/components/site/search-box";

export function SearchTracker({ q }: { q: string }) {
  useEffect(() => saveRecentSearch(q), [q]);
  return null;
}
