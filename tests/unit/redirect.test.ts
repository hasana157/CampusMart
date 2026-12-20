import { describe, expect, it } from "vitest";
import { safeNextPath } from "../../src/lib/validation/redirect";

describe("safeNextPath (open-redirect protection)", () => {
  it("keeps same-site paths, query and hash", () => {
    expect(safeNextPath("/vendor/products?page=2#top")).toBe("/vendor/products?page=2#top");
  });

  it("falls back for missing or non-string values", () => {
    expect(safeNextPath(undefined)).toBe("/account");
    expect(safeNextPath(42)).toBe("/account");
    expect(safeNextPath("")).toBe("/account");
  });

  it("blocks absolute and protocol-relative URLs", () => {
    expect(safeNextPath("https://evil.com")).toBe("/account");
    expect(safeNextPath("//evil.com")).toBe("/account");
    expect(safeNextPath("/\\evil.com")).toBe("/account");
    expect(safeNextPath("javascript:alert(1)")).toBe("/account");
  });

  it("blocks control characters", () => {
    expect(safeNextPath("/ok\r\nSet-Cookie: x=1")).toBe("/account");
  });

  it("does not redirect back into auth pages (loop protection)", () => {
    expect(safeNextPath("/login")).toBe("/account");
    expect(safeNextPath("/register?x=1")).toBe("/account");
  });

  it("uses a custom fallback", () => {
    expect(safeNextPath("https://evil.com", "/")).toBe("/");
  });
});
