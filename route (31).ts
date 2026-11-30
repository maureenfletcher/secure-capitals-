import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, profiles, wallets } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, createSession, isAdmin } from "@/lib/auth";
import { genAccountNumber, genIban, swiftFor } from "@/lib/utils";
import { ADMIN_EMAIL } from "@/lib/config";
import { supabaseSignUp } from "@/lib/supabase";

async function genUniqueAccountNumber() {
  for (let i = 0; i < 30; i++) {
    const n = genAccountNumber();
    const [row] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.accountNumber, n)).limit(1);
    if (!row) return n;
  }
  return String(Math.floor(1000000000 + Math.random() * 9000000000));
}

async function genUniqueIban() {
  for (let i = 0; i < 30; i++) {
    const iban = genIban();
    const [row] = await db.select({ id: users.id }).from(users).where(eq(users.iban, iban)).limit(1);
    if (!row) return iban;
  }
  return `SC88SCIN${Math.floor(1000000000000000 + Math.random() * 9000000000000000)}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { fullName, email, phone, country, city, password } = body ?? {};

    if (!fullName || !email || !password) {
      return NextResponse.json({ ok: false, error: "Full name, email and password are required." }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json({ ok: false, error: "Password must be at least 8 characters." }, { status: 400 });
    }
    const emailNorm = String(email).trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailNorm)) {
      return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
    }

    // Check existing
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, emailNorm)).limit(1);
    if (existing) {
      return NextResponse.json({ ok: false, error: "An account with this email already exists. Please log in." }, { status: 409 });
    }

    const isAdminEmail = emailNorm === ADMIN_EMAIL.toLowerCase();
    const accountNumber = await genUniqueAccountNumber();
    const iban = await genUniqueIban();
    const swift = swiftFor(country || "US");
    const passwordHash = hashPassword(password);

    // Register user in Supabase Auth
    let supabaseId: string | null = null;
    try {
      const sbResult = await supabaseSignUp({
        email: emailNorm,
        password: String(password),
        fullName: String(fullName).trim(),
        phone: phone ? String(phone).slice(0, 30) : null,
        accountNumber,
      });
      if (sbResult.data?.id) {
        supabaseId = sbResult.data.id;
      }
    } catch (sbErr) {
      console.warn("Supabase auth signup notice:", sbErr);
    }

    // Insert user into users table
    const [user] = await db.insert(users).values({
      email: emailNorm,
      phone: phone ? String(phone).slice(0, 30) : null,
      fullName: String(fullName).trim().slice(0, 120),
      country: country ? String(country).slice(0, 80) : null,
      city: city ? String(city).slice(0, 80) : null,
      passwordHash,
      supabaseId,
      role: isAdminEmail ? "admin" : "user",
      status: "active",
      kycStatus: isAdminEmail ? "verified" : "pending",
      accountNumber,
      iban,
      swift,
      twoFactorEnabled: false,
    }).returning();

    // ALWAYS create a row in profiles table with: id, email, full_name, account_number (10-digit), balance ($0), created_at, role = user
    const [profile] = await db.insert(profiles).values({
      userId: user.id,
      supabaseId,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      balance: "0.00",
      accountNumber,
      country: user.country,
      city: user.city,
      role: isAdminEmail ? "admin" : "user",
      status: "active",
    }).onConflictDoUpdate({
      target: profiles.email,
      set: {
        userId: user.id,
        supabaseId,
        fullName: user.fullName,
        accountNumber,
        phone: user.phone,
        country: user.country,
        city: user.city,
        role: isAdminEmail ? "admin" : "user",
        status: "active",
        updatedAt: new Date(),
      },
    }).returning();

    // Initialize 4 wallets at $0.00
    await db.insert(wallets).values({ userId: user.id, currency: "USD", balance: "0" }).onConflictDoNothing();
    await db.insert(wallets).values({ userId: user.id, currency: "EUR", balance: "0" }).onConflictDoNothing();
    await db.insert(wallets).values({ userId: user.id, currency: "GBP", balance: "0" }).onConflictDoNothing();
    await db.insert(wallets).values({ userId: user.id, currency: "USDT", balance: "0" }).onConflictDoNothing();

    // Establish active session immediately
    const sessionToken = await createSession(user.id);

    return NextResponse.json({
      ok: true,
      message: "Account activated successfully",
      redirectUrl: "/dashboard",
      sessionToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: profile?.fullName || user.fullName,
        accountNumber: profile?.accountNumber || user.accountNumber,
        iban: user.iban,
        swift: user.swift,
        balance: "0.00",
        role: user.role,
        kycStatus: user.kycStatus,
        status: user.status,
        isAdmin: isAdmin(user),
      },
    }, { status: 201 });
  } catch (e: any) {
    console.error("Signup error:", e);
    return NextResponse.json({ ok: false, error: e?.message || "Sign up failed" }, { status: 500 });
  }
}
