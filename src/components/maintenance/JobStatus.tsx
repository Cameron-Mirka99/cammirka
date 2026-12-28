/** Status line on a maintenance card: needs run, up to date, or unknown. */
import { useMaintenanceStatus } from "@/lib/query/useMaintenanceStatus";
import type { MaintenanceStatus } from "@/lib/api/maintenance";

type JobStatusProps = {
  job: keyof MaintenanceStatus;
  /** Sentence for a non-zero count. */
  describe: (count: number) => string;
  /** "error" for things that failed, "warning" for work that is only waiting. */
  severity?: "warning" | "error";
};

const styles = {
  warning: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  error: "border-red-500/40 bg-red-500/10 text-red-500",
};

/** Renders the current check result for one job. */
export function JobStatus({ job, describe, severity = "warning" }: JobStatusProps) {
  const { data, isFetching, isError } = useMaintenanceStatus();
  const count = data?.[job];

  if (isFetching) return <p className="mt-3 text-sm text-muted">Checking…</p>;
  if (isError || count === null || count === undefined) {
    return <p className="mt-3 text-sm text-red-500">Status check failed.</p>;
  }
  if (count === 0) return <p className="mt-3 text-sm text-muted">✓ Up to date</p>;
  return (
    <p role="alert" className={`mt-3 rounded-md border px-3 py-2 text-sm ${styles[severity]}`}>
      {describe(count)}
    </p>
  );
}

/** "1 photo" / "3 photos". */
export function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}
