/** Card for the photo dimensions backfill. */
import { JobStatus, plural } from "./JobStatus";
import { MaintenanceCard, RunButton } from "./MaintenanceCard";
import { useDimensionsBackfill, type DimensionsProgress } from "./useDimensionsBackfill";

/** Running totals of the current or last backfill. */
function Progress({ updated, failed, remaining, totalMissing }: DimensionsProgress) {
  return (
    <p className="mt-3 text-sm text-muted">
      Updated {updated}
      {failed > 0 && `, ${failed} failed`} ·{" "}
      {remaining > 0 ? `${remaining} of ${totalMissing} remaining` : "all done"}
    </p>
  );
}

/** Measures photos that have no stored width and height. */
export function DimensionsCard() {
  const { running, progress, error, run, stop } = useDimensionsBackfill();

  return (
    <MaintenanceCard
      title="Backfill photo dimensions"
      description="Downloads and measures every photo that doesn't yet have a stored width/height (older uploads, from before this was captured automatically). Runs in small batches — safe to stop and resume later, since already-measured photos are skipped."
    >
      <JobStatus job="dimensions" describe={(n) => `Needs run: ${plural(n, "photo")} missing dimensions.`} />
      <div className="flex items-end gap-3">
        <RunButton onClick={run} busy={running} label="Run backfill" busyLabel="Running…" />
        {running && (
          <button
            onClick={stop}
            className="rounded-full border border-border px-3 py-1.5 text-xs uppercase tracking-wide text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            Stop after this batch
          </button>
        )}
      </div>
      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
      {progress && <Progress {...progress} />}
    </MaintenanceCard>
  );
}
