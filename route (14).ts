import { NextResponse } from "next/server";
import { db } from "@/db";
import { livePopups, popupConfig } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const [cfg] = await db.select().from(popupConfig).where(eq(popupConfig.id, 1)).limit(1);
    const messages = await db.select().from(livePopups).orderBy(asc(livePopups.order), asc(livePopups.id));
    return NextResponse.json({
      ok: true,
      config: cfg ? { enabled: cfg.enabled, intervalSeconds: cfg.intervalSeconds, staySeconds: cfg.staySeconds } : { enabled: true, intervalSeconds: 7, staySeconds: 5 },
      messages: messages.map((m) => ({ id: m.id, name: m.name, flag: m.flag, country: m.country, countryName: m.countryName, action: m.action, amountText: m.amountText, timeText: m.timeText, enabled: m.enabled, order: m.order })),
    });
  } catch (e) { return adminErr(e); }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const body = await req.json();
    const action = body?.action;

    if (action === "config") {
      // update config
      const updates: any = { updatedAt: new Date() };
      if (body.enabled !== undefined) updates.enabled = Boolean(body.enabled);
      if (body.intervalSeconds !== undefined) {
        const n = parseInt(String(body.intervalSeconds), 10);
        if (!n || n < 5 || n > 10) return NextResponse.json({ ok: false, error: "Interval must be between 5 and 10 seconds" }, { status: 400 });
        updates.intervalSeconds = n;
      }
      if (body.staySeconds !== undefined) {
        const n = parseInt(String(body.staySeconds), 10);
        if (!n || n < 3 || n > 10) return NextResponse.json({ ok: false, error: "Stay duration must be between 3 and 10 seconds" }, { status: 400 });
        updates.staySeconds = n;
      }
      await db.insert(popupConfig).values({ id: 1, ...updates }).onConflictDoUpdate({ target: popupConfig.id, set: updates });
      return NextResponse.json({ ok: true, message: "Popup settings saved" });
    }

    // create message
    const name = String(body.name ?? "").trim();
    const flag = String(body.flag ?? "🌍").trim().slice(0, 4);
    const country = String(body.country ?? "").trim();
    const countryName = String(body.countryName ?? country).trim();
    const actionText = String(body.action ?? "").trim();
    const amountText = String(body.amountText ?? "").trim();
    if (!name || !country || !actionText) return NextResponse.json({ ok: false, error: "Name, city/country and action are required" }, { status: 400 });

    const [existing] = await db.select().from(livePopups).orderBy(asc(livePopups.order)).limit(1);
    await db.insert(livePopups).values({
      name: name.slice(0, 40),
      flag,
      country: country.slice(0, 40),
      countryName: countryName.slice(0, 60),
      action: actionText.slice(0, 160),
      amountText: amountText.slice(0, 60),
      timeText: String(body.timeText ?? "Just now").slice(0, 40),
      enabled: body.enabled !== false,
      order: (existing?.order ?? 0) + 1,
    });
    return NextResponse.json({ ok: true, message: "Popup message added" }, { status: 201 });
  } catch (e) {
    return adminErr(e);
  }
}
