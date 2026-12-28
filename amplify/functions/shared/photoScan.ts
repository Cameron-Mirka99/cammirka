/** Finds photos that have no stored width/height yet. */
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { parsePhotoIdentity } from "./photoPaths.js";
import { getPhotoMetadataMap } from "./tagMetadata.js";

const s3 = new S3Client({ region: process.env.AWS_REGION });
const MAX_SCAN = Number.parseInt(process.env.MAX_SCAN ?? "50000", 10);

/** Maps each photo's canonical key to the storage key of its full-size object. */
async function listFullSizePhotos(bucketName: string) {
  const photos = new Map<string, string>();
  let scanned = 0;
  let continuationToken: string | undefined;

  do {
    const list = await s3.send(
      new ListObjectsV2Command({ Bucket: bucketName, ContinuationToken: continuationToken }),
    );
    for (const obj of list.Contents ?? []) {
      if (++scanned > MAX_SCAN) return photos;
      if (!obj.Key || obj.Size === 0) continue;
      // Thumbnails are skipped: dimensions must come from the full image.
      const identity = parsePhotoIdentity(obj.Key);
      if (!identity || identity.variant === "thumb" || photos.has(identity.canonicalKey)) continue;
      photos.set(identity.canonicalKey, obj.Key);
    }
    continuationToken = list.IsTruncated ? list.NextContinuationToken : undefined;
  } while (continuationToken);

  return photos;
}

/** Returns the canonical and storage key of every photo still to be measured. */
export async function findPhotosMissingDimensions(bucketName: string, metadataTableName: string) {
  const photos = await listFullSizePhotos(bucketName);
  const metadata = await getPhotoMetadataMap(metadataTableName, Array.from(photos.keys()));
  return Array.from(photos, ([canonicalKey, storageKey]) => ({ canonicalKey, storageKey })).filter(
    ({ canonicalKey }) => {
      const meta = metadata.get(canonicalKey);
      return !(typeof meta?.width === "number" && typeof meta?.height === "number");
    },
  );
}
