/** Card for the folder-user mapping backfill. */
import { useBackfillFolderUsers } from "@/lib/query/useAdminFolderUsers";
import { useRefreshMaintenanceStatus } from "@/lib/query/useMaintenanceStatus";
import { JobStatus, plural } from "./JobStatus";
import { MaintenanceCard, RunButton } from "./MaintenanceCard";

/** Adds membership rows for users who only have the folder attribute. */
export function FolderMappingsCard() {
  const backfill = useBackfillFolderUsers();
  const refresh = useRefreshMaintenanceStatus();

  return (
    <MaintenanceCard
      title="Backfill folder-user mappings"
      description="Scans every Cognito user and ensures anyone with a folder attribute has a corresponding membership row. Removed users and deleted folders are skipped. Safe to run any time."
    >
      <JobStatus job="folderMappings" describe={(n) => `Needs run: ${plural(n, "user")} missing a folder membership.`} />
      <RunButton
        onClick={() => backfill.mutate(undefined, { onSettled: refresh })}
        busy={backfill.isPending}
        label="Run backfill"
        busyLabel="Scanning…"
      />
      {backfill.error && <p className="mt-3 text-sm text-red-500">{backfill.error.message}</p>}
      {backfill.data && (
        <p className="mt-3 text-sm text-muted">
          Scanned {backfill.data.scanned} users, updated {backfill.data.updated}.
        </p>
      )}
    </MaintenanceCard>
  );
}
