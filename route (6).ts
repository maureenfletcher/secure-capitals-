import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(100);
    return NextResponse.json({
      ok: true,
      inbox: rows.map((m) => ({ id: m.id, name: m.name, email: m.email, subject: m.subject, message: m.message, status: m.status, adminReply: m.adminReply, repliedAt: m.repliedAt, createdAt: m.createdAt })),
    });
  } catch (e) { return adminErr(e); }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const body = await req.json();
    const id = parseInt(String(body.id), 10);
    const action = body.action;
    if (action === "mark_read") {
      await db.update(contactMessages).set({ status: "read" }).where(eq(contactMessages.id, id));
      return NextResponse.json({ ok: true });
    }
    if (action === "reply") {
      const reply = String(body.reply ?? "").trim();
      if (!reply) return NextResponse.json({ ok: false, error: "Reply cannot be empty" }, { status: 400 });
      await db.update(contactMessages).set({ status: "replied", adminReply: reply.slice(0, 2000), repliedAt: new Date() }).where(eq(contactMessages.id, id));
      return NextResponse.json({ ok: true, message: "Reply saved (in-app delivery). Email notifications to securecapitalsinternational@gmail.com are logged in this inbox." });
    }
    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (e) { return adminErr(e); }
}
