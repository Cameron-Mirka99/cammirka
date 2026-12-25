import { useState } from "react";
import { buildTagKey } from "@/lib/tagUtils";

const STORAGE_KEY = "upload-recent-tags";
const LIMIT = 6;

function load(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter((t): t is string => typeof t === "string") : [];
  } catch {
    // Server render, blocked storage or bad data: just start empty.
    return [];
  }
}

/** Tags from the latest uploads, newest first, remembered in this browser. */
export function useRecentTags() {
  const [recent, setRecent] = useState(load);

  const remember = (labels: string[]) => {
    const byKey = new Map<string, string>();
    for (const label of [...labels, ...recent]) {
      if (!byKey.has(buildTagKey(label))) byKey.set(buildTagKey(label), label);
    }
    const next = [...byKey.values()].slice(0, LIMIT);
    setRecent(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Not being able to remember them is harmless.
    }
  };

  return { recent, remember };
}
