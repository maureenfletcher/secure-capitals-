import { NextResponse } from "next/server";
import { db } from "@/db";
import { livePopups } from "@/db/schema";
import { eq } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const { id } = await params;
    const pid = parseInt(id, 10);
    const body = await req.json();
    const action = body?.action;

    if (action === "delete") {
      await db.delete(livePopups).where(eq(livePopups.id, pid));
      return NextResponse.json({ ok: true, message: "Popup deleted" });
    }

    const updates: any = {};
    if (body.name) updates.name = String(body.name).slice(0, 40);
    if (body.flag) updates.flag = String(body.flag).slice(0, 4);
    if (body.country !== undefined) updates.country = String(body.country).slice(0, 40);
    if (body.countryName !== undefined) updates.countryName = String(body.countryName).slice(0, 60);
    if (body.action !== undefined) updates.action = String(body.action).slice(0, 160);
    if (body.amountText !== undefined) updates.amountText = String(body.amountText).slice(0, 60);
    if (body.timeText !== undefined) updates.timeText = String(body.timeText).slice(0, 40);
    if (body.enabled !== undefined) updates.enabled = Boolean(body.enabled);
    if (body.order !== undefined) updates.order = parseInt(String(body.order), 10) || 0;

    await db.update(livePopups).set(updates).where(eq(livePopups.id, pid));
    return NextResponse.json({ ok: true, message: "Popup updated" });
  } catch (e) { return adminErr(e); }
}
