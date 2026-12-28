import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { getClaims, isAdmin } from "../shared/auth.js";
import { jsonResponse } from "../shared/response.js";
import { listStuckUploads, STUCK_AFTER_SECONDS } from "../shared/stuckUploads.js";

const BUCKET_NAME = process.env.BUCKET_NAME;

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    if (!BUCKET_NAME) {
      return jsonResponse(event, 500, { message: "BUCKET_NAME is not configured." }, "GET,OPTIONS");
    }

    const claims = getClaims(event);
    if (!isAdmin(claims)) {
      return jsonResponse(event, 403, { message: "Admin access required." }, "GET,OPTIONS");
    }

    const minAgeParam = event.queryStringParameters?.minAgeSeconds;
    const parsedMinAge = minAgeParam ? Number.parseInt(minAgeParam, 10) : NaN;
    const minAgeSeconds = Number.isInteger(parsedMinAge) && parsedMinAge >= 0
      ? parsedMinAge
      : STUCK_AFTER_SECONDS;

    const items = await listStuckUploads(BUCKET_NAME, minAgeSeconds);

    return jsonResponse(event, 200, { items }, "GET,OPTIONS");
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonResponse(event, 500, { message: "Failed to list stuck uploads.", error: message }, "GET,OPTIONS");
  }
};
