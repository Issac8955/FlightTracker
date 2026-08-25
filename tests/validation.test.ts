import { describe, expect, it } from "vitest";
import { formatHkd, isPriceMatch, searchSchema } from "@/lib/validation";

describe("search validation", () => {
  it("normalizes valid airport codes", () => { const result = searchSchema.parse({ origin: "hkg", destination: "nrt", departureDate: "2026-10-10", returnDate: "2026-10-15", tripType: "round_trip" }); expect(result.origin).toBe("HKG"); });
  it("requires a return date for return trips", () => expect(searchSchema.safeParse({ origin: "HKG", destination: "NRT", departureDate: "2026-10-10", tripType: "round_trip" }).success).toBe(false));
});

describe("price rules", () => {
  it("matches inclusive target ranges", () => { expect(isPriceMatch(500, 500, 500)).toBe(true); expect(isPriceMatch(501, 500, 500)).toBe(false); });
  it("formats HKD without fractional cents", () => expect(formatHkd(1200)).toContain("1,200"));
});
