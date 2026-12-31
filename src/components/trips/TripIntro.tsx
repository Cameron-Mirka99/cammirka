/** A trip's introduction, written as plain text or HTML. */

"use client";

import clsx from "clsx";
import { parseRichText } from "./richText";

export function TripIntro({ html }: { html: string }) {
  const { content, isPlain } = parseRichText(html);
  return (
    <div className={clsx("trip-intro max-w-3xl font-serif text-lg leading-relaxed", isPlain && "whitespace-pre-line")}>
      {content}
    </div>
  );
}
