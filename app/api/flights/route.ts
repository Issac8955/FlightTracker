import { NextResponse } from "next/server";
import { FlightProviderError, searchFlights } from "@/lib/flights";
import { searchSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = searchSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid search" }, { status: 400 });
  try { return NextResponse.json({ flights: await searchFlights({ ...parsed.data, returnDate: parsed.data.returnDate || undefined }) }); }
  catch (error) { return NextResponse.json({ error: error instanceof FlightProviderError ? error.message : "Unable to search flights." }, { status: 503 }); }
}
