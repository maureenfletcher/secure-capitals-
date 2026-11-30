import { NextResponse } from "next/server";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { asc } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const rows = await db.select().from(settings).orderBy(asc(settings.key));
    return NextResponse.json({ ok: true, settings: rows.map((s) => ({ key: s.key, value: s.value, description: s.description })) });
  } catch (e) { return adminErr(e); }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const body = await req.json();
    const { key, value } = body ?? {};
    const k = String(key ?? "").trim();
    if (!k) return NextResponse.json({ ok: false, error: "Key is required" }, { status: 400 });
    await db.insert(settings).values({ key: k, value: String(value ?? "").slice(0, 40), description: String(body.description ?? "").slice(0, 200) })
      .onConflictDoUpdate({ target: settings.key, set: { value: String(value ?? "").slice(0, 40), description: String(body.description ?? "").slice(0, 200), updatedAt: new Date() } });
    return NextResponse.json({ ok: true, message: `Setting ${k} saved` });
  } catch (e) {
    return adminErr(e);
  }
}
