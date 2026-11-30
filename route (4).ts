import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin";
import { getSessionUser, isAdmin } from "@/lib/auth";
import { ADMIN_EMAIL } from "@/lib/config";

export async function GET() {
  // First, check if the request provides an admin session (via header or cookie)
  const guard = await adminGuard();
  if ("user" in guard) {
    return NextResponse.json({
      ok: true,
      authenticated: true,
      isAdmin: true,
      isNormalUser: false,
      user: {
        id: guard.user.id,
        email: guard.user.email,
        fullName: guard.user.fullName,
        role: guard.user.role,
        isAdmin: true,
      },
    });
  }

  // If not admin, check if a normal user is signed in
  const normalUser = await getSessionUser();
  if (normalUser) {
    const isUserAdmin = isAdmin(normalUser) || normalUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
    return NextResponse.json({
      ok: true,
      authenticated: true,
      isAdmin: isUserAdmin,
      isNormalUser: !isUserAdmin,
      user: {
        id: normalUser.id,
        email: normalUser.email,
        fullName: normalUser.fullName,
        role: normalUser.role,
        isAdmin: isUserAdmin,
      },
    });
  }

  return NextResponse.json({
    ok: false,
    authenticated: false,
    isAdmin: false,
    isNormalUser: false,
  });
}
