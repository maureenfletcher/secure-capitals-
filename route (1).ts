import { NextResponse } from "next/server";
import { db } from "@/db";
import { banners } from "@/db/schema";
import { asc } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const rows = await db.select().from(banners).orderBy(asc(banners.code));
    return NextResponse.json({ ok: true, banners: rows.map((b) => ({ id: b.id, code: b.code, title: b.title, message: b.message, active: b.active })) });
  } catch (e) { return adminErr(e); }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const body = await req.json();
    const code = String(body.code ?? "").trim();
    if (!code) return NextResponse.json({ ok: false, error: "Banner code is required" }, { status: 400 });
    await db.insert(banners).values({
      code: code.slice(0, 60),
      title: String(body.title ?? "").slice(0, 200),
      message: String(body.message ?? "").slice(0, 300),
      active: body.active === true,
      updatedAt: new Date(),
    }).onConflictDoUpdate({
      target: banners.code,
      set: { title: String(body.title ?? "").slice(0, 200), message: String(body.message ?? "").slice(0, 300), active: body.active === true, updatedAt: new Date() },
    });
    return NextResponse.json({ ok: true, message: "Banner saved" });
  } catch (e) { return adminErr(e); }
}
