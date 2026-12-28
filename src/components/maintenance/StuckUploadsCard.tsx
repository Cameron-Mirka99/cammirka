/** Card listing bulk uploads that failed processing. */
import { useMutation } from "@tanstack/react-query";
import { fetchStuckBulkUploads, type StuckBulkUpload } from "@/lib/api/photos";
import { useRefreshMaintenanceStatus } from "@/lib/query/useMaintenanceStatus";
import { JobStatus, plural } from "./JobStatus";
import { MaintenanceCard, RunButton } from "./MaintenanceCard";

/** File and age of each stuck upload. */
function StuckList({ items }: { items: StuckBulkUpload[] }) {
  if (items.length === 0) return <p className="mt-3 text-sm text-muted">Nothing stuck.</p>;
  return (
    <ul className="mt-3 divide-y divide-border border-y border-border text-sm">
      {items.map((item) => (
        <li key={item.key} className="flex items-center justify-between py-2">
          <span>
            {item.folderId}/{item.fileName}
          </span>
          <span className="text-xs text-muted">stuck {Math.floor(item.ageSeconds / 60)}m</span>
        </li>
      ))}
    </ul>
  );
}

/** Shows how many uploads are stuck and lists them on request. */
export function StuckUploadsCard() {
  const refresh = useRefreshMaintenanceStatus();
  const check = useMutation({ mutationFn: () => fetchStuckBulkUploads(), onSettled: refresh });

  return (
    <MaintenanceCard
      title="Stuck bulk uploads"
      description="The bulk-upload app PUTs files straight to S3; an automatic S3 event triggers processing (thumbnail + metadata). Anything still sitting here more than a few minutes after being uploaded failed processing and needs a look (check CloudWatch logs for the exact error)."
    >
      <JobStatus job="stuckUploads" severity="error" describe={(n) => `${plural(n, "upload")} failed processing.`} />
      <RunButton onClick={() => check.mutate()} busy={check.isPending} label="Show files" busyLabel="Checking…" />
      {check.error && <p className="mt-3 text-sm text-red-500">{check.error.message}</p>}
      {check.data && <StuckList items={check.data.items} />}
    </MaintenanceCard>
  );
}
