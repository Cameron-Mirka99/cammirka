"use client";

/** Tells the admin which season the site's backdrop shows and when it changes. */

import { useEffect, useState } from "react";
import { seasonFor, seasonStarts } from "@/components/background/season";

const DATE_FORMAT: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };

/** "winter" as "Winter". */
const titled = (word: string) => word[0].toUpperCase() + word.slice(1);

/** The current season and the date of each of the next four changes. */
export function SeasonSchedule() {
  // Read in the browser only: the page is built ahead of time, on another day.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  if (!today) return null;

  const starts = seasonStarts(today);
  const next = starts[0];

  return (
    <section aria-labelledby="season-schedule" className="rounded-lg border border-border p-5">
      <h2 id="season-schedule" className="text-sm font-medium uppercase tracking-wide text-muted">
        Site seasons
      </h2>
      <p className="mt-3 text-sm">
        Now: <strong className="font-medium">{titled(seasonFor(today))}</strong>. {titled(next.season)} starts in{" "}
        {next.daysAway} {next.daysAway === 1 ? "day" : "days"}.
      </p>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {starts.map(({ season, date }) => (
          <li key={season} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
            <span className="block text-xs text-muted">{titled(season)} starts</span>
            {date.toLocaleDateString("en-US", DATE_FORMAT)}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        The change follows each visitor&apos;s own clock. To preview one, add ?season=spring to a page address.
      </p>
    </section>
  );
}
