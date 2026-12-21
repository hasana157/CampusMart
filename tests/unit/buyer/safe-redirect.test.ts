import { describe, expect, it } from "vitest";
import { safeRedirect } from "../../../src/lib/auth/safe-redirect";

describe("safeRedirect without an implicit destination", () => {
  it("preserves the absence of a requested destination for role-home fallback", () => {
    expect(safeRedirect(undefined, null)).toBeNull();
  });

  it("keeps a valid next path", () => {
    expect(safeRedirect("/account/orders?status=COMPLETED", null)).toBe(
      "/account/orders?status=COMPLETED",
    );
  });

  it.each(["//outside.example", "https://outside.example", "/%2f%2foutside.example"])(
    "rejects unsafe next path %s without inventing a root destination",
    (destination) => {
      expect(safeRedirect(destination, null)).toBeNull();
    },
  );
});
