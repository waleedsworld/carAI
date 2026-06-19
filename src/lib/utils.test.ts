import { describe, it, expect } from "vitest";
import { cn, formatCurrency, formatCarDescription } from "./utils";

describe("cn", () => {
  it("joins multiple class names", () => {
    expect(cn("px-2", "py-1")).toBe("px-2 py-1");
  });

  it("ignores falsy values", () => {
    const isHidden = false;
    expect(cn("px-2", isHidden && "hidden", null, undefined, "py-1")).toBe(
      "px-2 py-1"
    );
  });

  it("merges conflicting tailwind classes keeping the last one", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });

  it("supports conditional object syntax", () => {
    expect(cn("base", { active: true, disabled: false })).toBe("base active");
  });
});

describe("formatCurrency", () => {
  it("formats whole amounts as AUD without fractional digits", () => {
    const result = formatCurrency(25000);
    expect(result).toContain("25,000");
    expect(result).toContain("$");
    expect(result).not.toContain(".");
  });

  it("rounds away decimals", () => {
    expect(formatCurrency(1999.99)).toContain("2,000");
  });

  it("handles zero", () => {
    expect(formatCurrency(0)).toContain("0");
  });

  it("handles negative values", () => {
    expect(formatCurrency(-5000)).toContain("5,000");
  });
});

describe("formatCarDescription", () => {
  it("returns an empty string when there is nothing to describe", () => {
    expect(formatCarDescription()).toBe("");
    expect(formatCarDescription({}, {}, [])).toBe("");
  });

  it("renders a specifications section", () => {
    const result = formatCarDescription({ Engine: "V8", Transmission: "Auto" });
    expect(result).toContain(
      "This vehicle comes with the following specifications:"
    );
    expect(result).toContain("- Engine: V8");
    expect(result).toContain("- Transmission: Auto");
  });

  it("renders feature highlights grouped by category", () => {
    const result = formatCarDescription(
      {},
      { "Safety & Security": ["ABS", "Airbags"] }
    );
    expect(result).toContain("Key features include:");
    expect(result).toContain("Safety & Security:");
    expect(result).toContain("- ABS");
    expect(result).toContain("- Airbags");
  });

  it("limits each category to at most three features", () => {
    const result = formatCarDescription(
      {},
      { Comfort: ["a", "b", "c", "d", "e"] }
    );
    expect(result).toContain("- a");
    expect(result).toContain("- c");
    expect(result).not.toContain("- d");
    expect(result).not.toContain("- e");
  });

  it("appends a lowercased tags sentence", () => {
    const result = formatCarDescription({}, {}, ["Sporty", "Fun"]);
    expect(result).toContain(
      "This car is perfect for those looking for a sporty, fun driving experience."
    );
  });
});
