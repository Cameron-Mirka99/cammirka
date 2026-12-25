import { useState } from "react";
import { TagInput } from "@/components/ui/TagInput";
import { allSelectedHave } from "@/lib/upload/tagSelection";
import { buildTagKey } from "@/lib/tagUtils";
import type { QueuedPhoto } from "./useUploadQueue";

const COMMON_TAG_COUNT = 12;

type TagBarProps = {
  photos: QueuedPhoto[];
  selected: Set<string>;
  suggestions: string[];
  onToggle: (label: string) => void;
  onPendingChange: (text: string) => void;
};

/** One-click buttons for common tags, plus a field for any other tag. */
export function TagBar({ photos, selected, suggestions, onToggle, onPendingChange }: TagBarProps) {
  // Tags created during this session aren't in the catalog yet, so list the
  // ones already on queued photos alongside the most-used ones.
  const known = new Map(suggestions.map((label) => [buildTagKey(label), label]));
  const common = new Map([...known].slice(0, COMMON_TAG_COUNT));
  for (const label of photos.flatMap((p) => p.tags)) {
    known.set(buildTagKey(label), known.get(buildTagKey(label)) ?? label);
    common.set(buildTagKey(label), known.get(buildTagKey(label))!);
  }
  // Remounting clears the field after a tag is applied from it.
  const [round, setRound] = useState(0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {[...common.values()].map((label) => {
          const on = allSelectedHave(photos, selected, label);
          return (
            <button
              key={label}
              type="button"
              aria-pressed={on}
              disabled={selected.size === 0}
              onClick={() => onToggle(label)}
              className={`rounded-full border px-3 py-1 text-xs disabled:opacity-40 ${
                on ? "border-accent bg-accent text-white" : "border-border hover:bg-background"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <TagInput
        key={round}
        value={[]}
        onChange={(added) => {
          if (selected.size === 0 || !added[0]) return;
          if (!allSelectedHave(photos, selected, added[0])) onToggle(added[0]);
          setRound((n) => n + 1);
          onPendingChange("");
        }}
        onPendingChange={onPendingChange}
        suggestions={[...known.values()]}
        placeholder={selected.size ? "Another tag…" : "Select photos first"}
      />
    </div>
  );
}
