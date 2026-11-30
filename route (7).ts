import { NextResponse } from "next/server";
import { db } from "@/db";
import { kycDocuments, loanDocuments, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;

  try {
    const kycDocs = await db.select({
      doc: kycDocuments,
      email: users.email,
      fullName: users.fullName,
    }).from(kycDocuments).leftJoin(users, eq(kycDocuments.userId, users.id)).orderBy(desc(kycDocuments.createdAt)).limit(100);

    const loanDocs = await db.select({
      doc: loanDocuments,
      email: users.email,
      fullName: users.fullName,
      loanId: loanDocuments.loanId,
    }).from(loanDocuments).leftJoin(users, eq(loanDocuments.userId, users.id)).orderBy(desc(loanDocuments.createdAt)).limit(100);

    return NextResponse.json({
      ok: true,
      items: [
        ...kycDocs.map((d) => ({
          id: d.doc.id, kind: "kyc", fileName: d.doc.fileName, status: d.doc.status, size: d.doc.size,
          userId: d.doc.userId, userEmail: d.email, fullName: d.fullName, createdAt: d.doc.createdAt,
        })),
        ...loanDocs.map((d) => ({
          id: d.doc.id, kind: "loan", fileName: d.doc.fileName, status: d.doc.status, size: d.doc.size,
          userId: d.doc.userId, loanId: d.loanId, userEmail: d.email, fullName: d.fullName, createdAt: d.doc.createdAt,
        })),
      ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    });
  } catch (e) {
    return adminErr(e);
  }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;

  try {
    const body = await req.json();
    const { id, kind, action } = body ?? {};
    const did = parseInt(String(id), 10);

    if (kind === "kyc") {
      const [doc] = await db.select().from(kycDocuments).where(eq(kycDocuments.id, did)).limit(1);
      if (!doc) return NextResponse.json({ ok: false, error: "Document not found" }, { status: 404 });
      await db.update(kycDocuments).set({ status: action === "reject" ? "rejected" : "approved" }).where(eq(kycDocuments.id, did));

      if (action === "reject") {
        await db.update(users).set({ kycStatus: "rejected" }).where(eq(users.id, doc.userId));
      } else {
        // approve: check remaining pending docs for this user
        const remaining = await db.select().from(kycDocuments).where(and(eq(kycDocuments.userId, doc.userId), eq(kycDocuments.status, "pending")));
        if (remaining.length === 0) {
          await db.update(users).set({ kycStatus: "verified" }).where(eq(users.id, doc.userId));
        }
      }
      return NextResponse.json({ ok: true, message: action === "reject" ? "Document rejected" : "Document approved" });
    }

    if (kind === "loan") {
      const [doc] = await db.select().from(loanDocuments).where(eq(loanDocuments.id, did)).limit(1);
      if (!doc) return NextResponse.json({ ok: false, error: "Document not found" }, { status: 404 });
      await db.update(loanDocuments).set({ status: action === "reject" ? "rejected" : "approved" }).where(eq(loanDocuments.id, did));
      return NextResponse.json({ ok: true, message: action === "reject" ? "Document rejected" : "Document approved" });
    }

    return NextResponse.json({ ok: false, error: "Invalid kind" }, { status: 400 });
  } catch (e) {
    return adminErr(e);
  }
}
