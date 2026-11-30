import { NextResponse } from "next/server";
import { db } from "@/db";
import { trustBadges } from "@/db/schema";
import { eq } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const { id } = await params;
    const bid = parseInt(id, 10);
    const body = await req.json();
    const action = body?.action;

    if (action === "delete") {
      await db.delete(trustBadges).where(eq(trustBadges.id, bid));
      return NextResponse.json({ ok: true, message: "Badge deleted" });
    }

    const updates: any = {};
    if (body.label !== undefined) updates.label = String(body.label).slice(0, 120);
    if (body.description !== undefined) updates.description = String(body.description).slice(0, 160);
    if (body.icon !== undefined) updates.icon = String(body.icon).slice(0, 40);
    if (body.order !== undefined) updates.order = parseInt(String(body.order), 10) || 0;
    if (body.active !== undefined) updates.active = Boolean(body.active);

    await db.update(trustBadges).set(updates).where(eq(trustBadges.id, bid));
    return NextResponse.json({ ok: true, message: "Badge updated" });
  } catch (e) { return adminErr(e); }
}
