/** The fields of one trip, for adding or editing it. */

"use client";

import { useState } from "react";
import type { Trip, TripInput } from "@/lib/api/types";
import { usePopularTagLabels } from "@/lib/query/useTags";
import { useSaveTrip } from "@/lib/query/useTrips";
import { HeroSettings } from "./HeroSettings";

const FIELD = "mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm";
const BUTTON = "rounded-full border border-border px-4 py-1.5 text-sm hover:bg-background disabled:opacity-40";

const BLANK: TripInput = {
  name: "",
  place: "",
  intro: "",
  abroad: false,
  startDate: "",
  endDate: "",
  tag: "",
  heroKey: "",
};

/** The fields typed as text. */
type TextField = Exclude<keyof TripInput, "abroad" | "heroFocus">;

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string };

function Field({ label, ...input }: FieldProps) {
  return (
    <label className="block text-sm">
      {label}
      <input className={FIELD} {...input} />
    </label>
  );
}

/** Holds the form's values and returns a setter for one field at a time. */
function useDraft(trip?: Trip) {
  const [draft, setDraft] = useState<TripInput>(trip ?? BLANK);
  const set =
    <Key extends keyof TripInput>(field: Key) =>
    (value: TripInput[Key]) =>
      setDraft((current) => ({ ...current, [field]: value }));
  const bind = (field: TextField) => ({
    value: draft[field] ?? "",
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(field)(event.target.value),
  });
  const patch = (fields: Partial<TripInput>) => setDraft((current) => ({ ...current, ...fields }));
  return { draft, set, bind, patch };
}

function TagField(bound: React.InputHTMLAttributes<HTMLInputElement>) {
  const { labels } = usePopularTagLabels();
  return (
    <div>
      <Field label="Photo tag" list="trip-tags" placeholder="Same as the trip name" {...bound} />
      <datalist id="trip-tags">
        {labels.map((label) => <option key={label} value={label} />)}
      </datalist>
      <p className="mt-1 text-xs text-muted">
        Public photos with this tag appear on the trip page. A new tag is created for you, hidden from the home page.
      </p>
    </div>
  );
}

export function TripForm({ trip, onDone }: { trip?: Trip; onDone: () => void }) {
  const { draft, set, bind, patch } = useDraft(trip);
  const save = useSaveTrip();
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    save.mutate(draft, { onSuccess: onDone });
  };

  return (
    <form onSubmit={submit} aria-label={trip ? `Edit ${trip.name}` : "New trip"} className="space-y-4">
      <Field label="Trip name" required {...bind("name")} />
      <Field label="Place" required placeholder="Denali, Alaska" {...bind("place")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First day" type="date" required {...bind("startDate")} />
        <Field label="Last day (blank for a day trip)" type="date" min={draft.startDate} {...bind("endDate")} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={draft.abroad} onChange={(event) => set("abroad")(event.target.checked)} />
        Outside the US
      </label>
      <label className="block text-sm">
        Introduction
        <textarea rows={6} className={FIELD} {...bind("intro")} />
        <span className="mt-1 block text-xs text-muted">Plain text or HTML. Scripts are left out.</span>
      </label>
      <TagField {...bind("tag")} />
      {/* A saved tag only, so typing a new one does not fetch at every letter. */}
      <HeroSettings tag={trip?.tag ?? ""} heroKey={draft.heroKey} focus={draft.heroFocus} onChange={patch} />
      {save.isError && <p role="alert" className="text-sm text-red-500">{save.error.message}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={save.isPending} className={BUTTON}>
          {save.isPending ? "Saving…" : "Save trip"}
        </button>
        <button type="button" onClick={onDone} className={BUTTON}>Cancel</button>
      </div>
    </form>
  );
}
