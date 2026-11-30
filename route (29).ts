import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { genOtp } from "@/lib/utils";

// Generates an OTP for the current user (purpose: signup | reset | 2fa)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { purpose = "signup" } = body ?? {};
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });

    if (purpose === "reset") {
      // password-reset OTP is issued only for the reset flow (not for the logged in user)
      return NextResponse.json({ ok: false, error: "Use the forgot-password flow for resets" }, { status: 400 });
    }

    const otp = genOtp();
    await db.update(users).set({
      otpCode: otp,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      otpPurpose: purpose,
    }).where(eq(users.id, user.id));

    return NextResponse.json({ ok: true, otp });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message }, { status: 500 });
  }
}
