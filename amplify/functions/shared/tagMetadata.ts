import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  BatchGetCommand,
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import type { CameraInfo } from "./camera.js";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const DEFAULT_UNORDERED_SORT = 1_000_000;
const MAX_SORT_ORDER = 1_000_000_000;

export type PhotoCategory = "bulk" | "final";

export type PhotoTagMetadata = {
  photoKey: string;
  tags: string[];
  tagKeys: string[];
  width?: number;
  height?: number;
  category?: PhotoCategory;
  liked?: boolean;
  takenAt?: number;
  camera?: CameraInfo;
  updatedAt: string;
};

export type TagRecord = {
  tagKey: string;
  label: string;
  createdAt: string;
  updatedAt: string;
  showOnHome: boolean;
  sortOrder: number;
  /** Photos currently carrying this tag, sitewide. Only populated when a tag-assignments table is passed to listKnownTags. */
  count?: number;
};

export function normalizeTagLabel(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function buildTagKey(value: string) {
  return normalizeTagLabel(value).toLowerCase();
}

function normalizeSortOrder(value: unknown, fallback = DEFAULT_UNORDERED_SORT) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  const nextValue = Math.trunc(value);
  if (nextValue < 0) return 0;
  if (nextValue > MAX_SORT_ORDER) return MAX_SORT_ORDER;
  return nextValue;
}

export function normalizeTags(values: string[]) {
  const seen = new Map<string, string>();

  for (const rawValue of values) {
    const label = normalizeTagLabel(rawValue);
    if (!label) continue;
    const tagKey = buildTagKey(label);
    if (!tagKey || seen.has(tagKey)) continue;
    seen.set(tagKey, label);
  }

  return Array.from(seen.entries())
    .sort((a, b) => a[1].localeCompare(b[1], undefined, { sensitivity: "base" }))
    .map(([tagKey, label]) => ({ tagKey, label }));
}

export type PhotoAttributes = {
  tags: string[];
  width?: number;
  height?: number;
  category: PhotoCategory;
  liked: boolean;
  takenAt?: number;
  camera?: CameraInfo;
};

export async function getPhotoMetadataMap(
  tableName: string | undefined,
  photoKeys: string[],
) {
  if (!tableName || photoKeys.length === 0) {
    return new Map<string, PhotoAttributes>();
  }

  const uniqueKeys = Array.from(new Set(photoKeys.filter(Boolean)));
  const results = new Map<string, PhotoAttributes>();

  for (let index = 0; index < uniqueKeys.length; index += 100) {
    const chunk = uniqueKeys.slice(index, index + 100);
    const response = await ddb.send(
      new BatchGetCommand({
        RequestItems: {
          [tableName]: {
            Keys: chunk.map((photoKey) => ({ photoKey })),
          },
        },
      }),
    );

    const items = response.Responses?.[tableName] as PhotoTagMetadata[] | undefined;
    for (const item of items ?? []) {
      results.set(item.photoKey, {
        tags: Array.isArray(item.tags) ? item.tags : [],
        width: typeof item.width === "number" ? item.width : undefined,
        height: typeof item.height === "number" ? item.height : undefined,
        // Missing category means this photo predates the bulk-review feature
        // -- treat it as an already-delivered final, never as bulk.
        category: item.category === "bulk" ? "bulk" : "final",
        liked: item.liked === true,
        takenAt: typeof item.takenAt === "number" ? item.takenAt : undefined,
        camera: item.camera,
      });
    }
  }

  return results;
}

export async function listKnownTags(
  tableName: string | undefined,
  query?: string,
) {
  if (!tableName) return [];

  const normalizedQuery = normalizeTagLabel(query ?? "").toLowerCase();
  const tags: TagRecord[] = [];
  let exclusiveStartKey: Record<string, unknown> | undefined;

  do {
    const response = await ddb.send(
      new ScanCommand({
        TableName: tableName,
        ExclusiveStartKey: exclusiveStartKey,
      }),
    );

    const items = response.Items as TagRecord[] | undefined;
    for (const item of items ?? []) {
      const label = typeof item.label === "string" ? item.label : "";
      const tagKey = typeof item.tagKey === "string" ? item.tagKey : buildTagKey(label);
      if (!label || !tagKey) continue;

      if (
        normalizedQuery &&
        !label.toLowerCase().includes(normalizedQuery) &&
        !tagKey.includes(normalizedQuery)
      ) {
        continue;
      }

      tags.push({
        tagKey,
        label,
        createdAt: item.createdAt ?? "",
        updatedAt: item.updatedAt ?? "",
        showOnHome: typeof item.showOnHome === "boolean" ? item.showOnHome : true,
        sortOrder: normalizeSortOrder(item.sortOrder),
        count: typeof item.count === "number" ? item.count : 0,
      });
    }

    exclusiveStartKey = response.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return tags.sort((a, b) =>
    a.sortOrder === b.sortOrder
      ? a.label.localeCompare(b.label, undefined, { sensitivity: "base" })
      : a.sortOrder - b.sortOrder,
  );
}

async function getNextTagSortOrder(tableName: string) {
  const tags = await listKnownTags(tableName);
  if (tags.length === 0) return 0;
  return Math.min(
    Math.max(...tags.map((tag) => normalizeSortOrder(tag.sortOrder, 0))) + 1,
    MAX_SORT_ORDER,
  );
}

export async function syncPhotoTags(params: {
  photoMetadataTableName?: string;
  tagCatalogTableName?: string;
  tagAssignmentsTableName?: string;
  photoKey: string;
  tags: string[];
  attributes?: {
    width?: number;
    height?: number;
    category?: PhotoCategory;
    takenAt?: number;
    camera?: CameraInfo;
  };
}) {
  const {
    photoMetadataTableName,
    tagCatalogTableName,
    tagAssignmentsTableName,
    photoKey,
    tags,
    attributes,
  } = params;

  if (!photoMetadataTableName || !tagCatalogTableName || !tagAssignmentsTableName || !photoKey) {
    return [];
  }

  const normalizedTags = normalizeTags(tags);
  const now = new Date().toISOString();
  let nextSortOrder = -1;

  const previous = await ddb.send(
    new GetCommand({
      TableName: photoMetadataTableName,
      Key: { photoKey },
    }),
  );

  const previousItem = previous.Item as PhotoTagMetadata | undefined;
  const previousTagKeys = new Set(
    Array.isArray(previousItem?.tagKeys)
      ? previousItem!.tagKeys
      : Array.isArray(previousItem?.tags)
      ? previousItem!.tags.map(buildTagKey)
      : [],
  );

  const nextTagKeys = new Set(normalizedTags.map((tag) => tag.tagKey));

  // Always upsert, even with an empty tag list — row absence is no longer
  // the "no tags" signal, since the row also carries width/height/category/
  // liked now and those need to survive a later tag edit that clears all
  // tags. category and liked are never supplied by a tag edit, so they must
  // always be carried forward from the previous row or they'd silently reset.
  const width = attributes?.width ?? previousItem?.width;
  const height = attributes?.height ?? previousItem?.height;
  const category = attributes?.category ?? previousItem?.category;
  const liked = previousItem?.liked;
  const takenAt = attributes?.takenAt ?? previousItem?.takenAt;
  const camera = attributes?.camera ?? previousItem?.camera;
  await ddb.send(
    new PutCommand({
      TableName: photoMetadataTableName,
      Item: {
        photoKey,
        tags: normalizedTags.map((tag) => tag.label),
        tagKeys: normalizedTags.map((tag) => tag.tagKey),
        ...(width !== undefined ? { width } : {}),
        ...(height !== undefined ? { height } : {}),
        ...(category !== undefined ? { category } : {}),
        ...(liked !== undefined ? { liked } : {}),
        ...(takenAt !== undefined ? { takenAt } : {}),
        ...(camera !== undefined ? { camera } : {}),
        updatedAt: now,
      } satisfies PhotoTagMetadata,
    }),
  );

  for (const tag of normalizedTags) {
    const existing = await ddb.send(
      new GetCommand({
        TableName: tagCatalogTableName,
        Key: { tagKey: tag.tagKey },
      }),
    );

    const existingTag = existing.Item as Partial<TagRecord> | undefined;
    if (typeof existingTag?.sortOrder !== "number") {
      if (nextSortOrder < 0) {
        nextSortOrder = await getNextTagSortOrder(tagCatalogTableName);
      }
    }

    await ddb.send(
      new PutCommand({
        TableName: tagCatalogTableName,
        Item: {
          tagKey: tag.tagKey,
          label: tag.label,
          createdAt: typeof existingTag?.createdAt === "string" ? existingTag.createdAt : now,
          updatedAt: now,
          showOnHome: typeof existingTag?.showOnHome === "boolean" ? existingTag.showOnHome : true,
          sortOrder:
            typeof existingTag?.sortOrder === "number"
              ? normalizeSortOrder(existingTag.sortOrder)
              : normalizeSortOrder(nextSortOrder++, 0),
          count: typeof existingTag?.count === "number" ? existingTag.count : 0,
        } satisfies TagRecord,
      }),
    );

    // This photo didn't already carry this tag -- bump the sitewide usage
    // counter. A separate atomic ADD (not folded into the Put above) so it
    // can't be lost to a concurrent save landing between the read and the
    // write of this same tag's catalog row.
    if (!previousTagKeys.has(tag.tagKey)) {
      await ddb.send(
        new UpdateCommand({
          TableName: tagCatalogTableName,
          Key: { tagKey: tag.tagKey },
          UpdateExpression: "ADD #count :one",
          ExpressionAttributeNames: { "#count": "count" },
          ExpressionAttributeValues: { ":one": 1 },
        }),
      );
    }
  }

  for (const tag of normalizedTags) {
    await ddb.send(
      new PutCommand({
        TableName: tagAssignmentsTableName,
        Item: {
          tagKey: tag.tagKey,
          photoKey,
          label: tag.label,
          createdAt: now,
          updatedAt: now,
        },
      }),
    );
  }

  for (const previousTagKey of previousTagKeys) {
    if (nextTagKeys.has(previousTagKey)) continue;
    await ddb.send(
      new DeleteCommand({
        TableName: tagAssignmentsTableName,
        Key: {
          tagKey: previousTagKey,
          photoKey,
        },
      }),
    );
    await ddb.send(
      new UpdateCommand({
        TableName: tagCatalogTableName,
        Key: { tagKey: previousTagKey },
        UpdateExpression: "ADD #count :minusOne",
        ExpressionAttributeNames: { "#count": "count" },
        ExpressionAttributeValues: { ":minusOne": -1 },
      }),
    );
  }

  return normalizedTags.map((tag) => tag.label);
}

export async function updateTagCatalogEntry(params: {
  tableName: string | undefined;
  tagKey?: string;
  label?: string;
  showOnHome?: boolean;
  sortOrder?: number;
}) {
  const { tableName, tagKey, label, showOnHome, sortOrder } = params;
  if (!tableName) {
    throw new Error("Tag catalog table is not configured.");
  }

  const normalizedLabel = typeof label === "string" ? normalizeTagLabel(label) : "";
  const resolvedTagKey = typeof tagKey === "string" && tagKey.trim()
    ? tagKey.trim().toLowerCase()
    : buildTagKey(normalizedLabel);

  if (!resolvedTagKey) {
    throw new Error("tagKey or label is required.");
  }

  const now = new Date().toISOString();
  const existing = await ddb.send(
    new GetCommand({
      TableName: tableName,
      Key: { tagKey: resolvedTagKey },
    }),
  );

  const existingTag = existing.Item as Partial<TagRecord> | undefined;
  const nextLabel = normalizedLabel || (typeof existingTag?.label === "string" ? existingTag.label : "");

  if (!nextLabel) {
    throw new Error("A label is required to update this tag.");
  }

  const nextRecord: TagRecord = {
    tagKey: resolvedTagKey,
    label: nextLabel,
    createdAt: typeof existingTag?.createdAt === "string" ? existingTag.createdAt : now,
    updatedAt: now,
    showOnHome: typeof showOnHome === "boolean" ? showOnHome : typeof existingTag?.showOnHome === "boolean" ? existingTag.showOnHome : true,
    sortOrder:
      typeof sortOrder === "number"
        ? normalizeSortOrder(sortOrder, 0)
        : typeof existingTag?.sortOrder === "number"
        ? normalizeSortOrder(existingTag.sortOrder)
        : await getNextTagSortOrder(tableName),
    // This is a full overwrite, so the usage counter must be carried over.
    count: typeof existingTag?.count === "number" ? existingTag.count : 0,
  };

  await ddb.send(
    new PutCommand({
      TableName: tableName,
      Item: nextRecord,
    }),
  );

  return nextRecord;
}

export async function copyPhotoTags(params: {
  photoMetadataTableName?: string;
  tagCatalogTableName?: string;
  tagAssignmentsTableName?: string;
  sourcePhotoKey: string;
  destinationPhotoKey: string;
}) {
  const {
    photoMetadataTableName,
    tagCatalogTableName,
    tagAssignmentsTableName,
    sourcePhotoKey,
    destinationPhotoKey,
  } = params;

  if (!photoMetadataTableName || !sourcePhotoKey || !destinationPhotoKey) {
    return [];
  }

  const source = await ddb.send(
    new GetCommand({
      TableName: photoMetadataTableName,
      Key: { photoKey: sourcePhotoKey },
    }),
  );

  const item = source.Item as PhotoTagMetadata | undefined;
  const sourceTags = Array.isArray(item?.tags) ? item.tags : [];
  return syncPhotoTags({
    photoMetadataTableName,
    tagCatalogTableName,
    tagAssignmentsTableName,
    photoKey: destinationPhotoKey,
    tags: sourceTags,
    // liked is deliberately not carried over -- a copy is a new photo, not
    // a continuation of the client's prior like decision on the original.
    attributes: { width: item?.width, height: item?.height, category: item?.category, takenAt: item?.takenAt, camera: item?.camera },
  });
}

export async function movePhotoTags(params: {
  photoMetadataTableName?: string;
  tagCatalogTableName?: string;
  tagAssignmentsTableName?: string;
  sourcePhotoKey: string;
  destinationPhotoKey: string;
}) {
  const copiedTags = await copyPhotoTags(params);
  await deletePhotoTags({
    photoMetadataTableName: params.photoMetadataTableName,
    tagCatalogTableName: params.tagCatalogTableName,
    tagAssignmentsTableName: params.tagAssignmentsTableName,
    photoKey: params.sourcePhotoKey,
  });
  return copiedTags;
}

export async function deletePhotoTags(params: {
  photoMetadataTableName?: string;
  tagCatalogTableName?: string;
  tagAssignmentsTableName?: string;
  photoKey: string;
}) {
  const { photoMetadataTableName, tagCatalogTableName, tagAssignmentsTableName, photoKey } = params;
  if (!photoMetadataTableName || !tagAssignmentsTableName || !photoKey) {
    return;
  }

  const existing = await ddb.send(
    new GetCommand({
      TableName: photoMetadataTableName,
      Key: { photoKey },
    }),
  );

  const item = existing.Item as PhotoTagMetadata | undefined;
  const tagKeys = Array.isArray(item?.tagKeys)
    ? item!.tagKeys
    : Array.isArray(item?.tags)
    ? item!.tags.map(buildTagKey)
    : [];

  if (item) {
    await ddb.send(
      new DeleteCommand({
        TableName: photoMetadataTableName,
        Key: { photoKey },
      }),
    );
  }

  for (const tagKey of tagKeys) {
    await ddb.send(
      new DeleteCommand({
        TableName: tagAssignmentsTableName,
        Key: { tagKey, photoKey },
      }),
    );
    if (tagCatalogTableName) {
      await ddb.send(
        new UpdateCommand({
          TableName: tagCatalogTableName,
          Key: { tagKey },
          UpdateExpression: "ADD #count :minusOne",
          ExpressionAttributeNames: { "#count": "count" },
          ExpressionAttributeValues: { ":minusOne": -1 },
        }),
      );
    }
  }
}

/**
 * Sets width/height for a photo without touching its tags — used by the
 * dimensions backfill job, which has no tag information to provide and
 * must not accidentally clear a photo's existing tags.
 */
export async function updatePhotoDimensions(params: {
  photoMetadataTableName?: string;
  photoKey: string;
  width: number;
  height: number;
}) {
  const { photoMetadataTableName, photoKey, width, height } = params;
  if (!photoMetadataTableName || !photoKey) return;

  const existing = await ddb.send(
    new GetCommand({
      TableName: photoMetadataTableName,
      Key: { photoKey },
    }),
  );
  const item = existing.Item as PhotoTagMetadata | undefined;

  await ddb.send(
    new PutCommand({
      TableName: photoMetadataTableName,
      Item: {
        photoKey,
        tags: Array.isArray(item?.tags) ? item.tags : [],
        tagKeys: Array.isArray(item?.tagKeys) ? item.tagKeys : [],
        width,
        height,
        ...(item?.category !== undefined ? { category: item.category } : {}),
        ...(item?.liked !== undefined ? { liked: item.liked } : {}),
        ...(item?.takenAt !== undefined ? { takenAt: item.takenAt } : {}),
        ...(item?.camera !== undefined ? { camera: item.camera } : {}),
        updatedAt: new Date().toISOString(),
      } satisfies PhotoTagMetadata,
    }),
  );
}

export async function listPhotoKeysForTag(
  tagAssignmentsTableName: string | undefined,
  tag: string,
) {
  if (!tagAssignmentsTableName) return [];

  const tagKey = buildTagKey(tag);
  if (!tagKey) return [];

  const response = await ddb.send(
    new QueryCommand({
      TableName: tagAssignmentsTableName,
      KeyConditionExpression: "tagKey = :tagKey",
      ExpressionAttributeValues: {
        ":tagKey": tagKey,
      },
    }),
  );

  return (response.Items ?? [])
    .map((item) => (typeof item.photoKey === "string" ? item.photoKey : ""))
    .filter(Boolean);
}
