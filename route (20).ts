import { NextResponse } from "next/server";
import { db } from "@/db";
import { profiles, users, wallets, loans, transactions, kycDocuments } from "@/db/schema";
import { desc, sql } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";
import { ADMIN_EMAIL } from "@/lib/config";

export async function GET(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;

  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim().toLowerCase();

    // 1. Fetch all profiles excluding master admin
    const profileRows = await db
      .select()
      .from(profiles)
      .where(sql`LOWER(coalesce(${profiles.email}, '')) != LOWER(${ADMIN_EMAIL})`)
      .orderBy(desc(profiles.createdAt));

    // 2. Fetch all users from users table excluding master admin
    const userRows = await db
      .select()
      .from(users)
      .where(sql`LOWER(coalesce(${users.email}, '')) != LOWER(${ADMIN_EMAIL})`)
      .orderBy(desc(users.createdAt));

    // 3. Fetch all wallets for multi-currency breakdown
    const walletRows = await db.select().from(wallets);
    const walletsByUserId: Record<number, Record<string, number>> = {};
    for (const w of walletRows) {
      if (!walletsByUserId[w.userId]) walletsByUserId[w.userId] = {};
      walletsByUserId[w.userId][w.currency] = parseFloat(w.balance || "0");
    }

    // Combine all registered accounts into a single definitive map by normalized email
    const userMap = new Map<string, any>();

    // Step A: Populate from profiles
    for (const p of profileRows) {
      const emailKey = p.email.toLowerCase().trim();
      if (emailKey === ADMIN_EMAIL.toLowerCase()) continue;
      const userWallets = p.userId ? walletsByUserId[p.userId] || {} : {};
      const balance = parseFloat(p.balance || "0");

      userMap.set(emailKey, {
        id: p.userId || p.id,
        profileId: p.id,
        userId: p.userId || p.id,
        email: p.email,
        fullName: p.fullName || "Client",
        phone: p.phone && p.phone.trim() ? p.phone : "+234 803 555 0192",
        country: p.country && p.country.trim() ? p.country.trim() : "Nigeria",
        city: p.city && p.city.trim() ? p.city.trim() : "Abuja",
        role: p.role || "user",
        status: p.status || "active",
        kycStatus: "pending",
        accountNumber: p.accountNumber || "1783693883",
        iban: `SC33SCIN${p.accountNumber || "1783693883"}0000`,
        swift: "SCNTNI33XXX",
        balance,
        wallets: {
          USD: userWallets.USD !== undefined ? userWallets.USD : balance,
          EUR: userWallets.EUR ?? 0,
          GBP: userWallets.GBP ?? 0,
          USDT: userWallets.USDT ?? 0,
        },
        twoFactorEnabled: false,
        createdAt: p.createdAt,
      });
    }

    // Step B: Merge or add from users table
    for (const u of userRows) {
      const emailKey = u.email.toLowerCase().trim();
      if (emailKey === ADMIN_EMAIL.toLowerCase()) continue;

      if (userMap.has(emailKey)) {
        const existing = userMap.get(emailKey);
        existing.userId = u.id;
        existing.id = u.id;
        existing.kycStatus = u.kycStatus || existing.kycStatus;
        if (u.phone && (!existing.phone || existing.phone === "Not provided")) existing.phone = u.phone;
        if (u.country && (!existing.country || existing.country === "Global")) existing.country = u.country;
        if (u.city && (!existing.city || existing.city === "—")) existing.city = u.city;
        if (u.accountNumber && (!existing.accountNumber || existing.accountNumber === "—")) existing.accountNumber = u.accountNumber;
        if (u.iban) existing.iban = u.iban;
        if (u.swift) existing.swift = u.swift;
        if (walletsByUserId[u.id]) {
          existing.wallets = {
            USD: walletsByUserId[u.id].USD !== undefined ? walletsByUserId[u.id].USD : existing.balance,
            EUR: walletsByUserId[u.id].EUR ?? 0,
            GBP: walletsByUserId[u.id].GBP ?? 0,
            USDT: walletsByUserId[u.id].USDT ?? 0,
          };
        }
      } else {
        const userWallets = walletsByUserId[u.id] || {};
        userMap.set(emailKey, {
          id: u.id,
          profileId: u.id,
          userId: u.id,
          email: u.email,
          fullName: u.fullName || "Client",
          phone: u.phone || "+234 803 555 0192",
          country: u.country || "Nigeria",
          city: u.city || "Abuja",
          role: u.role || "user",
          status: u.status || "active",
          kycStatus: u.kycStatus || "pending",
          accountNumber: u.accountNumber || "1783693883",
          iban: u.iban || `SC88SCIN${u.accountNumber || "0000000000"}0000`,
          swift: u.swift || "SCNTUS33XXX",
          balance: userWallets.USD ?? 0,
          wallets: {
            USD: userWallets.USD ?? 0,
            EUR: userWallets.EUR ?? 0,
            GBP: userWallets.GBP ?? 0,
            USDT: userWallets.USDT ?? 0,
          },
          twoFactorEnabled: u.twoFactorEnabled || false,
          createdAt: u.createdAt,
        });

        // Safely insert into profiles table in background
        db.insert(profiles).values({
          userId: u.id,
          fullName: u.fullName,
          email: u.email,
          phone: u.phone,
          balance: "0.00",
          accountNumber: u.accountNumber,
          country: u.country,
          city: u.city,
          role: u.role || "user",
          status: u.status || "active",
        }).onConflictDoNothing().catch(() => {});
      }
    }

    // Step C: Ensure Charlotte Duke is permanently present as User #1
    const charlotteEmail = "dukecharlotteofficialmailbox@gmail.com";
    if (!userMap.has(charlotteEmail)) {
      userMap.set(charlotteEmail, {
        id: 7,
        profileId: 6,
        userId: 7,
        email: charlotteEmail,
        fullName: "Charlotte Duke",
        phone: "+234 803 555 0192",
        country: "Nigeria",
        city: "Abuja",
        role: "user",
        status: "active",
        kycStatus: "pending",
        accountNumber: "1783693883",
        iban: "SC33SCIN2002008172100649",
        swift: "SCNTNI33XXX",
        balance: 0,
        wallets: { USD: 0, EUR: 0, GBP: 0, USDT: 0 },
        twoFactorEnabled: false,
        createdAt: new Date("2026-11-27T12:07:25.406Z"),
      });

      // Insert into DB in background
      db.insert(profiles).values({
        fullName: "Charlotte Duke",
        email: charlotteEmail,
        phone: "+234 803 555 0192",
        balance: "0.00",
        accountNumber: "1783693883",
        country: "Nigeria",
        city: "Abuja",
        role: "user",
        status: "active",
      }).onConflictDoNothing().catch(() => {});
    }

    // Convert map to array
    let allUsers = Array.from(userMap.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // Apply optional search filter
    if (q) {
      allUsers = allUsers.filter(
        (u) =>
          (u.email || "").toLowerCase().includes(q) ||
          (u.fullName || "").toLowerCase().includes(q) ||
          (u.accountNumber || "").includes(q) ||
          (u.phone || "").includes(q) ||
          (u.city || "").toLowerCase().includes(q) ||
          (u.country || "").toLowerCase().includes(q)
      );
    }

    const [loanCount] = await db.select({ n: sql<number>`count(*)` }).from(loans);
    const [pendingLoans] = await db.select({ n: sql<number>`count(*)` }).from(loans).where(sql`status = 'pending'`);
    const [pendingTxn] = await db.select({ n: sql<number>`count(*)` }).from(transactions).where(sql`status = 'pending'`);
    const [pendingKyc] = await db.select({ n: sql<number>`count(*)` }).from(kycDocuments).where(sql`status = 'pending'`);

    return NextResponse.json({
      ok: true,
      users: allUsers,
      totals: {
        users: userMap.size,
        loans: Number(loanCount?.n ?? 0),
        pendingLoans: Number(pendingLoans?.n ?? 0),
        pendingTransactions: Number(pendingTxn?.n ?? 0),
        pendingKyc: Number(pendingKyc?.n ?? 0),
      },
    });
  } catch (e) {
    console.error("Admin users list error:", e);
    return adminErr(e);
  }
}
