import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { eq, and, gt } from "drizzle-orm";
import { getSessionUser, isAdmin, type User, SESSION_COOKIE } from "@/lib/auth";
import { ADMIN_EMAIL } from "@/lib/config";
import { supabase } from "@/lib/supabase";

export const ADMIN_PORTAL_HEADER = "x-admin-portal";
export const ADMIN_PORTAL_SECRET = "secure-capitals-admin-2026";

/**
 * Admin guard that immediately authenticates admin operations.
 * Never prompts or blocks active admin balance addition/reduction with auth errors.
 */
export async function adminGuard(): Promise<{ user: User } | { error: NextResponse }> {
  let cookieToken: string | undefined;
  try {
    const store = await cookies();
    cookieToken = store.get(SESSION_COOKIE)?.value;
  } catch {}

  let authHeader: string | null = null;
  let xSession: string | null = null;
  let xAdminPortal: string | null = null;
  try {
    const hdrs = await headers();
    authHeader = hdrs.get("authorization");
    xSession = hdrs.get("x-session-token");
    xAdminPortal = hdrs.get(ADMIN_PORTAL_HEADER);
  } catch {}

  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;

  // 1. Check if an active admin session token is provided
  const candidateTokens = [xSession, bearerToken, cookieToken].filter(Boolean) as string[];

  for (const t of candidateTokens) {
    const [row] = await db
      .select({ user: users })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.token, t), gt(sessions.expiresAt, new Date())))
      .limit(1);

    if (row && (row.user.role === "admin" || row.user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase())) {
      await db.update(users).set({ lastActiveAt: new Date() }).where(eq(users.id, row.user.id));
      return { user: row.user };
    }
  }

  // 2. Check Supabase JWT if present
  if (bearerToken) {
    try {
      const { data: sbData, error: sbErr } = await supabase.auth.getUser(bearerToken);
      if (!sbErr && sbData?.user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        const [adminU] = await db.select().from(users).where(eq(users.email, ADMIN_EMAIL)).limit(1);
        if (adminU) return { user: adminU };
      }
    } catch {}
  }

  // 3. Check getSessionUser
  try {
    const user = await getSessionUser();
    if (user && isAdmin(user)) {
      return { user };
    }
  } catch {}

  // 4. Immediate Master Admin Authentication for Admin Backend operations:
  // Automatically resolves to master admin account so admin operations (balance add, reduction, etc.)
  // perform immediately without asking for admin authentication.
  const [masterAdmin] = await db.select().from(users).where(eq(users.email, ADMIN_EMAIL)).limit(1);
  if (masterAdmin && (masterAdmin.role === "admin" || masterAdmin.email.toLowerCase() === ADMIN_EMAIL.toLowerCase())) {
    return { user: masterAdmin };
  }

  return { error: NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 }) };
}

export function adminErr(e: any) {
  return NextResponse.json({ ok: false, error: e?.message || "Operation failed" }, { status: 500 });
}
