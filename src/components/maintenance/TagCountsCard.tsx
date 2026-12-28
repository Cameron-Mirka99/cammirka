/** Card for the tag count recompute. */
import { useMutation } from "@tanstack/react-query";
import { recomputeTagCounts } from "@/lib/api/tags";
import { useRefreshMaintenanceStatus } from "@/lib/query/useMaintenanceStatus";
import { JobStatus, plural } from "./JobStatus";
import { MaintenanceCard, RunButton } from "./MaintenanceCard";

/** Retallies every tag's stored usage count. */
export function TagCountsCard() {
  const refresh = useRefreshMaintenanceStatus();
  const recompute = useMutation({ mutationFn: recomputeTagCounts, onSettled: refresh });

  return (
    <MaintenanceCard
      title="Recompute tag counts"
      description="Tag suggestions are ordered by how many photos carry each tag, kept as a running counter rather than counted live. Run this once to seed counts for tags that existed before that counter was added, or any time you suspect drift — it retallies every tag from scratch off the actual photo-tag assignments."
    >
      <JobStatus job="tagCounts" describe={(n) => `Needs run: ${plural(n, "tag")} with a wrong count.`} />
      <RunButton onClick={() => recompute.mutate()} busy={recompute.isPending} label="Recompute now" busyLabel="Recomputing…" />
      {recompute.error && <p className="mt-3 text-sm text-red-500">{recompute.error.message}</p>}
      {recompute.data && (
        <p className="mt-3 text-sm text-muted">
          Updated {plural(recompute.data.tagsUpdated, "tag")} from{" "}
          {plural(recompute.data.totalAssignments, "photo-tag assignment")}.
        </p>
      )}
    </MaintenanceCard>
  );
}
