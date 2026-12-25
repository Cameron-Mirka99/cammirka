"use client";

import { useState } from "react";
import { normalizeTags, normalizeTagLabel, buildTagKey } from "@/lib/tagUtils";

type TagInputProps = {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  /** Accessible name of the text field. */
  label?: string;
  /** Existing tag labels, most-used first. */
  suggestions?: string[];
  /** When false, only existing tags can be added. */
  allowCreate?: boolean;
  /** Reports typed text that has not become a tag, so callers can block saving. */
  onPendingChange?: (text: string) => void;
};

/**
 * Tag picker. Enter or comma adds the top match; click picks any match;
 * leaving the field adds an exact match. A brand new tag needs the explicit "Create" choice, so a typo never
 * becomes a tag by accident, and unadded text stays visible with a warning.
 */
export function TagInput(props: TagInputProps) {
  const { value, onChange, placeholder, suggestions = [], allowCreate = true } = props;
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);

  const query = buildTagKey(draft);
  const existing = suggestions.find((s) => buildTagKey(s) === query);
  const matches = suggestions.filter(
    (s) =>
      (!query || buildTagKey(s).includes(query)) &&
      !value.some((v) => buildTagKey(v) === buildTagKey(s))
  );
  const canCreate = allowCreate && !!query && !existing;

  const update = (text: string) => {
    setDraft(text);
    props.onPendingChange?.(normalizeTagLabel(text));
  };

  const add = (label: string) => {
    onChange(normalizeTags([...value, label]));
    update("");
  };

  const remove = (tag: string) => {
    onChange(value.filter((t) => buildTagKey(t) !== buildTagKey(tag)));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      // Only ever picks a tag that exists, so Enter can't create a typo.
      const top = existing ?? (query ? matches[0] : undefined);
      if (top) add(top);
    } else if (e.key === "Backspace" && !draft && value.length > 0) {
      remove(value[value.length - 1]);
    }
  };

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1.5">
        {value.map((tag) => (
          <span key={tag} className="flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-xs">
            {tag}
            <button type="button" onClick={() => remove(tag)} aria-label={`Remove ${tag}`}>
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => update(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            if (existing) add(existing);
          }}
          onKeyDown={onKeyDown}
          placeholder={value.length === 0 ? placeholder : undefined}
          aria-label={props.label ?? "Add tag"}
          className="min-w-24 flex-1 bg-transparent text-sm outline-none"
        />
      </div>
      {focused && (matches.length > 0 || canCreate) && (
        <SuggestionList
          // The exact match goes first: it is what Enter will add.
          matches={[...matches].sort((a, b) => Number(b === existing) - Number(a === existing)).slice(0, 8)}
          highlightFirst={!!query}
          create={canCreate ? normalizeTagLabel(draft) : null}
          onPick={add}
        />
      )}
      {!focused && query && (
        <p className="mt-1 text-xs text-red-500">
          “{normalizeTagLabel(draft)}” is not added. Click the field to create it, or clear it.
        </p>
      )}
    </div>
  );
}

function SuggestionList({
  matches,
  create,
  onPick,
  highlightFirst,
}: {
  highlightFirst: boolean;
  matches: string[];
  create: string | null;
  onPick: (label: string) => void;
}) {
  const itemClass = "block w-full px-3 py-1.5 text-left text-sm hover:bg-background";
  return (
    // preventDefault keeps focus in the input while clicking an option.
    <ul
      onMouseDown={(e) => e.preventDefault()}
      className="absolute z-10 mt-1 w-full rounded-md border border-border bg-surface shadow-lg"
    >
      {matches.map((label, index) => (
        <li key={label}>
          <button
            type="button"
            onClick={() => onPick(label)}
            className={`${itemClass} ${highlightFirst && index === 0 ? "bg-background" : ""}`}
          >
            {label}
          </button>
        </li>
      ))}
      {create && (
        <li>
          <button type="button" onClick={() => onPick(create)} className={`${itemClass} text-accent`}>
            Create “{create}”
          </button>
        </li>
      )}
    </ul>
  );
}
