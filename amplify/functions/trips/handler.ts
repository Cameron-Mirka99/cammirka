/** /trips: anyone can read the trips, only an admin can change them. */

import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { getClaims, isAdmin } from "../shared/auth.js";
import { jsonResponse } from "../shared/response.js";
import { createTag } from "../shared/retag.js";
import { countPublicPhotos } from "./tripCounts.js";
import { freeSlug, parseTripInput, type TripInput } from "./tripInput.js";
import { listTrips, putTrip, removeTrip } from "./tripStore.js";

const METHODS = "GET,POST,OPTIONS";

type Reply = [status: number, body: Record<string, unknown>];

/** Gives the trip its own tag, hidden from the home page, if it is not there yet. */
async function ensureTag(label: string) {
  const catalog = process.env.TAG_CATALOG_TABLE_NAME;
  if (!catalog) throw new Error("TAG_CATALOG_TABLE_NAME is not configured.");
  await createTag({ catalog }, label);
}

async function save(input: TripInput): Promise<Reply> {
  const trips = await listTrips();
  const existing = trips.find((trip) => trip.slug === input.slug);
  if (input.slug && !existing) return [404, { message: "That trip no longer exists." }];

  const now = new Date().toISOString();
  const tag = input.tag || input.name;
  await ensureTag(tag);
  const trip = {
    ...input,
    tag,
    // Kept through renames, so shared links keep working.
    slug: existing?.slug ?? freeSlug(input.name, trips.map((other) => other.slug)),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  await putTrip(trip);
  return [200, { trip }];
}

async function change(body: Record<string, unknown>): Promise<Reply> {
  if (body.action === "delete" && typeof body.slug === "string" && body.slug) {
    await removeTrip(body.slug);
    return [200, { slug: body.slug }];
  }
  if (body.action !== "save") return [400, { message: "Invalid trip request." }];

  const parsed = parseTripInput(body);
  return "error" in parsed ? [400, { message: parsed.error }] : save(parsed.input);
}

function readBody(event: APIGatewayProxyEvent): Record<string, unknown> {
  try {
    return (JSON.parse(event.body ?? "{}") ?? {}) as Record<string, unknown>;
  } catch (error) {
    console.warn("Trip request body was not JSON", error);
    return {};
  }
}

/** Every trip with how many public photos it has. */
async function listTripsWithCounts() {
  const trips = await listTrips();
  return Promise.all(trips.map(async (trip) => ({ ...trip, photoCount: await countPublicPhotos(trip.tag) })));
}

async function respond(event: APIGatewayProxyEvent): Promise<Reply> {
  if (event.httpMethod === "GET") return [200, { trips: await listTripsWithCounts() }];
  if (!isAdmin(getClaims(event))) return [403, { message: "Admin access required." }];
  return change(readBody(event));
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const [status, body] = await respond(event);
    return jsonResponse(event, status, body, METHODS);
  } catch (error) {
    console.error(error);
    return jsonResponse(event, 500, { message: "The trip request failed." }, METHODS);
  }
};
