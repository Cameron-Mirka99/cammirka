// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { APIGatewayProxyEvent } from "aws-lambda";

const store = vi.hoisted(() => ({ listTrips: vi.fn(), putTrip: vi.fn(), removeTrip: vi.fn() }));
const createTag = vi.hoisted(() => vi.fn());
vi.mock("./tripStore.js", () => store);
vi.mock("../shared/retag.js", () => ({ createTag }));
const countPublicPhotos = vi.hoisted(() => vi.fn());
vi.mock("./tripCounts.js", () => ({ countPublicPhotos }));

import { handler } from "./handler.js";

const request = (httpMethod: string, body?: unknown, groups = "[admin]") =>
  ({
    httpMethod,
    headers: {},
    body: body ? JSON.stringify(body) : null,
    requestContext: { authorizer: { claims: { "cognito:groups": groups } } },
  }) as unknown as APIGatewayProxyEvent;

const save = { action: "save", name: "Alaska", place: "Denali", startDate: "2029-07-03" };

describe("trips handler", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("TAG_CATALOG_TABLE_NAME", "catalog");
    store.listTrips.mockResolvedValue([{ slug: "alaska", createdAt: "then" }]);
  });

  it("lets anyone read the trips, with their public photo counts", async () => {
    countPublicPhotos.mockResolvedValue(12);
    const response = await handler(request("GET", undefined, ""));
    expect(JSON.parse(response.body).trips).toEqual([expect.objectContaining({ slug: "alaska", photoCount: 12 })]);
  });

  it("refuses changes from someone who is not an admin", async () => {
    const response = await handler(request("POST", save, "[editors]"));
    expect(response.statusCode).toBe(403);
    expect(store.putTrip).not.toHaveBeenCalled();
  });

  it("saves a new trip with a free address and its own tag", async () => {
    const response = await handler(request("POST", save));
    expect(JSON.parse(response.body).trip).toMatchObject({ slug: "alaska-2", tag: "Alaska" });
    expect(createTag).toHaveBeenCalledWith({ catalog: "catalog" }, "Alaska");
  });

  it("keeps the address and creation time when a trip is renamed", async () => {
    await handler(request("POST", { ...save, slug: "alaska", name: "Denali" }));
    expect(store.putTrip).toHaveBeenCalledWith(
      expect.objectContaining({ slug: "alaska", createdAt: "then", name: "Denali" })
    );
  });

  it("does not recreate a trip that was deleted while being edited", async () => {
    const response = await handler(request("POST", { ...save, slug: "gone" }));
    expect(response.statusCode).toBe(404);
  });

  it("deletes a trip", async () => {
    await handler(request("POST", { action: "delete", slug: "alaska" }));
    expect(store.removeTrip).toHaveBeenCalledWith("alaska");
  });
});
