import { buildTagKey, normalizeTags } from "@/lib/tagUtils";

type Tagged = { id: string; tags: string[] };

const hasTag = (item: Tagged, label: string) =>
  item.tags.some((t) => buildTagKey(t) === buildTagKey(label));

export type Coverage = "all" | "some" | "none";

/** How much of the selection carries the tag. */
export function tagCoverage(items: Tagged[], selected: Set<string>, label: string): Coverage {
  const chosen = items.filter((item) => selected.has(item.id));
  const count = chosen.filter((item) => hasTag(item, label)).length;
  if (count === 0) return "none";
  return count === chosen.length ? "all" : "some";
}

/** Removes the tag from the selection if all of it has it, otherwise adds it. */
export function toggleTag<T extends Tagged>(items: T[], selected: Set<string>, label: string): T[] {
  const removing = tagCoverage(items, selected, label) === "all";
  return items.map((item) => {
    if (!selected.has(item.id)) return item;
    const tags = removing
      ? item.tags.filter((t) => buildTagKey(t) !== buildTagKey(label))
      : normalizeTags([...item.tags, label]);
    return { ...item, tags };
  });
}

/**
 * Click toggles one item. Shift-click sets everything from the last clicked
 * item to this one to the same state the last clicked item is in.
 */
export function selectWithRange(
  ids: string[],
  selected: Set<string>,
  id: string,
  anchor: string | null,
): Set<string> {
  const next = new Set(selected);
  const from = anchor === null ? -1 : ids.indexOf(anchor);
  if (from === -1) {
    if (!next.delete(id)) next.add(id);
    return next;
  }
  const to = ids.indexOf(id);
  const on = selected.has(anchor!);
  for (const other of ids.slice(Math.min(from, to), Math.max(from, to) + 1)) {
    if (on) next.add(other);
    else next.delete(other);
  }
  return next;
}
