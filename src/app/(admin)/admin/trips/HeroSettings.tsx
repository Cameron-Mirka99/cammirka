/** The hero image of a trip: which photo, and which part of it the banner shows. */

"use client";

import { pickHero } from "@/components/trips/pickHero";
import type { TripInput } from "@/lib/api/types";
import { useTripPhotos } from "@/lib/query/useTrips";
import { HeroFocusPicker } from "./HeroFocusPicker";
import { HeroPicker } from "./HeroPicker";

type HeroSettingsProps = {
  /** The saved tag whose photos can be chosen. */
  tag: string;
  heroKey: string;
  focus: TripInput["heroFocus"];
  onChange: (fields: Pick<TripInput, "heroKey" | "heroFocus">) => void;
};

export function HeroSettings({ tag, heroKey, focus, onChange }: HeroSettingsProps) {
  const { data: photos } = useTripPhotos(tag || undefined);
  const photo = pickHero({ heroKey }, photos);

  return (
    <>
      {/* A new photo starts from its center again. */}
      <HeroPicker tag={tag} value={heroKey} onChange={(key) => onChange({ heroKey: key, heroFocus: undefined })} />
      {photo && (
        <HeroFocusPicker
          photo={photo}
          focus={focus}
          // Pins the photo too: a focus point only makes sense on the photo it was set on.
          onChange={(heroFocus) => onChange({ heroKey: photo.key, heroFocus })}
        />
      )}
    </>
  );
}
