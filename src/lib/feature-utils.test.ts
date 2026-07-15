import { describe, it, expect } from "vitest";
import { STANDARD_CATEGORIES, processCarFeatures } from "./feature-utils";

describe("STANDARD_CATEGORIES", () => {
  it("exposes the expected standard categories", () => {
    expect(Array.isArray(STANDARD_CATEGORIES)).toBe(true);
    expect(STANDARD_CATEGORIES).toContain("Safety & Security");
    expect(STANDARD_CATEGORIES).toContain("Interior");
    expect(STANDARD_CATEGORIES).toContain("Factory fitted");
  });
});

describe("processCarFeatures", () => {
  it("returns an empty object for falsy input", () => {
    expect(processCarFeatures(null)).toEqual({});
    expect(processCarFeatures(undefined)).toEqual({});
    expect(processCarFeatures("")).toEqual({});
  });

  it("initialises every standard category when given valid input", () => {
    const result = processCarFeatures({ Interior: ["Leather seats"] });
    STANDARD_CATEGORIES.forEach((category) => {
      expect(result).toHaveProperty(category);
      expect(Array.isArray(result[category])).toBe(true);
    });
  });

  it("puts a flat array into the Factory fitted category and trims blanks", () => {
    const result = processCarFeatures(["ABS", "", "   ", "Airbags"]);
    expect(result["Factory fitted"]).toEqual(["ABS", "Airbags"]);
    expect(result["Seating"]).toEqual([]);
  });

  it("keeps items in their matching standard category and de-duplicates", () => {
    const result = processCarFeatures({
      "Safety & Security": ["ABS", "ABS", "Airbags"],
    });
    expect(result["Safety & Security"]).toEqual(["ABS", "Airbags"]);
  });

  it("re-routes items carrying a category prefix", () => {
    const result = processCarFeatures({
      misc: ["Safety & Security: Blind spot monitor"],
    });
    expect(result["Safety & Security"]).toContain("Blind spot monitor");
  });

  it("falls back to the Interior category for unknown groups", () => {
    const result = processCarFeatures({ randomGroup: ["Ambient lighting"] });
    expect(result["Interior"]).toContain("Ambient lighting");
  });

  it("parses a JSON string payload", () => {
    const result = processCarFeatures('{"Seating":["Heated front seats"]}');
    expect(result["Seating"]).toEqual(["Heated front seats"]);
  });

  it("strips trailing colons from feature values", () => {
    const result = processCarFeatures({ Seating: ["Leather:"] });
    expect(result["Seating"]).toEqual(["Leather"]);
  });

  it("skips values that are just a bare category name", () => {
    const result = processCarFeatures({ Interior: ["Interior", "Wood trim"] });
    expect(result["Interior"]).toEqual(["Wood trim"]);
  });
});
