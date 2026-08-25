import { describe, expect, it } from "vitest";
import { mapSerpFlights } from "@/lib/flights";

describe("SerpApi flight mapping", () => {
  it("maps a Google Flights result to a stable card offer", () => {
    const result = mapSerpFlights({ best_flights: [{ price: 1700, total_duration: 280, flights: [{ airline: "Example Air", departure_airport: { id: "HKG", time: "2026-10-10 09:00" }, arrival_airport: { id: "NRT", time: "2026-10-10 15:40" } }] }] });
    expect(result[0]).toMatchObject({ airline: "Example Air", departureAirport: "HKG", arrivalAirport: "NRT", priceHkd: 1700, stops: 0 });
  });
  it("omits incomplete provider results", () => expect(mapSerpFlights({ best_flights: [{}] }).length).toBe(0));
});
