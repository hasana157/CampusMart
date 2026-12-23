import { describe, expect, it } from "vitest";
import { calcOrderTotal, centsToDecimal, formatPrice, parsePriceToCents } from "../../src/lib/money";

describe("money helpers", () => {
  it("sums line items in integer cents", () => {
    expect(
      calcOrderTotal([
        { unitPriceCents: 1250, quantity: 2 },
        { unitPriceCents: 399, quantity: 3 },
      ]),
    ).toBe(3697);
  });

  it("returns 0 for an empty order", () => {
    expect(calcOrderTotal([])).toBe(0);
  });

  it("parses valid prices to cents", () => {
    expect(parsePriceToCents("12.50")).toBe(1250);
    expect(parsePriceToCents("12.5")).toBe(1250);
    expect(parsePriceToCents("7")).toBe(700);
  });

  it("rejects invalid or non-positive prices", () => {
    expect(parsePriceToCents("abc")).toBeNull();
    expect(parsePriceToCents("-5")).toBeNull();
    expect(parsePriceToCents("1.234")).toBeNull();
    expect(parsePriceToCents("0")).toBeNull();
  });

  it("formats cents for display", () => {
    expect(centsToDecimal(1205)).toBe("12.05");
    expect(formatPrice(99)).toBe("PKR 0.99");
    expect(formatPrice(343239)).toBe("PKR 3,432.39");
  });
});
