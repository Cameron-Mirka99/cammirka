/** Read-only report of which maintenance jobs have work waiting. */
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { getClaims, isAdmin } from "../shared/auth.js";
import { jsonResponse } from "../shared/response.js";
import { findMissingMappings } from "../shared/folderMappings.js";
import { findPhotosMissingDimensions } from "../shared/photoScan.js";
import { listStuckUploads } from "../shared/stuckUploads.js";
import { countDriftedTags, scanAssignmentCounts, scanCatalogTags } from "../shared/tagCounts.js";

const env = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
};

async function countMissingMappings() {
  const { missing } = await findMissingMappings(env("USER_POOL_ID"), {
    folders: env("FOLDERS_TABLE_NAME"),
    folderUsers: env("FOLDER_USERS_TABLE_NAME"),
    banned: env("BANNED_USERS_TABLE_NAME"),
  });
  return missing.length;
}

async function countMissingDimensions() {
  const photos = await findPhotosMissingDimensions(env("BUCKET_NAME"), env("PHOTO_METADATA_TABLE_NAME"));
  return photos.length;
}

async function countTagDrift() {
  const [{ counts }, tags] = await Promise.all([
    scanAssignmentCounts(env("TAG_ASSIGNMENTS_TABLE_NAME")),
    scanCatalogTags(env("TAG_CATALOG_TABLE_NAME")),
  ]);
  return countDriftedTags(tags, counts);
}

async function countStuckUploads() {
  return (await listStuckUploads(env("BUCKET_NAME"))).length;
}

/** A failed check reports null so it cannot hide the other results. */
async function safely(check: () => Promise<number>) {
  try {
    return await check();
  } catch (error) {
    console.error(`maintenanceStatus: ${check.name} failed`, error);
    return null;
  }
}

/** GET /maintenance-status (admin only). */
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  if (!isAdmin(getClaims(event))) {
    return jsonResponse(event, 403, { message: "Admin access required." }, "GET,OPTIONS");
  }
  const [folderMappings, dimensions, tagCounts, stuckUploads] = await Promise.all(
    [countMissingMappings, countMissingDimensions, countTagDrift, countStuckUploads].map(safely),
  );
  return jsonResponse(event, 200, { folderMappings, dimensions, tagCounts, stuckUploads }, "GET,OPTIONS");
};
