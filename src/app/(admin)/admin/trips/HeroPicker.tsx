/** Lets the admin choose a trip's opening image from its photos. */

"use client";

import clsx from "clsx";
import { useTripPhotos } from "@/lib/query/useTrips";
import { getPhotoTitle } from "@/lib/photoTitle";

type HeroPickerProps = { tag: string; value: string; onChange: (photoKey: string) => void };

export function HeroPicker({ tag, value, onChange }: HeroPickerProps) {
  const { data: photos = [] } = useTripPhotos(tag || undefined);

  if (photos.length === 0) {
    return (
      <p className="text-sm text-muted">
        Hero image: upload public photos with the trip&apos;s tag, then edit the trip to pick one. Until then the
        first photo is used.
      </p>
    );
  }

  return (
    <fieldset>
      <legend className="text-sm">Hero image (the first photo if none is picked)</legend>
      <div className="mt-2 flex max-h-64 flex-wrap gap-2 overflow-y-auto">
        {photos.map((photo) => (
          <button
            key={photo.key}
            type="button"
            aria-label={getPhotoTitle(photo)}
            aria-pressed={photo.key === value}
            // A second click clears the choice.
            onClick={() => onChange(photo.key === value ? "" : photo.key)}
            className={clsx("h-20 w-28 overflow-hidden rounded-md border-2", photo.key === value ? "border-accent" : "border-transparent")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.thumbnailUrl ?? photo.url} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </fieldset>
  );
}
