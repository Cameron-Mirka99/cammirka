/** API client for the read-only maintenance status check. */
import { authFetchJson } from "./client";

/** Items waiting per job; null when that check failed. */
export type MaintenanceStatus = {
  folderMappings: number | null;
  dimensions: number | null;
  tagCounts: number | null;
  stuckUploads: number | null;
};

/** Reports what each maintenance job has waiting, without changing anything. */
export function fetchMaintenanceStatus(): Promise<MaintenanceStatus> {
  return authFetchJson("/maintenance-status");
}
