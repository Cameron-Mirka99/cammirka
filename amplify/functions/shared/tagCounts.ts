/** Real and stored tag usage counts, for the recompute job and the status check. */
import { scanAll } from "./scanAll.js";

/** Counts assignment rows per tag. These rows are the source of truth. */
export async function scanAssignmentCounts(tableName: string) {
  const rows = await scanAll({ TableName: tableName, ProjectionExpression: "tagKey" });
  const counts = new Map<string, number>();
  let totalAssignments = 0;

  for (const { tagKey } of rows) {
    if (typeof tagKey !== "string" || !tagKey) continue;
    counts.set(tagKey, (counts.get(tagKey) ?? 0) + 1);
    totalAssignments += 1;
  }
  return { counts, totalAssignments };
}

/** Lists every catalog tag with its stored count (0 when never set). */
export async function scanCatalogTags(tableName: string) {
  const rows = await scanAll({
    TableName: tableName,
    ProjectionExpression: "tagKey, #count",
    ExpressionAttributeNames: { "#count": "count" },
  });
  return rows.flatMap((row) =>
    typeof row.tagKey === "string" ? [{ tagKey: row.tagKey, count: Number(row.count ?? 0) }] : [],
  );
}

/** Number of catalog tags whose stored count differs from the real one. */
export function countDriftedTags(tags: { tagKey: string; count: number }[], actual: Map<string, number>) {
  return tags.filter((tag) => tag.count !== (actual.get(tag.tagKey) ?? 0)).length;
}
