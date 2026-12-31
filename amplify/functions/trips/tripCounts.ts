/** Counts each trip's public photos, which sizes its ring and knot on the tree. */

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { buildTagKey } from "../shared/tagMetadata.js";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

/** Photo keys start with their folder, so this leaves private galleries out. */
const PUBLIC_KEY_PREFIX = "public/";

export async function countPublicPhotos(tag: string) {
  const tableName = process.env.TAG_ASSIGNMENTS_TABLE_NAME;
  if (!tableName) throw new Error("TAG_ASSIGNMENTS_TABLE_NAME is not configured.");

  let count = 0;
  let startKey: Record<string, unknown> | undefined;
  do {
    const page = await ddb.send(
      new QueryCommand({
        TableName: tableName,
        KeyConditionExpression: "tagKey = :tagKey AND begins_with(photoKey, :prefix)",
        ExpressionAttributeValues: { ":tagKey": buildTagKey(tag), ":prefix": PUBLIC_KEY_PREFIX },
        Select: "COUNT",
        ExclusiveStartKey: startKey,
      }),
    );
    count += page.Count ?? 0;
    startKey = page.LastEvaluatedKey;
  } while (startKey);
  return count;
}
