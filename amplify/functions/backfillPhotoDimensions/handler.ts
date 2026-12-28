import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Jimp } from "jimp";
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { getClaims, isAdmin } from "../shared/auth.js";
import { jsonResponse } from "../shared/response.js";
import { findPhotosMissingDimensions } from "../shared/photoScan.js";
import { updatePhotoDimensions } from "../shared/tagMetadata.js";

const BUCKET_NAME = process.env.BUCKET_NAME;
const PHOTO_METADATA_TABLE_NAME = process.env.PHOTO_METADATA_TABLE_NAME;
const DEFAULT_BATCH_SIZE = 10;
const MAX_BATCH_SIZE = 50;

const s3 = new S3Client({ region: process.env.AWS_REGION });

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    if (!BUCKET_NAME || !PHOTO_METADATA_TABLE_NAME) {
      return jsonResponse(event, 500, { message: "Server configuration is incomplete." }, "POST,OPTIONS");
    }

    const claims = getClaims(event);
    if (!isAdmin(claims)) {
      return jsonResponse(event, 403, { message: "Admin access required." }, "POST,OPTIONS");
    }

    const body = parseBody(event);
    const batchSize = Math.min(
      MAX_BATCH_SIZE,
      Math.max(1, Number.isInteger(body?.batchSize) ? body!.batchSize! : DEFAULT_BATCH_SIZE),
    );

    const needsDimensions = await findPhotosMissingDimensions(BUCKET_NAME, PHOTO_METADATA_TABLE_NAME);

    const batch = needsDimensions.slice(0, batchSize);
    const results = await Promise.all(
      batch.map(async ({ canonicalKey, storageKey }) => {
        try {
          const object = await s3.send(
            new GetObjectCommand({ Bucket: BUCKET_NAME, Key: storageKey }),
          );
          const buffer = Buffer.from(await object.Body!.transformToByteArray());
          const image = await Jimp.read(buffer);
          await updatePhotoDimensions({
            photoMetadataTableName: PHOTO_METADATA_TABLE_NAME,
            photoKey: canonicalKey,
            width: image.width,
            height: image.height,
          });
          return { canonicalKey, ok: true };
        } catch (error) {
          console.error(`Failed to backfill dimensions for ${canonicalKey}`, error);
          return { canonicalKey, ok: false };
        }
      }),
    );

    const updated = results.filter((r) => r.ok).length;
    const failed = results.length - updated;
    const remaining = needsDimensions.length - results.length;

    return jsonResponse(event, 200, {
      totalMissing: needsDimensions.length,
      processed: results.length,
      updated,
      failed,
      remaining,
      done: remaining <= 0,
    }, "POST,OPTIONS");
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonResponse(event, 500, { message: "Failed to backfill photo dimensions.", error: message }, "POST,OPTIONS");
  }
};

function parseBody(event: APIGatewayProxyEvent): { batchSize?: number } | null {
  if (!event.body) return null;
  try {
    return typeof event.body === "string" ? JSON.parse(event.body) : event.body;
  } catch {
    return null;
  }
}
