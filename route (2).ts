import { NextResponse } from "next/server";
import { db } from "@/db";
import { trustBadges } from "@/db/schema";
import { asc } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const rows = await db.select().from(trustBadges).orderBy(asc(trustBadges.order));
    return NextResponse.json({ ok: true, badges: rows.map((b) => ({ id: b.id, label: b.label, description: b.description, icon: b.icon, active: b.active, order: b.order })) });
  } catch (e) { return adminErr(e); }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const body = await req.json();
    const label = String(body.label ?? "").trim();
    if (!label) return NextResponse.json({ ok: false, error: "Label is required" }, { status: 400 });
    await db.insert(trustBadges).values({
      label: label.slice(0, 120),
      description: String(body.description ?? "").slice(0, 160),
      icon: String(body.icon ?? "shield").slice(0, 40),
      order: parseInt(String(body.order ?? "0"), 10) || 0,
      active: body.active !== false,
    });
    return NextResponse.json({ ok: true, message: "Badge added" }, { status: 201 });
  } catch (e) { return adminErr(e); }
}
