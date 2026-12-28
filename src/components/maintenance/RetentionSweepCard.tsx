/** Card for triggering the retention sweep by hand. */
import { useMutation } from "@tanstack/react-query";
import { triggerRetentionSweep } from "@/lib/api/photos";
import { MaintenanceCard, RunButton } from "./MaintenanceCard";

/** Fires the sweep. It deletes photos for real (DRY_RUN is off in amplify/backend.ts). */
export function RetentionSweepCard() {
  const sweep = useMutation({ mutationFn: triggerRetentionSweep });

  return (
    <MaintenanceCard
      title="Retention sweep"
      description={
        <>
          Normally runs daily at 9:00 UTC. Deletes bulk-review photos past a folder&apos;s configured
          retention. Runs asynchronously — this just fires it; check CloudWatch logs (function:
          retentionSweep) for what it found and deleted.{" "}
          <strong className="text-red-500">Running it permanently deletes those photos.</strong>
        </>
      }
    >
      <RunButton onClick={() => sweep.mutate()} busy={sweep.isPending} label="Run now" busyLabel="Triggering…" />
      {sweep.error && <p className="mt-3 text-sm text-red-500">{sweep.error.message}</p>}
      {sweep.data && <p className="mt-3 text-sm text-muted">{sweep.data.message}</p>}
    </MaintenanceCard>
  );
}
