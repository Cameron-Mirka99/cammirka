import { useState } from "react";
import type { useManageTag } from "@/lib/query/useAdminTags";
import { buildTagKey, normalizeTagLabel } from "@/lib/tagUtils";
import type { TagRecord } from "@/lib/api/types";

const BUTTON = "rounded-full bg-surface px-2.5 py-1 text-xs uppercase tracking-wide hover:bg-border disabled:opacity-40";
const FIELD = "rounded-md border border-border bg-background px-3 py-1.5 text-sm";

type Manage = ReturnType<typeof useManageTag>;

const photoCount = (n: number) => `${n} photo${n === 1 ? "" : "s"}`;

/** Asks before a change that can't be undone, then runs it. */
function confirmRename(tag: TagRecord, label: string, tags: TagRecord[], manage: Manage) {
  const target = tags.find((t) => t.tagKey === buildTagKey(label) && t.tagKey !== tag.tagKey);
  const featured = tag.tagKey === "featured" ? " The home page uses the “featured” tag." : "";
  const question = target
    ? `Merge “${tag.label}” (${photoCount(tag.count ?? 0)}) into “${target.label}”? This cannot be undone.`
    : `Rename “${tag.label}” to “${label}” on ${photoCount(tag.count ?? 0)}?`;
  if (window.confirm(question + featured)) {
    manage.mutate({ action: "rename", tagKey: tag.tagKey, label });
  }
}

function confirmDelete(tag: TagRecord, manage: Manage) {
  const featured = tag.tagKey === "featured" ? " The home page uses the “featured” tag." : "";
  const question = `Delete “${tag.label}” from ${photoCount(tag.count ?? 0)}? The photos stay. This cannot be undone.`;
  if (window.confirm(question + featured)) {
    manage.mutate({ action: "delete", tagKey: tag.tagKey });
  }
}

/** Rename and delete controls for one tag row. */
export function TagActions({ tag, tags, manage }: { tag: TagRecord; tags: TagRecord[]; manage: Manage }) {
  const [draft, setDraft] = useState<string | null>(null);

  if (draft === null) {
    return (
      <div className="flex gap-2">
        <button onClick={() => setDraft(tag.label)} disabled={manage.isPending} className={BUTTON}>
          Rename
        </button>
        <button onClick={() => confirmDelete(tag, manage)} disabled={manage.isPending} className={BUTTON}>
          Delete
        </button>
      </div>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const label = normalizeTagLabel(draft);
    if (label && label !== tag.label) confirmRename(tag, label, tags, manage);
    setDraft(null);
  };

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
        aria-label={`New name for ${tag.label}`}
        className={FIELD}
      />
      <button type="submit" className={BUTTON}>
        Save
      </button>
      <button type="button" onClick={() => setDraft(null)} className={BUTTON}>
        Cancel
      </button>
    </form>
  );
}

export function CreateTagForm({ manage }: { manage: Manage }) {
  const [draft, setDraft] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const label = normalizeTagLabel(draft);
    if (label) manage.mutate({ action: "create", label }, { onSuccess: () => setDraft("") });
  };

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="New tag name"
        aria-label="New tag name"
        className={FIELD}
      />
      <button type="submit" disabled={!draft.trim() || manage.isPending} className={BUTTON}>
        Create
      </button>
    </form>
  );
}
