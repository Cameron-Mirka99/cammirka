import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import {
  buildTagKey,
  normalizeTagLabel,
  syncPhotoTags,
  updateTagCatalogEntry,
  type PhotoTagMetadata,
  type TagRecord,
} from "./tagMetadata.js";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export type TagTables = { metadata: string; catalog: string; assignments: string };

export type RetagResult = {
  /** False when time ran out: call again with the same input to continue. */
  done: boolean;
  updated: number;
};

async function getTag(tables: Pick<TagTables, "catalog">, tagKey: string) {
  const response = await ddb.send(new GetCommand({ TableName: tables.catalog, Key: { tagKey } }));
  return response.Item as TagRecord | undefined;
}

/** Adds an empty tag, hidden from the home page until an admin shows it. */
export async function createTag(tables: Pick<TagTables, "catalog">, label: string) {
  if (await getTag(tables, buildTagKey(label))) return null;
  return updateTagCatalogEntry({ tableName: tables.catalog, label, showOnHome: false });
}

async function listTaggedPhotoKeys(tables: TagTables, tagKey: string) {
  const keys: string[] = [];
  let startKey: Record<string, unknown> | undefined;
  do {
    const response = await ddb.send(
      new QueryCommand({
        TableName: tables.assignments,
        KeyConditionExpression: "tagKey = :tagKey",
        ExpressionAttributeValues: { ":tagKey": tagKey },
        ExclusiveStartKey: startKey,
      }),
    );
    keys.push(...(response.Items ?? []).map((item) => String(item.photoKey)));
    startKey = response.LastEvaluatedKey;
  } while (startKey);
  return keys;
}

/** Rewrites one photo's tags. Returns false if it already had the result. */
async function retagPhoto(tables: TagTables, photoKey: string, fromKey: string, toLabel: string | null) {
  const response = await ddb.send(new GetCommand({ TableName: tables.metadata, Key: { photoKey } }));
  const tags = (response.Item as PhotoTagMetadata | undefined)?.tags ?? [];

  if (!tags.some((tag) => buildTagKey(tag) === fromKey)) {
    // Stale assignment row: the photo no longer carries the tag.
    await ddb.send(
      new DeleteCommand({ TableName: tables.assignments, Key: { tagKey: fromKey, photoKey } }),
    );
    return false;
  }
  if (toLabel !== null && tags.includes(toLabel) && buildTagKey(toLabel) === fromKey) return false;

  const others = tags.filter((tag) => buildTagKey(tag) !== fromKey);
  await syncPhotoTags({
    photoMetadataTableName: tables.metadata,
    tagCatalogTableName: tables.catalog,
    tagAssignmentsTableName: tables.assignments,
    photoKey,
    tags: toLabel === null ? others : [...others, toLabel],
  });
  return true;
}

/** The label photos should end up with: an existing target tag keeps its casing. */
async function prepareTarget(tables: TagTables, source: TagRecord, label: string) {
  const toKey = buildTagKey(label);
  const target = toKey === source.tagKey ? undefined : await getTag(tables, toKey);
  if (target) return target.label;

  // Renaming (or recasing): the new name inherits the home page settings.
  if (toKey !== source.tagKey) {
    await updateTagCatalogEntry({
      tableName: tables.catalog,
      label,
      showOnHome: source.showOnHome,
      sortOrder: source.sortOrder,
    });
  } else {
    await updateTagCatalogEntry({ tableName: tables.catalog, tagKey: toKey, label });
  }
  return label;
}

/**
 * Renames a tag on every photo, merging if the new name already exists, or
 * deletes it when `newLabel` is null. Photos themselves are never removed.
 * Safe to repeat: finished photos are skipped.
 */
export async function retag(
  tables: TagTables,
  fromKey: string,
  newLabel: string | null,
  deadline = Date.now() + 20_000,
): Promise<RetagResult> {
  const source = await getTag(tables, fromKey);
  if (!source) return { done: true, updated: 0 };

  const label = newLabel === null ? null : normalizeTagLabel(newLabel);
  const toLabel = label === null ? null : await prepareTarget(tables, source, label);

  let updated = 0;
  for (const photoKey of await listTaggedPhotoKeys(tables, fromKey)) {
    if (Date.now() > deadline) return { done: false, updated };
    if (await retagPhoto(tables, photoKey, fromKey, toLabel)) updated++;
  }

  if (toLabel === null || buildTagKey(toLabel) !== fromKey) {
    await ddb.send(new DeleteCommand({ TableName: tables.catalog, Key: { tagKey: fromKey } }));
  }
  return { done: true, updated };
}
