/** Admin maintenance page: checks on load which jobs have work waiting. */
"use client";

import { SeasonSchedule } from "@/components/admin/SeasonSchedule";
import { DimensionsCard } from "@/components/maintenance/DimensionsCard";
import { FolderMappingsCard } from "@/components/maintenance/FolderMappingsCard";
import { RetentionSweepCard } from "@/components/maintenance/RetentionSweepCard";
import { StuckUploadsCard } from "@/components/maintenance/StuckUploadsCard";
import { TagCountsCard } from "@/components/maintenance/TagCountsCard";
import { useMaintenanceStatus } from "@/lib/query/useMaintenanceStatus";

export default function MaintenancePage() {
  // Always re-check here; the nav badge alone can reuse a recent result.
  useMaintenanceStatus("always");

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl italic">Maintenance</h1>
        <p className="mt-1 text-sm text-muted">Operational tools, used occasionally.</p>
      </div>
      <FolderMappingsCard />
      <DimensionsCard />
      <TagCountsCard />
      <StuckUploadsCard />
      <RetentionSweepCard />
      <SeasonSchedule />
    </div>
  );
}
