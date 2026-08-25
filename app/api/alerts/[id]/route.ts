import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { findRecipientByManageToken } from "@/lib/alerts";
import { database } from "@/lib/db";
import { alerts } from "@/lib/db/schema";

async function owner(request: Request, id: string) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return null; const recipient = await findRecipientByManageToken(token); if (!recipient) return null;
  const alert = await database().query.alerts.findFirst({ where: and(eq(alerts.id, id), eq(alerts.recipientId, recipient.id)) }); return alert;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const alert = await owner(request, (await context.params).id); if (!alert) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await database().update(alerts).set({ active: !alert.active }).where(eq(alerts.id, alert.id)); return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const alert = await owner(request, (await context.params).id); if (!alert) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await database().delete(alerts).where(eq(alerts.id, alert.id)); return NextResponse.json({ ok: true });
}
