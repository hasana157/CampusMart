import { describe, expect, it } from "vitest";
import { formatPriceCents } from "../../../src/components/account/format-money";

describe("formatPriceCents", () => {
  it("formats cents as Pakistani rupees with two fractional digits", () => {
    const formatted = formatPriceCents(123456);

    expect(formatted).toContain("PKR");
    expect(formatted).toMatch(/1,234\.56/);
  });
});
