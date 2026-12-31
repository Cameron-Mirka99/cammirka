import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { jsonResponse } from "../shared/response.js";
import {
  encodeS3Key,
  isDirectPhotoObjectKey,
  parsePhotoIdentity,
} from "../shared/photoPaths.js";
import {
  getPhotoMetadataMap,
  listPhotoKeysForTag,
} from "../shared/tagMetadata.js";
import { sortByCapture } from "../shared/photoOrder.js";

const s3 = new S3Client({ region: process.env.AWS_REGION });
const BUCKET = process.env.BUCKET_NAME;
const CLOUDFRONT_DOMAIN = process.env.CLOUDFRONT_DOMAIN;
const PHOTO_METADATA_TABLE_NAME = process.env.PHOTO_METADATA_TABLE_NAME;
const TAG_ASSIGNMENTS_TABLE_NAME = process.env.TAG_ASSIGNMENTS_TABLE_NAME;
const MAX_SCAN = Number.parseInt(process.env.MAX_SCAN ?? "20000", 10);
const DEFAULT_LIMIT = Number.parseInt(process.env.DEFAULT_LIMIT ?? "200", 10);
const PUBLIC_PREFIX = "public/";

type ListedPhoto = {
  canonicalKey: string;
  fullKey?: string;
  thumbnailKey?: string;
  legacyKey?: string;
  lastModified?: Date;
};

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    if (!BUCKET) {
      return jsonResponse(event, 500, { message: "BUCKET_NAME is not configured" }, "POST,GET,OPTIONS");
    }
    if (!CLOUDFRONT_DOMAIN) {
      return jsonResponse(event, 500, { message: "CLOUDFRONT_DOMAIN is not configured" }, "POST,GET,OPTIONS");
    }

    let excludeKeys: string[] = [];
    let limit = DEFAULT_LIMIT;
    let requestedTag: string | undefined;
    let sortNewest = false;
    // Trip galleries read in the order the photos were taken.
    let sortCaptured = false;
    // Single-photo lookup for shareable photo pages.
    let requestedKey: string | undefined;

    if (event?.body) {
      try {
        const body = (typeof event.body === "string"
          ? JSON.parse(event.body)
          : event.body) as { excludeKeys?: string[]; limit?: number; tag?: string; sort?: string; key?: string };
        if (typeof body.key === "string") {
          requestedKey = body.key;
        }
        if (Array.isArray(body.excludeKeys)) excludeKeys = body.excludeKeys;
        if (Number.isInteger(body.limit) && (body.limit ?? 0) > 0) {
          limit = body.limit!;
        }
        if (typeof body.tag === "string") {
          requestedTag = body.tag;
        }
        if (body.sort === "newest") {
          sortNewest = true;
        }
        if (body.sort === "captured") {
          sortCaptured = true;
        }
      } catch {
        // ignore body parse errors
      }
    }

    const query = event?.queryStringParameters;
    if (query) {
      if (query.exclude) {
        excludeKeys = excludeKeys.concat(
          query.exclude
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
        );
      }
      if (query.limit) {
        const parsed = Number.parseInt(query.limit, 10);
        if (Number.isInteger(parsed) && parsed > 0) {
          limit = parsed;
        }
      }
      if (query.tag) {
        requestedTag = query.tag;
      }
      if (query.sort === "newest") {
        sortNewest = true;
      }
      if (query.sort === "captured") {
        sortCaptured = true;
      }
    }

    const excludeSet = new Set(excludeKeys);
    const candidates = new Map<string, ListedPhoto>();
    let scanned = 0;
    let continuationToken: string | undefined;

    do {
      const list = await s3.send(
        new ListObjectsV2Command({
          Bucket: BUCKET,
          ContinuationToken: continuationToken,
          Prefix: PUBLIC_PREFIX,
        }),
      );

      const contents = list.Contents ?? [];
      for (const obj of contents) {
        scanned++;
        if (scanned > MAX_SCAN) break;
        if (!obj.Key || obj.Size === 0) continue;
        if (!isDirectPhotoObjectKey(obj.Key, "public")) continue;
        const identity = parsePhotoIdentity(obj.Key);
        if (!identity) continue;

        const current = candidates.get(identity.canonicalKey) ?? {
          canonicalKey: identity.canonicalKey,
        };
        if (identity.variant === "full") {
          current.fullKey = obj.Key;
        } else if (identity.variant === "thumb") {
          current.thumbnailKey = obj.Key;
        } else {
          current.legacyKey = obj.Key;
        }
        if (obj.LastModified) current.lastModified = obj.LastModified;
        candidates.set(identity.canonicalKey, current);
      }

      if (scanned > MAX_SCAN) break;

      continuationToken = list.IsTruncated ? list.NextContinuationToken : undefined;
    } while (continuationToken);

    const taggedPhotoKeys = requestedTag
      ? new Set(await listPhotoKeysForTag(TAG_ASSIGNMENTS_TABLE_NAME, requestedTag))
      : null;

    const preliminaryPhotos = Array.from(candidates.values()).filter((photo) => {
      const primaryKey = photo.fullKey ?? photo.legacyKey;
      if (!primaryKey) {
        return false;
      }

      if (requestedKey && photo.canonicalKey !== requestedKey) {
        return false;
      }

      if (taggedPhotoKeys && !taggedPhotoKeys.has(photo.canonicalKey)) {
        return false;
      }

      return !excludeSet.has(photo.canonicalKey) && !excludeSet.has(primaryKey);
    });

    // Unconditional, not opt-in: the public gallery must never surface a
    // client's private bulk-review photos, even if one was ever accidentally
    // uploaded under the "public" folder. Needs metadata for the full
    // candidate set, before sampling, so a bulk photo can't win the random draw.
    const fullMeta = await getPhotoMetadataMap(
      PHOTO_METADATA_TABLE_NAME,
      preliminaryPhotos.map((photo) => photo.canonicalKey),
    );
    const eligiblePhotos = preliminaryPhotos.filter(
      (photo) => fullMeta.get(photo.canonicalKey)?.category !== "bulk",
    );

    const selectedPhotos = sortCaptured
      ? sortByCapture(eligiblePhotos, fullMeta).slice(0, limit)
      : sortNewest
      ? sortByNewest(eligiblePhotos).slice(0, limit)
      : samplePhotos(eligiblePhotos, limit);
    const baseUrl = `https://${CLOUDFRONT_DOMAIN.replace(/\/+$/, "")}`;
    const photoMeta = fullMeta;
    const photos = selectedPhotos.map((photo) => {
      const storageKey = photo.fullKey ?? photo.legacyKey;
      const thumbnailKey = photo.thumbnailKey ?? photo.fullKey ?? photo.legacyKey;
      const meta = photoMeta.get(photo.canonicalKey);
      return {
        key: photo.canonicalKey,
        storageKey,
        url: `${baseUrl}/${encodeS3Key(storageKey!)}`,
        thumbnailUrl: `${baseUrl}/${encodeS3Key(thumbnailKey!)}`,
        tags: meta?.tags ?? [],
        width: meta?.width,
        height: meta?.height,
        camera: meta?.camera,
        lastModified: photo.lastModified?.toISOString(),
      };
    });

    return jsonResponse(event, 200, {
      photos,
      meta: {
        requested: limit,
        returned: photos.length,
        excludedCount: excludeSet.size,
        scanned,
        eligibleCount: eligiblePhotos.length,
        folderId: "public",
        tag: requestedTag ?? null,
      },
    }, "POST,GET,OPTIONS");
  } catch (err) {
    console.error(err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return jsonResponse(event, 500, { message: "Error fetching photos", error: message }, "POST,GET,OPTIONS");
  }
};


function samplePhotos<T>(items: T[], limit: number) {
  if (items.length <= limit) return items;
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  return shuffled.slice(0, limit);
}

function sortByNewest(items: ListedPhoto[]) {
  return [...items].sort((a, b) => {
    const aTime = a.lastModified?.getTime() ?? 0;
    const bTime = b.lastModified?.getTime() ?? 0;
    return bTime - aTime;
  });
}
