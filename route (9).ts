import { NextResponse } from "next/server";
import { db } from "@/db";
import { realEstateListings } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const rows = await db.select().from(realEstateListings).orderBy(desc(realEstateListings.createdAt));
    return NextResponse.json({
      ok: true,
      listings: rows.map((r) => ({
        id: r.id, title: r.title, location: r.location, country: r.country,
        price: parseFloat(r.price), unitPrice: parseFloat(r.unitPrice), units: r.units,
        yieldRate: parseFloat(r.yieldRate), imageUrl: r.imageUrl, description: r.description,
        status: r.status, createdAt: r.createdAt,
      })),
    });
  } catch (e) { return adminErr(e); }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const location = String(body.location ?? "").trim();
    const country = String(body.country ?? "").trim();
    const price = parseFloat(String(body.price));
    const unitPrice = parseFloat(String(body.unitPrice));
    const units = parseInt(String(body.units ?? "100"), 10);
    const yieldRate = parseFloat(String(body.yieldRate ?? "8.5"));
    if (!title || !location || !country || !price || !unitPrice || !units) return NextResponse.json({ ok: false, error: "All required fields are required" }, { status: 400 });

    await db.insert(realEstateListings).values({
      title: title.slice(0, 120),
      location: location.slice(0, 120),
      country: country.slice(0, 60),
      price: String(price),
      unitPrice: String(unitPrice),
      units,
      yieldRate: String(yieldRate),
      description: String(body.description ?? "").slice(0, 500),
      status: String(body.status ?? "active"),
      imageUrl: String(body.imageUrl ?? "").slice(0, 300),
    });
    return NextResponse.json({ ok: true, message: "Listing created" }, { status: 201 });
  } catch (e) {
    return adminErr(e);
  }
}
