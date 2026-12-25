import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { getClaims, isAdmin } from "../shared/auth.js";
import { jsonResponse } from "../shared/response.js";
import { normalizeTagLabel, updateTagCatalogEntry } from "../shared/tagMetadata.js";
import { createTag, retag } from "../shared/retag.js";

const TAG_CATALOG_TABLE_NAME = process.env.TAG_CATALOG_TABLE_NAME;
const PHOTO_METADATA_TABLE_NAME = process.env.PHOTO_METADATA_TABLE_NAME;
const TAG_ASSIGNMENTS_TABLE_NAME = process.env.TAG_ASSIGNMENTS_TABLE_NAME;

type RequestBody = {
  /** Omitted for a plain settings change (visibility, order). */
  action?: "create" | "rename" | "delete";
  tagKey?: string;
  label?: string;
  showOnHome?: boolean;
  sortOrder?: number;
};

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    const claims = getClaims(event);
    if (!isAdmin(claims)) {
      return jsonResponse(event, 403, { message: "Admin access required." }, "POST,OPTIONS");
    }

    const body = parseBody(event);
    if (body?.action) {
      const [status, payload] = await manageTag(body);
      return jsonResponse(event, status, payload, "POST,OPTIONS");
    }
    if (typeof body?.showOnHome !== "boolean" && typeof body?.sortOrder !== "number") {
      return jsonResponse(event, 400, { message: "showOnHome or sortOrder is required." }, "POST,OPTIONS");
    }

    const tag = await updateTagCatalogEntry({
      tableName: TAG_CATALOG_TABLE_NAME,
      tagKey: body.tagKey,
      label: body.label,
      showOnHome: body.showOnHome,
      sortOrder: body.sortOrder,
    });

    return jsonResponse(event, 200, { tag }, "POST,OPTIONS");
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonResponse(event, 500, { message: "Failed to update tag catalog.", error: message }, "POST,OPTIONS");
  }
};

/** Create, rename/merge or delete a tag. Returns [status, response body]. */
async function manageTag({ action, tagKey, label }: RequestBody): Promise<[number, Record<string, unknown>]> {
  if (!TAG_CATALOG_TABLE_NAME || !PHOTO_METADATA_TABLE_NAME || !TAG_ASSIGNMENTS_TABLE_NAME) {
    return [500, { message: "Tag tables are not configured." }];
  }
  const tables = {
    catalog: TAG_CATALOG_TABLE_NAME,
    metadata: PHOTO_METADATA_TABLE_NAME,
    assignments: TAG_ASSIGNMENTS_TABLE_NAME,
  };
  const name = normalizeTagLabel(typeof label === "string" ? label : "");

  if (action === "create" && name) {
    const tag = await createTag(tables, name);
    return tag ? [200, { done: true, updated: 0 }] : [409, { message: "That tag already exists." }];
  }
  if (action === "rename" && tagKey && name) return [200, await retag(tables, tagKey, name)];
  if (action === "delete" && tagKey) return [200, await retag(tables, tagKey, null)];
  return [400, { message: "Invalid tag request." }];
}

function parseBody(event: APIGatewayProxyEvent): RequestBody | null {
  if (!event.body) return null;
  try {
    return typeof event.body === "string"
      ? (JSON.parse(event.body) as RequestBody)
      : (event.body as RequestBody);
  } catch {
    return null;
  }
}

