import { NextResponse } from "next/server";
import { db } from "@/db";
import { announcements } from "@/db/schema";
import { eq } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const { id } = await params;
    const aid = parseInt(id, 10);
    const body = await req.json();
    const action = body?.action;
    if (action === "delete") {
      await db.delete(announcements).where(eq(announcements.id, aid));
      return NextResponse.json({ ok: true });
    }
    if (action === "toggle") {
      const [row] = await db.select().from(announcements).where(eq(announcements.id, aid)).limit(1);
      if (!row) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
      await db.update(announcements).set({ active: !row.active }).where(eq(announcements.id, aid));
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (e) { return adminErr(e); }
}
