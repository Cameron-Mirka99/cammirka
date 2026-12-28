/** Paginated DynamoDB Scan shared by the maintenance jobs and their status check. */
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, type ScanCommandInput } from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

/** Returns every item of a scan, following pagination to the end. */
export async function scanAll(input: ScanCommandInput) {
  const items: Record<string, unknown>[] = [];
  let exclusiveStartKey: Record<string, unknown> | undefined;

  do {
    const response = await ddb.send(new ScanCommand({ ...input, ExclusiveStartKey: exclusiveStartKey }));
    items.push(...(response.Items ?? []));
    exclusiveStartKey = response.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return items;
}
