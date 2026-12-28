/** Lists bulk uploads left in the staging prefix, meaning processing failed. */
import { ListObjectsV2Command, S3Client, type _Object } from "@aws-sdk/client-s3";
import { BULK_STAGING_PREFIX, parseBulkStagingKey } from "./photoPaths.js";

const s3 = new S3Client({ region: process.env.AWS_REGION });

/** Younger objects may still be processing, so they do not count as stuck. */
export const STUCK_AFTER_SECONDS = 300;

export type StuckUpload = { folderId: string; fileName: string; key: string; ageSeconds: number };

function toStuckUpload(obj: _Object, minAgeSeconds: number, now: number): StuckUpload[] {
  if (!obj.Key || !obj.LastModified) return [];
  const ageSeconds = Math.floor((now - obj.LastModified.getTime()) / 1000);
  const parsed = parseBulkStagingKey(obj.Key);
  if (ageSeconds < minAgeSeconds || !parsed) return [];
  return [{ folderId: parsed.folderId, fileName: parsed.fileName, key: obj.Key, ageSeconds }];
}

/** Returns every staged upload at least `minAgeSeconds` old. */
export async function listStuckUploads(bucketName: string, minAgeSeconds = STUCK_AFTER_SECONDS) {
  const now = Date.now();
  const items: StuckUpload[] = [];
  let continuationToken: string | undefined;

  do {
    const list = await s3.send(new ListObjectsV2Command({
      Bucket: bucketName,
      Prefix: BULK_STAGING_PREFIX,
      ContinuationToken: continuationToken,
    }));
    for (const obj of list.Contents ?? []) items.push(...toStuckUpload(obj, minAgeSeconds, now));
    continuationToken = list.IsTruncated ? list.NextContinuationToken : undefined;
  } while (continuationToken);

  return items;
}
