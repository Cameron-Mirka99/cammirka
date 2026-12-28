/** Shared query for the maintenance status, used by the page and the nav badge. */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMaintenanceStatus, type MaintenanceStatus } from "@/lib/api/maintenance";
import { queryKeys } from "./keys";

/** The check lists the whole bucket, so other admin pages reuse it this long. */
const STATUS_STALE_MS = 5 * 60_000;

/**
 * Fetches the maintenance status.
 * @param refetchOnMount "always" forces a fresh check (the maintenance page).
 */
export function useMaintenanceStatus(refetchOnMount: boolean | "always" = true) {
  return useQuery({
    queryKey: queryKeys.maintenanceStatus,
    queryFn: fetchMaintenanceStatus,
    staleTime: STATUS_STALE_MS,
    refetchOnMount,
  });
}

/** Returns a callback that re-runs the check after a job changes something. */
export function useRefreshMaintenanceStatus() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: queryKeys.maintenanceStatus });
}

/** Number of jobs with work waiting. Failed checks are not counted. */
export function countJobsNeedingAttention(status: MaintenanceStatus | undefined) {
  return Object.values(status ?? {}).filter((count) => typeof count === "number" && count > 0).length;
}
