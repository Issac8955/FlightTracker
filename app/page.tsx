import { FlightTracker } from "@/components/flight-tracker";

export default function Home() {
  return <main className="shell"><section className="hero"><p className="eyebrow">Flight price alerts · Hong Kong</p><h1>Find a fare worth taking.</h1><p className="lead">Search one-way or return flights, then set an HKD price range. We will email you once when the fare meets your target.</p></section><FlightTracker /><footer>Flight information is supplied through a third-party provider and is for planning only. Prices, availability, and booking conditions can change before purchase.</footer></main>;
}
