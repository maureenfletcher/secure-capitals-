import { NextResponse } from "next/server";
import { db } from "@/db";
import { announcements } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const rows = await db.select().from(announcements).orderBy(desc(announcements.publishedAt));
    return NextResponse.json({ ok: true, announcements: rows.map((a) => ({ id: a.id, title: a.title, message: a.message, type: a.type, active: a.active, publishedAt: a.publishedAt })) });
  } catch (e) { return adminErr(e); }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const message = String(body.message ?? "").trim();
    if (!title || !message) return NextResponse.json({ ok: false, error: "Title and message are required" }, { status: 400 });
    await db.insert(announcements).values({
      title: title.slice(0, 120),
      message: message.slice(0, 300),
      type: String(body.type ?? "info").slice(0, 20),
      active: body.active !== false,
    });
    return NextResponse.json({ ok: true, message: "Announcement published" }, { status: 201 });
  } catch (e) { return adminErr(e); }
}
