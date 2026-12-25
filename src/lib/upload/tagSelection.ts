import { buildTagKey, normalizeTags } from "@/lib/tagUtils";

type Tagged = { id: string; tags: string[] };

const hasTag = (item: Tagged, label: string) =>
  item.tags.some((t) => buildTagKey(t) === buildTagKey(label));

/** True when every selected item already carries the tag. */
export function allSelectedHave(items: Tagged[], selected: Set<string>, label: string) {
  const chosen = items.filter((item) => selected.has(item.id));
  return chosen.length > 0 && chosen.every((item) => hasTag(item, label));
}

/** Removes the tag from the selection if all of it has it, otherwise adds it. */
export function toggleTag<T extends Tagged>(items: T[], selected: Set<string>, label: string): T[] {
  const removing = allSelectedHave(items, selected, label);
  return items.map((item) => {
    if (!selected.has(item.id)) return item;
    const tags = removing
      ? item.tags.filter((t) => buildTagKey(t) !== buildTagKey(label))
      : normalizeTags([...item.tags, label]);
    return { ...item, tags };
  });
}
