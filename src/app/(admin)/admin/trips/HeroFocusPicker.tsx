/** Sets which part of the hero photo the banner keeps in view, with previews of the crop. */

"use client";

import clsx from "clsx";
import { CENTER_FOCUS, focusStyle } from "@/components/trips/heroFocus";
import type { HeroFocus, Photo } from "@/lib/api/types";

/** How far one arrow key press moves the point, in percent of the photo. */
const NUDGE = 5;
const ARROWS: Record<string, [x: number, y: number]> = {
  ArrowLeft: [-NUDGE, 0],
  ArrowRight: [NUDGE, 0],
  ArrowUp: [0, -NUDGE],
  ArrowDown: [0, NUDGE],
};

/** Typical banner shapes, and how much of each the site header covers. */
const PREVIEWS = [
  { label: "Wide screen", box: "aspect-[7/2] w-full max-w-md", header: "h-[13%]" },
  { label: "Phone", box: "aspect-square w-28", header: "h-[17%]" },
];

const percent = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

type HeroFocusPickerProps = { photo: Photo; focus?: HeroFocus; onChange: (focus: HeroFocus) => void };

/** The whole photo: click it, or use the arrow keys, to move the point. */
function FocusTarget({ photo, focus = CENTER_FOCUS, onChange }: HeroFocusPickerProps) {
  const click = (event: React.MouseEvent<HTMLButtonElement>) => {
    // A key press also "clicks", with no position to read.
    if (event.detail === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    onChange({ x: percent(((event.clientX - box.left) / box.width) * 100), y: percent(((event.clientY - box.top) / box.height) * 100) });
  };
  const nudge = (event: React.KeyboardEvent) => {
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    onChange({ x: percent(focus.x + step[0]), y: percent(focus.y + step[1]) });
  };
  const label = `Banner focus point, ${focus.x}% across and ${focus.y}% down. Click or use the arrow keys to move it.`;

  return (
    <button type="button" aria-label={label} onClick={click} onKeyDown={nudge} className="relative mt-2 block w-fit max-w-full cursor-crosshair">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.thumbnailUrl ?? photo.url} alt="" className="block max-h-80 w-auto max-w-full rounded-md" />
      <span
        aria-hidden
        style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
        className="pointer-events-none absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_2px_white,0_0_0_4px_rgb(0_0_0/0.6)] transition-all duration-200"
      />
    </button>
  );
}

export function HeroFocusPicker(props: HeroFocusPickerProps) {
  const { photo, focus } = props;
  return (
    <div>
      <p className="text-sm">Click the part of the photo to keep in the banner</p>
      <FocusTarget {...props} />
      <div className="mt-3 flex flex-wrap items-end gap-3">
        {PREVIEWS.map((preview) => (
          <figure key={preview.label} className={clsx(preview.box.includes("max-w") && "min-w-0 flex-1 basis-64")}>
            <div className={clsx("relative overflow-hidden rounded-md", preview.box)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-preview src={photo.thumbnailUrl ?? photo.url} alt="" style={focusStyle(focus)} className="h-full w-full object-cover" />
              <div aria-hidden className={clsx("absolute inset-x-0 top-0 bg-background/70", preview.header)} />
            </div>
            <figcaption className="mt-1 text-xs text-muted">{preview.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
