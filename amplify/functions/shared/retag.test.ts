import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;

/** In-memory stand-in for the three tag tables. */
const db = vi.hoisted(() => ({ tables: new Map<string, Map<string, Record<string, unknown>>>() }));

vi.mock("@aws-sdk/client-dynamodb", () => ({ DynamoDBClient: class {} }));
vi.mock("@aws-sdk/lib-dynamodb", () => {
  const command = (type: string) =>
    class {
      type = type;
      constructor(public input: Record<string, never>) {}
    };
  const rowId = (row: Row) => [row.tagKey, row.photoKey].filter(Boolean).join("/");
  const table = (name: string) => {
    if (!db.tables.has(name)) db.tables.set(name, new Map());
    return db.tables.get(name)!;
  };
  const send = async ({ type, input }: { type: string; input: Record<string, never> }) => {
    const rows = table(input.TableName);
    const values = input.ExpressionAttributeValues as Record<string, unknown>;
    if (type === "get") return { Item: rows.get(rowId(input.Key)) };
    if (type === "put") rows.set(rowId(input.Item), input.Item);
    if (type === "delete") rows.delete(rowId(input.Key));
    if (type === "scan") return { Items: [...rows.values()] };
    if (type === "query") return { Items: [...rows.values()].filter((r) => r.tagKey === values[":tagKey"]) };
    if (type === "update") {
      const row = rows.get(rowId(input.Key))!;
      row.count = Number(row.count ?? 0) + Number(values[":one"] ?? values[":minusOne"]);
    }
    return {};
  };
  return {
    DynamoDBDocumentClient: { from: () => ({ send }) },
    GetCommand: command("get"),
    PutCommand: command("put"),
    DeleteCommand: command("delete"),
    ScanCommand: command("scan"),
    QueryCommand: command("query"),
    UpdateCommand: command("update"),
    BatchGetCommand: command("batchGet"),
  };
});

import { syncPhotoTags, updateTagCatalogEntry } from "./tagMetadata.js";
import { createTag, retag } from "./retag.js";

const tables = { metadata: "m", catalog: "c", assignments: "a" };
const tag = (photoKey: string, tags: string[]) =>
  syncPhotoTags({
    photoMetadataTableName: "m",
    tagCatalogTableName: "c",
    tagAssignmentsTableName: "a",
    photoKey,
    tags,
  });
const tagsOf = (photoKey: string) => db.tables.get("m")!.get(photoKey)!.tags;
const counts = () =>
  Object.fromEntries([...db.tables.get("c")!.values()].map((row) => [row.label, row.count]));

beforeEach(async () => {
  db.tables.clear();
  await tag("one", ["Eagel"]);
  await tag("two", ["Eagel", "Eagle"]);
});

describe("retag", () => {
  it("merges into an existing tag without duplicating it", async () => {
    expect(await retag(tables, "eagel", "eagle")).toEqual({ done: true, updated: 2 });
    expect(tagsOf("one")).toEqual(["Eagle"]);
    expect(tagsOf("two")).toEqual(["Eagle"]);
    expect(counts()).toEqual({ Eagle: 2 });
    expect([...db.tables.get("a")!.keys()].sort()).toEqual(["eagle/one", "eagle/two"]);
  });

  it("recases a tag and keeps its count", async () => {
    await retag(tables, "eagel", "EAGEL");
    expect(tagsOf("one")).toEqual(["EAGEL"]);
    expect(counts()).toEqual({ EAGEL: 2, Eagle: 1 });
  });

  it("deletes a tag but keeps the photos and their other tags", async () => {
    await retag(tables, "eagel", null);
    expect(tagsOf("one")).toEqual([]);
    expect(tagsOf("two")).toEqual(["Eagle"]);
    expect(counts()).toEqual({ Eagle: 1 });
  });

  it("stops at the deadline and finishes on the next call", async () => {
    expect(await retag(tables, "eagel", "Hawk", 0)).toEqual({ done: false, updated: 0 });
    expect(await retag(tables, "eagel", "Hawk")).toEqual({ done: true, updated: 2 });
    expect(counts()).toEqual({ Eagle: 1, Hawk: 2 });
  });
});

describe("tag catalog", () => {
  it("keeps the usage count when settings change", async () => {
    await updateTagCatalogEntry({ tableName: "c", tagKey: "eagel", showOnHome: false });
    expect(counts()).toEqual({ Eagel: 2, Eagle: 1 });
  });

  it("refuses to create a tag that exists", async () => {
    expect(await createTag(tables, "EAGLE")).toBeNull();
    expect(await createTag(tables, "Osprey")).toMatchObject({ label: "Osprey", showOnHome: false });
  });
});
