import { describe, expect, it } from "vitest";
import { formatAddress, formatTimestamp, isSameAddress } from "./utils";

describe("formatAddress", () => {
  it("truncates to first 6 and last 4 chars", () => {
    expect(formatAddress("0x1234567890abcdef")).toBe("0x1234...cdef");
  });
});

describe("isSameAddress", () => {
  it("matches case-insensitive", () => {
    expect(isSameAddress("0xABCD", "0xabcd")).toBe(true);
  });

  it("returns false for different addresses", () => {
    expect(isSameAddress("0xABCD", "0x1234")).toBe(false);
  });

  it("returns false when either is undefined", () => {
    expect(isSameAddress(undefined, "0xabcd")).toBe(false);
    expect(isSameAddress("0xabcd", undefined)).toBe(false);
  });
});

describe("formatTimestamp", () => {
  it("converts unix seconds to locale string", () => {
    const result = formatTimestamp(0n);
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });
});
