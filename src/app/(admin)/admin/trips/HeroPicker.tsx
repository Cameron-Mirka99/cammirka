/** Lets the admin choose a trip's opening image from its photos. */

"use client";

import { MotionConfig } from "framer-motion";
import { useTripPhotos } from "@/lib/query/useTrips";
import { HeroOption } from "./HeroOption";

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
    // Drops the movement for visitors who ask for less of it.
    <MotionConfig reducedMotion="user">
      <fieldset>
        <legend className="text-sm">Hero image (the first photo if none is picked)</legend>
        <div className="mt-2 flex max-h-64 flex-wrap gap-2 overflow-y-auto p-1">
          {photos.map((photo) => (
            <HeroOption
              key={photo.key}
              photo={photo}
              isChosen={photo.key === value}
              // A second click clears the choice.
              onChoose={() => onChange(photo.key === value ? "" : photo.key)}
            />
          ))}
        </div>
      </fieldset>
    </MotionConfig>
  );
}
