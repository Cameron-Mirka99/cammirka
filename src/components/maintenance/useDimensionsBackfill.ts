/** Runs the photo dimensions backfill batch by batch until done or stopped. */
import { useRef, useState } from "react";
import { backfillPhotoDimensions } from "@/lib/api/photos";
import { useRefreshMaintenanceStatus } from "@/lib/query/useMaintenanceStatus";

export type DimensionsProgress = {
  updated: number;
  failed: number;
  remaining: number;
  totalMissing: number;
};

/** State and controls for the batched backfill loop. */
export function useDimensionsBackfill() {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<DimensionsProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stopRequested = useRef(false);
  const refresh = useRefreshMaintenanceStatus();

  const runBatches = async () => {
    const totals = { updated: 0, failed: 0 };
    while (!stopRequested.current) {
      const res = await backfillPhotoDimensions();
      totals.updated += res.updated;
      totals.failed += res.failed;
      setProgress({ ...totals, remaining: res.remaining, totalMissing: res.totalMissing });
      if (res.done) break;
    }
  };

  const run = async () => {
    setRunning(true);
    setError(null);
    stopRequested.current = false;
    try {
      await runBatches();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Backfill failed.");
    } finally {
      setRunning(false);
      refresh();
    }
  };

  const stop = () => {
    stopRequested.current = true;
  };

  return { running, progress, error, run, stop };
}
