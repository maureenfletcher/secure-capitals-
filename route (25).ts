import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { genOtp } from "@/lib/utils";

// Issues a reset OTP for an email (shown in-app since no SMTP is configured)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!email) return NextResponse.json({ ok: false, error: "Email is required" }, { status: 400 });

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    // Do not reveal whether account exists
    if (!user) {
      return NextResponse.json({ ok: true, message: "If the account exists, an OTP has been issued." });
    }

    const otp = genOtp();
    await db.update(users).set({
      otpCode: otp,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      otpPurpose: "reset",
    }).where(eq(users.id, user.id));

    return NextResponse.json({ ok: true, otp, message: "OTP issued for account recovery." });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message }, { status: 500 });
  }
}
