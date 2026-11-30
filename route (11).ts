import { NextResponse } from "next/server";
import { db } from "@/db";
import { realEstateListings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const { id } = await params;
    const lid = parseInt(id, 10);
    const body = await req.json();
    const action = body?.action;

    if (action === "delete") {
      await db.delete(realEstateListings).where(eq(realEstateListings.id, lid));
      return NextResponse.json({ ok: true, message: "Listing deleted" });
    }

    const updates: any = {};
    if (body.title) updates.title = String(body.title).slice(0, 120);
    if (body.location) updates.location = String(body.location).slice(0, 120);
    if (body.country) updates.country = String(body.country).slice(0, 60);
    if (body.price !== undefined) { const p = parseFloat(String(body.price)); if (p > 0) updates.price = String(p); }
    if (body.unitPrice !== undefined) { const p = parseFloat(String(body.unitPrice)); if (p > 0) updates.unitPrice = String(p); }
    if (body.units !== undefined) { const u = parseInt(String(body.units), 10); if (u > 0) updates.units = u; }
    if (body.yieldRate !== undefined) { const y = parseFloat(String(body.yieldRate)); if (y > 0) updates.yieldRate = String(y); }
    if (body.description !== undefined) updates.description = String(body.description).slice(0, 500);
    if (body.imageUrl !== undefined) updates.imageUrl = String(body.imageUrl).slice(0, 300);
    if (body.status !== undefined) updates.status = String(body.status);

    await db.update(realEstateListings).set(updates).where(eq(realEstateListings.id, lid));
    return NextResponse.json({ ok: true, message: "Listing updated" });
  } catch (e) {
    return adminErr(e);
  }
}
