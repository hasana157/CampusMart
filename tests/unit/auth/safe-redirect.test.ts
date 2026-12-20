import { describe, expect, it } from "vitest";
import { safeRedirect } from "../../../src/lib/auth/safe-redirect";

describe("safeRedirect", () => {
  it.each(["//evil.com", "/\\evil.com", "https://x", "javascript:alert(1)"])(
    "falls back for unsafe destination %s",
    (destination) => {
      expect(safeRedirect(destination, "/account")).toBe("/account");
    },
  );

  it("allows same-site paths with query and fragment", () => {
    expect(safeRedirect("/account/orders?status=open#recent")).toBe(
      "/account/orders?status=open#recent",
    );
  });

  it("rejects encoded path separators that could become protocol-relative", () => {
    expect(safeRedirect("/%2f%2fevil.com")).toBe("/");
    expect(safeRedirect("/%5cevil.com")).toBe("/");
  });
});
