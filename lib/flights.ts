import { createHash } from "crypto";
import type { FlightOffer, FlightSearch } from "@/lib/types";

type SerpFlight = { flights?: Array<{ airline?: string; departure_airport?: { id?: string; time?: string }; arrival_airport?: { id?: string; time?: string } }>; total_duration?: number; price?: number; layovers?: unknown[]; booking_token?: string };
type SerpResponse = { best_flights?: SerpFlight[]; other_flights?: SerpFlight[]; error?: string };

export class FlightProviderError extends Error {}

export function mapSerpFlights(payload: SerpResponse): FlightOffer[] {
  const rows = [...(payload.best_flights ?? []), ...(payload.other_flights ?? [])];
  return rows.flatMap((row, index) => {
    const legs = row.flights ?? [];
    const first = legs[0]; const last = legs.at(-1);
    if (!first?.departure_airport?.id || !last?.arrival_airport?.id || !row.price || !row.total_duration) return [];
    const identity = `${first.airline}-${first.departure_airport.id}-${last.arrival_airport.id}-${first.departure_airport.time}-${row.price}-${index}`;
    return [{
      id: createHash("sha256").update(identity).digest("hex").slice(0, 24),
      airline: first.airline ?? "Airline unavailable", departureAirport: first.departure_airport.id,
      arrivalAirport: last.arrival_airport.id, departureTime: first.departure_airport.time ?? "Time unavailable",
      arrivalTime: last.arrival_airport.time ?? "Time unavailable", durationMinutes: row.total_duration,
      stops: Math.max(0, legs.length - 1), priceHkd: row.price, bookingToken: row.booking_token
    }];
  });
}

export async function searchFlights(search: FlightSearch): Promise<FlightOffer[]> {
  if (!process.env.SERPAPI_KEY) throw new FlightProviderError("Flight search is not configured. Add SERPAPI_KEY to enable live results.");
  const params = new URLSearchParams({ engine: "google_flights", departure_id: search.origin, arrival_id: search.destination, outbound_date: search.departureDate, currency: "HKD", hl: "en", gl: "hk", type: search.tripType === "round_trip" ? "1" : "2", api_key: process.env.SERPAPI_KEY });
  if (search.tripType === "round_trip" && search.returnDate) params.set("return_date", search.returnDate);
  const response = await fetch(`https://serpapi.com/search.json?${params}`, { cache: "no-store" });
  if (!response.ok) throw new FlightProviderError("The flight provider is temporarily unavailable.");
  const payload = await response.json() as SerpResponse;
  if (payload.error) throw new FlightProviderError("The flight provider could not complete this search.");
  return mapSerpFlights(payload);
}
