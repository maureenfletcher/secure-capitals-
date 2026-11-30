import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "@/db";
import { sessions, users, profiles } from "@/db/schema";
import { eq, and, gt } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";
import { supabase } from "@/lib/supabase";
import { ADMIN_EMAIL } from "@/lib/config";

export const SESSION_COOKIE = "sc_session";
const SESSION_DAYS = 7;

export type User = InferSelectModel<typeof users>;

export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(pw: string, stored: string | null | undefined) {
  if (!stored) return false;
  try {
    const [algo, salt, hash] = stored.split("$");
    if (algo !== "scrypt" || !salt || !hash) return false;
    const candidate = crypto.scryptSync(pw, salt, 64).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(hash, "hex"));
  } catch {
    return false;
  }
}

export async function createSession(userId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 3600 * 1000);
  await db.insert(sessions).values({ token, userId, expiresAt: expires });
  try {
    const store = await cookies();
    store.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: SESSION_DAYS * 24 * 3600,
    });
  } catch {}
  await db.update(users).set({ lastActiveAt: new Date() }).where(eq(users.id, userId));
  return token;
}

export async function destroySession() {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (token) await db.delete(sessions).where(eq(sessions.token, token));
    store.delete(SESSION_COOKIE);
  } catch {}
}

export async function getSessionUser(): Promise<User | null> {
  // Read all potential sources of authentication token
  let cookieToken: string | undefined;
  try {
    const store = await cookies();
    cookieToken = store.get(SESSION_COOKIE)?.value;
  } catch {}

  let authHeader: string | null = null;
  let xSession: string | null = null;
  try {
    const hdrs = await headers();
    authHeader = hdrs.get("authorization");
    xSession = hdrs.get("x-session-token");
  } catch {}

  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;

  // Explicit headers take priority over ambient browser cookie
  const candidateTokens = [xSession, bearerToken, cookieToken].filter(Boolean) as string[];

  for (const t of candidateTokens) {
    const [row] = await db
      .select({ user: users })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.token, t), gt(sessions.expiresAt, new Date())))
      .limit(1);

    if (row) {
      await db.update(users).set({ lastActiveAt: new Date() }).where(eq(users.id, row.user.id));
      return row.user;
    }
  }

  // Also check Supabase Auth for bearer token if applicable
  if (bearerToken) {
    try {
      const { data: sbData, error: sbErr } = await supabase.auth.getUser(bearerToken);
      if (!sbErr && sbData?.user?.email) {
        const [u] = await db.select().from(users).where(eq(users.email, sbData.user.email.toLowerCase())).limit(1);
        if (u) return u;
      }
    } catch {}
  }

  return null;
}

export function isAdmin(user: User | null) {
  return !!user && (user.role === "admin" || user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

export async function getSetting(key: string, fallback: string): Promise<string> {
  const { settings } = await import("@/db/schema");
  const [row] = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return row?.value ?? fallback;
}
