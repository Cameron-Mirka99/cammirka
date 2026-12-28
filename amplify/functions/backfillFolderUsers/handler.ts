import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { getClaims, isAdmin } from "../shared/auth.js";
import { jsonResponse } from "../shared/response.js";
import { findMissingMappings } from "../shared/folderMappings.js";

const USER_POOL_ID = process.env.USER_POOL_ID;
const FOLDER_USERS_TABLE_NAME = process.env.FOLDER_USERS_TABLE_NAME;
const BANNED_USERS_TABLE_NAME = process.env.BANNED_USERS_TABLE_NAME;
const FOLDERS_TABLE_NAME = process.env.FOLDERS_TABLE_NAME;

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    if (!USER_POOL_ID || !FOLDER_USERS_TABLE_NAME || !BANNED_USERS_TABLE_NAME || !FOLDERS_TABLE_NAME) {
      return jsonResponse(event, 500, { message: "Server configuration is incomplete." }, "POST,OPTIONS");
    }

    const claims = getClaims(event);
    if (!isAdmin(claims)) {
      return jsonResponse(event, 403, { message: "Admin access required." }, "POST,OPTIONS");
    }

    const { scanned, missing } = await findMissingMappings(USER_POOL_ID, {
      folders: FOLDERS_TABLE_NAME,
      folderUsers: FOLDER_USERS_TABLE_NAME,
      banned: BANNED_USERS_TABLE_NAME,
    });
    for (const mapping of missing) {
      await ddb.send(
        new PutCommand({
          TableName: FOLDER_USERS_TABLE_NAME,
          Item: { ...mapping, createdAt: new Date().toISOString() },
        }),
      );
    }
    const updated = missing.length;

    return jsonResponse(event, 200, { scanned, updated }, "POST,OPTIONS");
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonResponse(
      event,
      500,
      { message: "Failed to backfill folder users.", error: message },
      "POST,OPTIONS",
    );
  }
};
