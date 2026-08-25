import { NextResponse } from "next/server";
import { runDailyPriceCheck } from "@/lib/alerts";

export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try { return NextResponse.json(await runDailyPriceCheck()); }
  catch (error) { console.error(error); return NextResponse.json({ error: "Price check failed" }, { status: 500 }); }
}
