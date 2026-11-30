import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
    const { id } = await params;
    const [ord] = await db.select().from(orders).where(and(eq(orders.id, parseInt(id, 10)), eq(orders.userId, user.id), eq(orders.status, "open"))).limit(1);
    if (!ord) return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
    await db.update(orders).set({ status: "cancelled" }).where(eq(orders.id, ord.id));
    return NextResponse.json({ ok: true, message: "Order cancelled" });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Failed" }, { status: 500 });
  }
}
