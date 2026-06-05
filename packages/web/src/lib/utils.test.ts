import { describe, expect, it } from "vitest";
import {
  formatAddress,
  formatTimestamp,
  isSameAddress,
  isDeadlinePassed,
  toUnixTimestamp,
} from "./utils";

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

describe("toUnixTimestamp", () => {
  it("returns 0n for empty string", () => {
    expect(toUnixTimestamp("")).toBe(0n);
  });

  it("converts datetime-local string to bigint seconds", () => {
    const result = toUnixTimestamp("2025-01-01T00:00");
    expect(typeof result).toBe("bigint");
    expect(result).toBeGreaterThan(0n);
  });
});

describe("isDeadlinePassed", () => {
  it("returns false for 0n", () => {
    expect(isDeadlinePassed(0n)).toBe(false);
  });

  it("returns true for deadline in the past", () => {
    expect(isDeadlinePassed(1n)).toBe(true); // unix epoch 1 is definitely past
  });

  it("returns false for deadline far in the future", () => {
    const future = BigInt(Math.floor(Date.now() / 1000) + 86400 * 365);
    expect(isDeadlinePassed(future)).toBe(false);
  });
});
