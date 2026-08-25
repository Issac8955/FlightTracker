"use client";

import { FormEvent, useState } from "react";
import type { FlightOffer, FlightSearch, TripType } from "@/lib/types";
import { formatHkd } from "@/lib/validation";

const initialSearch: FlightSearch = { origin: "HKG", destination: "NRT", departureDate: "", returnDate: "", tripType: "round_trip" };

export function FlightTracker() {
  const [search, setSearch] = useState<FlightSearch>(initialSearch); const [flights, setFlights] = useState<FlightOffer[]>([]);
  const [loading, setLoading] = useState(false); const [error, setError] = useState(""); const [searched, setSearched] = useState(false);
  const update = (key: keyof FlightSearch, value: string) => setSearch((current) => ({ ...current, [key]: value }));
  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setSearched(false);
    const response = await fetch("/api/flights", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(search) });
    const body = await response.json(); setLoading(false); setSearched(true);
    if (!response.ok) { setError(body.error ?? "Unable to search flights."); setFlights([]); return; } setFlights(body.flights);
  }
  return <>
    <form className="panel grid" onSubmit={submit}>
      <label className="field">Trip type<select value={search.tripType} onChange={(e) => update("tripType", e.target.value as TripType)}><option value="round_trip">Return</option><option value="one_way">One way</option></select></label>
      <label className="field">From<input aria-label="Origin airport" placeholder="HKG" maxLength={3} value={search.origin} onChange={(e) => update("origin", e.target.value.toUpperCase())} required /></label>
      <label className="field">To<input aria-label="Destination airport" placeholder="NRT" maxLength={3} value={search.destination} onChange={(e) => update("destination", e.target.value.toUpperCase())} required /></label>
      <label className="field">Depart<input type="date" value={search.departureDate} onChange={(e) => update("departureDate", e.target.value)} required /></label>
      {search.tripType === "round_trip" && <label className="field">Return<input type="date" value={search.returnDate} onChange={(e) => update("returnDate", e.target.value)} required /></label>}
      <button className="primary" type="submit" disabled={loading}>{loading ? "Searching…" : "Search flights"}</button>
    </form>
    {error && <p className="notice error" role="alert">{error}</p>}
    <section className="results" aria-live="polite">
      {flights.length > 0 && <div className="result-header"><h2>Available flights</h2><span className="detail">Prices in HKD</span></div>}
      {flights.map((flight) => <FlightCard key={flight.id} flight={flight} search={search} />)}
      {searched && !loading && !error && flights.length === 0 && <p className="panel empty">No flights were found for this trip. Try another date or route.</p>}
    </section>
  </>;
}

function FlightCard({ flight, search }: { flight: FlightOffer; search: FlightSearch }) {
  const [open, setOpen] = useState(false); const [email, setEmail] = useState(""); const [min, setMin] = useState(""); const [max, setMax] = useState(String(flight.priceHkd)); const [message, setMessage] = useState(""); const [saving, setSaving] = useState(false);
  const duration = `${Math.floor(flight.durationMinutes / 60)}h ${flight.durationMinutes % 60}m`;
  async function createAlert(event: FormEvent) {
    event.preventDefault(); setSaving(true); setMessage("");
    const response = await fetch("/api/alerts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, offer: flight, search, minPriceHkd: min || undefined, maxPriceHkd: max || undefined, consent: true }) });
    const body = await response.json(); setSaving(false); setMessage(body.message ?? body.error ?? "Unable to create alert.");
  }
  return <article className="card">
    <div className="flight-row"><div><div className="route">{flight.departureAirport} → {flight.arrivalAirport}</div><div className="detail">{flight.airline} · {flight.departureTime} – {flight.arrivalTime}</div></div><div className="price">{formatHkd(flight.priceHkd)}</div></div>
    <div className="flight-row"><span className="detail">{duration} · {flight.stops === 0 ? "Nonstop" : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}</span><button type="button" className="secondary" onClick={() => setOpen(!open)}>{open ? "Close" : "Track this price"}</button></div>
    {open && <form className="alert-form" onSubmit={createAlert}>
      <label className="field span-two">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
      <label className="field">Minimum HKD<input type="number" min="1" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Optional" /></label>
      <label className="field">Maximum HKD<input type="number" min="1" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Target price" /></label>
      <button className="primary" disabled={saving}>{saving ? "Saving…" : "Email me"}</button>
      <p className="detail span-two">By continuing, you agree to receive this price alert. You can unsubscribe from the email link.</p>
      {message && <p className={`notice span-two ${message.startsWith("Unable") ? "error" : ""}`}>{message}</p>}
    </form>}
  </article>;
}
