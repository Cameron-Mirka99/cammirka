/** Reads and writes trip records in DynamoDB. */

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DeleteCommand, DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { scanAll } from "../shared/scanAll.js";
import type { TripInput } from "./tripInput.js";

export type TripRecord = TripInput & {
  slug: string;
  createdAt: string;
  updatedAt: string;
};

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

function tableName() {
  const name = process.env.TRIPS_TABLE_NAME;
  if (!name) throw new Error("TRIPS_TABLE_NAME is not configured.");
  return name;
}

/** Every trip, newest first. */
export async function listTrips() {
  const trips = (await scanAll({ TableName: tableName() })) as TripRecord[];
  return trips.sort((a, b) => b.startDate.localeCompare(a.startDate));
}

/** Creates the trip, or overwrites the one with the same slug. */
export async function putTrip(trip: TripRecord) {
  await ddb.send(new PutCommand({ TableName: tableName(), Item: trip }));
}

/** Removes the trip record only. Its photos and tag stay. */
export async function removeTrip(slug: string) {
  await ddb.send(new DeleteCommand({ TableName: tableName(), Key: { slug } }));
}
