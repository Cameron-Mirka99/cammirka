import { useState } from "react";
import { tagCoverage, type Coverage } from "@/lib/upload/tagSelection";
import { buildTagKey, normalizeTagLabel } from "@/lib/tagUtils";
import type { QueuedPhoto } from "./useUploadQueue";

type TagPanelProps = {
  photos: QueuedPhoto[];
  selected: Set<string>;
  /** Every known tag, most-used first. */
  labels: string[];
  counts: Map<string, number>;
  recent: string[];
  onToggle: (label: string) => void;
};

type RowsProps = Pick<TagPanelProps, "photos" | "selected" | "counts" | "onToggle"> & {
  title: string;
  labels: string[];
};

function TagCheckbox({ label, coverage, ...props }: { label: string; coverage: Coverage; disabled: boolean; onChange: () => void }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      checked={coverage === "all"}
      // The "only some selected photos have it" dash can't be set in markup.
      ref={(box) => {
        if (box) box.indeterminate = coverage === "some";
      }}
      {...props}
    />
  );
}

function TagRows({ title, labels, photos, selected, counts, onToggle }: RowsProps) {
  if (labels.length === 0) return null;
  return (
    <div>
      <h3 className="text-xs uppercase tracking-wide text-muted">{title}</h3>
      <ul className="mt-1">
        {labels.map((label) => (
          <li key={label}>
            <label className="flex items-center gap-2 rounded px-1 py-1 text-sm hover:bg-background">
              <TagCheckbox
                label={label}
                coverage={tagCoverage(photos, selected, label)}
                disabled={selected.size === 0}
                onChange={() => onToggle(label)}
              />
              <span className="min-w-0 flex-1 truncate">{label}</span>
              <span className="text-xs text-muted">{counts.get(label) ?? 0}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Bulk tagging: searchable list of all tags, applied to the selected photos. */
export function TagPanel(props: TagPanelProps) {
  const [search, setSearch] = useState("");
  const query = buildTagKey(search);
  const matches = props.labels.filter((label) => buildTagKey(label).includes(query));
  const exact = props.labels.some((label) => buildTagKey(label) === query);

  const pick = (label: string) => {
    if (props.selected.size === 0) return;
    props.onToggle(label);
    setSearch("");
  };

  return (
    <aside aria-label="Bulk tags" className="space-y-3 rounded-lg border border-border p-3 md:sticky md:top-28">
      <h2 className="text-sm font-medium">
        Tags for {props.selected.size} selected photo{props.selected.size === 1 ? "" : "s"}
      </h2>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || !query) return;
          e.preventDefault();
          const top = props.labels.find((l) => buildTagKey(l) === query) ?? matches[0];
          if (top) pick(top);
        }}
        placeholder="Search tags…"
        aria-label="Search tags"
        className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm"
      />
      {query && !exact && (
        <button
          type="button"
          onClick={() => pick(normalizeTagLabel(search))}
          disabled={props.selected.size === 0}
          className="text-sm text-accent disabled:opacity-40"
        >
          Create “{normalizeTagLabel(search)}”
        </button>
      )}
      <div className="max-h-96 space-y-3 overflow-y-auto [scrollbar-color:var(--color-border)_transparent] [scrollbar-width:thin]">
        {!query && <TagRows {...props} title="Recent" labels={props.recent} />}
        <TagRows {...props} title={query ? "Matches" : "All tags"} labels={matches} />
      </div>
    </aside>
  );
}
