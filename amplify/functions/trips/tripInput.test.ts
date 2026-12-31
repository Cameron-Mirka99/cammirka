import { describe, expect, it } from "vitest";
import { freeSlug, parseTripInput, slugify } from "./tripInput.js";

const trip = { name: " Alaska ", place: "Denali, AK", startDate: "2029-07-03" };

describe("slugify", () => {
  it("makes a web address from a trip name", () => {
    expect(slugify("Great Smoky Mountains!")).toBe("great-smoky-mountains");
    expect(slugify("  Cañón & Río  ")).toBe("canon-rio");
  });
});

describe("freeSlug", () => {
  it("numbers a repeat visit to the same place", () => {
    expect(freeSlug("Alaska", [])).toBe("alaska");
    expect(freeSlug("Alaska", ["alaska", "alaska-2"])).toBe("alaska-3");
  });

  it("still gives an address to a name with no Latin letters", () => {
    expect(freeSlug("富士山", [])).toBe("trip");
  });
});

describe("parseTripInput", () => {
  it("trims the fields and treats a single date as a day trip", () => {
    expect(parseTripInput(trip)).toEqual({
      input: {
        slug: undefined,
        name: "Alaska",
        place: "Denali, AK",
        intro: "",
        abroad: false,
        startDate: "2029-07-03",
        endDate: "2029-07-03",
        tag: "",
        heroKey: "",
      },
    });
  });

  it("keeps a focus point inside the photo", () => {
    expect(parseTripInput({ ...trip, heroFocus: { x: 140, y: 20 } })).toMatchObject({ input: { heroFocus: { x: 100, y: 20 } } });
  });

  it.each([undefined, null, "top", { x: 5 }, { x: "1", y: "2" }])("leaves the focus out for %o", (heroFocus) => {
    const result = parseTripInput({ ...trip, heroFocus });
    // Not even as undefined, which DynamoDB would refuse to store.
    expect("input" in result && "heroFocus" in result.input).toBe(false);
  });

  it.each([
    [{ ...trip, name: "" }, "A trip needs a name."],
    [{ ...trip, place: " " }, "A trip needs a place."],
    [{ ...trip, startDate: "2029-02-31" }, "The start date is not a valid date."],
    [{ ...trip, endDate: "soon" }, "The end date is not a valid date."],
    [{ ...trip, endDate: "2029-07-01" }, "The trip ends before it starts."],
  ])("rejects %o", (body, error) => {
    expect(parseTripInput(body)).toEqual({ error });
  });
});
