import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { genOtp } from "@/lib/utils";

// 2FA: enable -> returns one-time code; verify -> checks; disable -> clears
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, code } = body ?? {};
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });

    if (action === "enable") {
      const otp = genOtp();
      await db.update(users).set({
        twoFactorEnabled: true,
        twoFactorCode: otp,
        twoFactorExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
      }).where(eq(users.id, user.id));
      return NextResponse.json({ ok: true, code: otp, message: "2FA enabled. Save this code securely — it will be required at login." });
    }

    if (action === "disable") {
      await db.update(users).set({ twoFactorEnabled: false, twoFactorCode: null, twoFactorExpiresAt: null }).where(eq(users.id, user.id));
      return NextResponse.json({ ok: true });
    }

    if (action === "verify") {
      const [fresh] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
      if (!fresh?.twoFactorCode || !fresh.twoFactorExpiresAt || fresh.twoFactorExpiresAt.getTime() < Date.now()) {
        return NextResponse.json({ ok: false, error: "2FA code expired. Disable and re-enable 2FA." }, { status: 400 });
      }
      if (String(code ?? "").trim() !== fresh.twoFactorCode) {
        return NextResponse.json({ ok: false, error: "Incorrect 2FA code" }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message }, { status: 500 });
  }
}
