"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck, Lock, BadgeCheck, Copy, Check, Plus, Send, CreditCard, History, Bell,
  Upload, CheckCircle2, AlertCircle, ExternalLink, Wallet, Landmark, FileText, KeyRound,
  ArrowDownLeft, ArrowUpRight, Trash2, Snowflake, Play, ArrowRight, Sparkles, LogOut
} from "lucide-react";
import { Input, Textarea, Field, Select, Badge, NavyButton, GoldButton, Spinner, EmptyState, Toggle } from "@/components/ui";
import { fmtMoney, fmtDateTime, fmtNum, timeAgo } from "@/lib/utils";
import { ADMIN_EMAIL } from "@/lib/config";
import { supabase } from "@/lib/supabase";

type Wallet = { id: number; currency: string; balance: number };
type Txn = { id: number; type: string; title: string; description: string | null; amount: number; currency: string; status: string; counterparty: string | null; createdAt: string };
type CardInfo = { id: number; label: string; last4: string; brand: string; type: string; status: string; expiry: string };
type Loan = { id: number; type: string; amount: number; termMonths: number; status: string; interestRate: number; monthlyPayment: number; appliedAt: string };
type Saving = { id: number; type: string; name: string; currentAmount: number; targetAmount: number | null; rate: number; status: string; lastHarvestAt: string | null; monthlyAmount: number | null; termMonths: number | null };
type Position = { id: number; symbol: string; side: string; qty: number; entryPrice: number; price: number; pnl: number; margin: number; leverage: number };
type Notif = { id: number; title: string; message: string; type: string; read: boolean; createdAt: string };
type InvRow = { id: number; kind: string; asset: string; qty: number; avgPrice: number; currentPrice: number; value: number; pnl: number; listingId: number | null };

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "wallets", label: "Wallets" },
  { id: "cards", label: "Cards" },
  { id: "send", label: "Send Money" },
  { id: "receive", label: "Receive" },
  { id: "history", label: "History" },
  { id: "bills", label: "Bills" },
  { id: "invest", label: "Investments" },
  { id: "notifications", label: "Notifications" },
  { id: "kyc", label: "KYC" },
  { id: "security", label: "Security" },
];

const CUR_META: Record<string, { symbol: string; color: string }> = {
  USD: { symbol: "$", color: "#22c55e" },
  EUR: { symbol: "€", color: "#60a5fa" },
  GBP: { symbol: "£", color: "#e2c476" },
  USDT: { symbol: "₮", color: "#26a17b" },
};

export default function DashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [cachedUser, setCachedUser] = useState<any>(null);
  const [cards, setCards] = useState<CardInfo[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [kycDocs, setKycDocs] = useState<any[]>([]);
  const [kycStatus, setKycStatus] = useState("pending");
  const [twoFactor, setTwoFactor] = useState(false);
  const [twoFactorCodeDisplay, setTwoFactorCodeDisplay] = useState("");
  const [toast, setToast] = useState("");

  // send form
  const [send, setSend] = useState({ currency: "USD", amount: "", recipientAccountNumber: "", recipientEmail: "", message: "" });
  const [sendLoading, setSendLoading] = useState(false);
  const [sendErr, setSendErr] = useState("");

  // bill form
  const [bill, setBill] = useState({ biller: "", amount: "", currency: "USD", reference: "" });
  const [billLoading, setBillLoading] = useState(false);
  const [billErr, setBillErr] = useState("");

  // card form
  const [newCard, setNewCard] = useState({ label: "", brand: "visa" });
  const [cardLoading, setCardLoading] = useState(false);

  // kyc
  const [kycFile, setKycFile] = useState<File | null>(null);
  const [kycType, setKycType] = useState("identity");
  const [kycLoading, setKycLoading] = useState(false);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 3500); };

  // Read cached user on mount to immediately show name & avoid redirect bounce on refresh
  useEffect(() => {
    try {
      const raw = localStorage.getItem("sc_user");
      if (raw) {
        const parsed = JSON.parse(raw);
        setCachedUser(parsed);
      }
    } catch {}
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("sc_session_token") : null;
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
        headers["x-session-token"] = token;
      }

      const [d, c, b, k] = await Promise.all([
        fetch("/api/dashboard", { headers, credentials: "include" }).then((r) => r.json()),
        fetch("/api/cards", { headers, credentials: "include" }).then((r) => r.json()),
        fetch("/api/bills", { headers, credentials: "include" }).then((r) => r.json()),
        fetch("/api/kyc/upload", { headers, credentials: "include" }).then((r) => r.json()),
      ]);

      if (d?.ok) {
        setData(d);
        if (d.user) {
          localStorage.setItem("sc_user", JSON.stringify(d.user));
          setCachedUser(d.user);
        }
        setCards(c?.cards ?? []);
        setBills(b?.bills ?? []);
        setKycDocs(k?.documents ?? []);
        setKycStatus(d.user?.kycStatus || "pending");
        setTwoFactor(d.user?.twoFactorEnabled || false);
        setLoading(false);
        return;
      }

      // If cookie session was not returned, check Supabase session
      const { data: sbSession } = await supabase.auth.getSession();
      if (sbSession?.session?.access_token) {
        const retryHeaders = {
          "Authorization": `Bearer ${sbSession.session.access_token}`,
          "x-session-token": sbSession.session.access_token,
        };
        const retry = await fetch("/api/dashboard", { headers: retryHeaders, credentials: "include" }).then((r) => r.json());
        if (retry?.ok) {
          setData(retry);
          if (retry.user) {
            localStorage.setItem("sc_user", JSON.stringify(retry.user));
            setCachedUser(retry.user);
          }
          setCards(c?.cards ?? []);
          setBills(b?.bills ?? []);
          setKycDocs(k?.documents ?? []);
          setKycStatus(retry.user?.kycStatus || "pending");
          setTwoFactor(retry.user?.twoFactorEnabled || false);
          setLoading(false);
          return;
        }
      }

      // Check if we have localStorage user session to prevent false logout on refresh
      const localUser = localStorage.getItem("sc_user");
      if (!localUser && !token) {
        router.push("/login");
      }
    } catch {
      // Keep user on dashboard if cached
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Derived user and profile information
  const u = data?.user || cachedUser;
  const profile = data?.profile;
  const clientFullName = profile?.fullName || u?.fullName || "Valued Client";
  const clientAccountNumber = profile?.accountNumber || u?.accountNumber || "—";
  const profileBalance = data?.profileBalance !== undefined
    ? data.profileBalance
    : (profile?.balance !== undefined ? profile.balance : (u?.balance ? parseFloat(u.balance) : 0));

  const walletList: Wallet[] = data?.wallets || [
    { id: 1, currency: "USD", balance: profileBalance },
    { id: 2, currency: "EUR", balance: 0 },
    { id: 3, currency: "GBP", balance: 0 },
    { id: 4, currency: "USDT", balance: 0 },
  ];

  const copy = (v: string) => {
    navigator.clipboard.writeText(v).then(() => flash("Copied to clipboard!")).catch(() => flash("Copy not available"));
  };

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await supabase.auth.signOut();
    } catch {}
    localStorage.removeItem("sc_session_token");
    localStorage.removeItem("sc_user");
    router.push("/login");
  }

  // ---------- actions ----------
  async function doSend(e: React.FormEvent) {
    e.preventDefault();
    setSendErr("");
    setSendLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("sc_session_token") : null;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    try {
      const body = {
        currency: send.currency,
        amount: parseFloat(send.amount),
        recipientAccountNumber: send.recipientAccountNumber || undefined,
        recipientEmail: send.recipientEmail || undefined,
        message: send.message,
      };
      if (!body.recipientAccountNumber && !body.recipientEmail) {
        setSendErr("Enter recipient account number or email");
        setSendLoading(false);
        return;
      }
      const r = await fetch("/api/wallets/send", { method: "POST", headers, body: JSON.stringify(body) });
      const d = await r.json();
      if (!d?.ok) {
        setSendErr(d?.error || "Send failed");
        setSendLoading(false);
        return;
      }
      flash(d.message);
      setSend({ currency: send.currency, amount: "", recipientAccountNumber: "", recipientEmail: "", message: "" });
      loadAll();
    } catch {
      setSendErr("Network error");
    }
    setSendLoading(false);
  }

  async function doBill(e: React.FormEvent) {
    e.preventDefault();
    setBillErr("");
    setBillLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("sc_session_token") : null;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    try {
      const r = await fetch("/api/bills", { method: "POST", headers, body: JSON.stringify(bill) });
      const d = await r.json();
      if (!d?.ok) {
        setBillErr(d?.error || "Payment failed");
        setBillLoading(false);
        return;
      }
      flash(d.message);
      setBill({ biller: "", amount: "", currency: bill.currency, reference: "" });
      loadAll();
    } catch {
      setBillErr("Network error");
    }
    setBillLoading(false);
  }

  async function issueCard(e: React.FormEvent) {
    e.preventDefault();
    setCardLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("sc_session_token") : null;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    try {
      const r = await fetch("/api/cards", { method: "POST", headers, body: JSON.stringify(newCard) });
      const d = await r.json();
      if (!d?.ok) {
        flash(d?.error || "Could not issue card");
        setCardLoading(false);
        return;
      }
      flash(`Virtual ${d.card.brand} card issued — •••• ${d.card.last4}`);
      setNewCard({ label: "", brand: "visa" });
      loadAll();
    } catch {
      flash("Network error");
    }
    setCardLoading(false);
  }

  async function cardAction(id: number, action: string) {
    const token = typeof window !== "undefined" ? localStorage.getItem("sc_session_token") : null;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    try {
      const r = await fetch(`/api/cards/${id}`, { method: "POST", headers, body: JSON.stringify({ action }) });
      const d = await r.json();
      if (d?.ok) {
        flash(action === "delete" ? "Card removed" : action === "freeze" ? "Card frozen" : "Card activated");
        loadAll();
      }
    } catch {}
  }

  async function uploadKyc() {
    if (!kycFile) {
      flash("Select a document first");
      return;
    }
    setKycLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("sc_session_token") : null;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    try {
      const form = new FormData();
      form.append("file", kycFile);
      form.append("docType", kycType);
      const r = await fetch("/api/kyc/upload", { method: "POST", headers, body: form });
      const d = await r.json();
      if (d?.ok) {
        flash("Document uploaded — pending compliance review");
        setKycFile(null);
        loadAll();
      } else flash(d?.error || "Upload failed");
    } catch {
      flash("Network error");
    }
    setKycLoading(false);
  }

  const pendingCount = (data?.transactions ?? []).filter((t: Txn) => t.status === "pending").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Toast alert */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-gold-500/50 bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-200 shadow-2xl">
          {toast}
        </div>
      )}

      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[0.66rem] font-bold uppercase tracking-[0.28em] text-gold-400">
            International Account
          </span>
          {/* Welcome heading: Displays full name from profiles table, never "Welcome, Client" */}
          <h1 className="font-display mt-1 text-3xl font-bold text-cream-50 sm:text-4xl">
            Welcome, {clientFullName}
          </h1>
          <p className="mt-1 text-xs text-navy-200">
            {u?.email} · Multi-Currency Banking · Since 2001
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {kycStatus === "verified" ? (
            <span className="badge badge-green"><BadgeCheck size={13} /> KYC Verified</span>
          ) : (
            <span className="badge badge-gold"><AlertCircle size={13} /> KYC In Review</span>
          )}
          <span className="badge badge-navy"><ShieldCheck size={13} /> 256-Bit SSL Protected</span>
          <button
            onClick={handleLogout}
            className="ghost-btn !py-1.5 !px-3 !text-xs text-navy-200 hover:text-red-400 flex items-center gap-1"
          >
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 overflow-x-auto border-b border-navy-700/60">
        <div className="flex gap-1 whitespace-nowrap pb-px">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`border-b-2 px-3.5 py-2.5 text-[0.72rem] font-bold uppercase tracking-wider transition-colors ${
                tab === t.id
                  ? "border-gold-500 text-gold-300"
                  : "border-transparent text-navy-200 hover:text-cream-100"
              }`}
            >
              {t.label}
              {t.id === "notifications" && (data?.unreadCount ?? 0) > 0 && (
                <span className="ml-1.5 rounded-full bg-gold-500 px-1.5 text-[0.6rem] font-bold text-navy-950">
                  {data.unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ============ OVERVIEW ============ */}
      {tab === "overview" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Balance Card: Displays real balance from profiles table ($0.00 for new user) */}
            <div className="navy-card p-6 border-l-4 border-l-gold-500">
              <span className="text-[0.66rem] font-bold uppercase tracking-[0.28em] text-navy-200">
                Total Available Balance
              </span>
              <p className="font-display mt-2 text-4xl font-bold text-cream-50 sm:text-5xl">
                ${fmtNum(profileBalance, 2)}
              </p>
              <p className="mt-1 text-xs text-navy-200">
                Real-time capital balance across all wallets and vault holdings
              </p>

              {/* Wallets Grid */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {walletList.map((w) => {
                  const meta = CUR_META[w.currency] ?? { symbol: "$", color: "#e2c476" };
                  const isUsd = w.currency === "USD";
                  const displayBal = isUsd ? profileBalance : w.balance;

                  return (
                    <div key={w.currency} className="flex items-center justify-between rounded-xl border border-navy-700/60 bg-navy-800/40 p-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="grid h-10 w-10 place-items-center rounded-full text-lg font-bold"
                          style={{ background: `${meta.color}1f`, color: meta.color }}
                        >
                          {meta.symbol}
                        </span>
                        <div>
                          <p className="text-[0.66rem] font-bold uppercase tracking-wider text-navy-200">
                            {w.currency} Wallet
                          </p>
                          <p className="font-display text-lg font-bold text-cream-50">
                            {w.currency === "USD" ? "$" : w.currency === "EUR" ? "€" : w.currency === "GBP" ? "£" : "₮"}
                            {fmtNum(displayBal, 2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Real Account Number from profiles table */}
              <div className="mt-6 grid gap-3 sm:grid-cols-3 border-t border-navy-700/60 pt-5">
                <div className="rounded-xl border border-navy-700/60 bg-navy-800/40 p-4">
                  <span className="text-[0.64rem] font-bold uppercase tracking-wider text-navy-200">
                    Account Number
                  </span>
                  <p className="mt-1.5 flex items-center justify-between gap-2 font-mono text-sm font-bold text-gold-300">
                    {clientAccountNumber}
                    <button onClick={() => copy(clientAccountNumber)} className="text-navy-300 hover:text-gold-300" title="Copy">
                      <Copy size={13} />
                    </button>
                  </p>
                </div>

                <div className="rounded-xl border border-navy-700/60 bg-navy-800/40 p-4">
                  <span className="text-[0.64rem] font-bold uppercase tracking-wider text-navy-200">
                    IBAN Identifier
                  </span>
                  <p className="mt-1.5 flex items-center justify-between gap-2 font-mono text-xs font-bold text-cream-100">
                    {u?.iban || "SC12SCIN0000000000"}
                    <button onClick={() => copy(u?.iban || "")} className="text-navy-300 hover:text-gold-300" title="Copy">
                      <Copy size={13} />
                    </button>
                  </p>
                </div>

                <div className="rounded-xl border border-navy-700/60 bg-navy-800/40 p-4">
                  <span className="text-[0.64rem] font-bold uppercase tracking-wider text-navy-200">
                    SWIFT / BIC
                  </span>
                  <p className="mt-1.5 flex items-center justify-between gap-2 font-mono text-sm font-bold text-cream-100">
                    {u?.swift || "SCNTUS33XXX"}
                    <button onClick={() => copy(u?.swift || "")} className="text-navy-300 hover:text-gold-300" title="Copy">
                      <Copy size={13} />
                    </button>
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <GoldButton onClick={() => setTab("send")}>
                  <Send size={15} /> Send Money Internationally
                </GoldButton>
                <NavyButton onClick={() => setTab("receive")}>
                  <ArrowDownLeft size={15} /> Receive Details
                </NavyButton>
                <NavyButton onClick={() => setTab("cards")}>
                  <CreditCard size={15} /> Virtual Cards
                </NavyButton>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="navy-card p-6">
              <div className="flex items-center justify-between border-b border-navy-700/60 pb-3">
                <h3 className="font-display text-lg font-bold text-cream-50">Recent Transactions</h3>
                <button onClick={() => setTab("history")} className="text-xs font-semibold text-gold-400 hover:text-gold-300">
                  View full history →
                </button>
              </div>
              <div className="mt-4 space-y-2.5">
                {(data?.transactions ?? []).length === 0 ? (
                  <p className="py-8 text-center text-xs text-navy-300">
                    No transactions yet. Every deposit, loan, or investment will appear here.
                  </p>
                ) : (
                  (data.transactions as Txn[]).slice(0, 5).map((t) => (
                    <div key={t.id} className="flex items-center justify-between rounded-xl border border-navy-700/50 bg-navy-900/50 px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-cream-100">{t.title}</p>
                        <p className="text-[0.68rem] text-navy-300">
                          {timeAgo(t.createdAt)} · {t.description || t.type}
                        </p>
                      </div>
                      <p className={`font-mono text-sm font-bold ${t.amount >= 0 ? "text-green-400" : "text-cream-100"}`}>
                        {t.amount >= 0 ? "+" : ""}${fmtNum(Math.abs(t.amount), 2)} {t.currency}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column Shortcuts */}
          <div className="space-y-6">
            <div className="navy-card p-5">
              <h3 className="font-display text-lg font-bold text-cream-50">Investments &amp; Vault</h3>
              <p className="mt-1 text-xs text-navy-200">Precious metals, real estate, stocks &amp; crypto.</p>
              <p className="font-display mt-3 text-2xl font-bold text-gold-300">
                ${fmtNum(data?.investmentValueUsd ?? 0, 2)}
              </p>
              <div className="mt-4 flex gap-2">
                <GoldButton className="!py-2 !px-4 !text-xs flex-1" onClick={() => router.push("/invest")}>
                  Invest Now
                </GoldButton>
                <NavyButton className="!py-2 !px-4 !text-xs flex-1" onClick={() => router.push("/trading")}>
                  Live Trading
                </NavyButton>
              </div>
            </div>

            <div className="navy-card p-5">
              <h3 className="font-display text-lg font-bold text-cream-50">Loans &amp; Lending</h3>
              <p className="mt-1 text-xs text-navy-200">Borrow with no hidden fees and instant calculator.</p>
              <GoldButton className="mt-4 w-full !py-2.5 !text-xs" onClick={() => router.push("/loans")}>
                Loan Calculator &amp; Application
              </GoldButton>
            </div>

            <div className="navy-card p-5">
              <h3 className="font-display text-lg font-bold text-cream-50">High-Yield Savings</h3>
              <p className="mt-1 text-xs text-navy-200">Earn up to 5.10% APR with daily compounding.</p>
              <GoldButton className="mt-4 w-full !py-2.5 !text-xs" onClick={() => router.push("/savings")}>
                Open Savings Goal
              </GoldButton>
            </div>
          </div>
        </div>
      )}

      {/* ============ WALLETS ============ */}
      {tab === "wallets" && (
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {walletList.map((w) => {
            const meta = CUR_META[w.currency] ?? { symbol: "$", color: "#e2c476" };
            const isUsd = w.currency === "USD";
            const displayBal = isUsd ? profileBalance : w.balance;

            return (
              <div key={w.currency} className="navy-card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="grid h-12 w-12 place-items-center rounded-2xl text-xl font-bold"
                      style={{ background: `${meta.color}1f`, color: meta.color }}
                    >
                      {meta.symbol}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-cream-50">{w.currency} Wallet</h3>
                      <p className="text-xs text-navy-300">Multi-Currency Bank Reserve</p>
                    </div>
                  </div>
                  <Badge tone="green"><ShieldCheck size={11} /> Secured</Badge>
                </div>

                <p className="font-display mt-5 text-4xl font-bold text-cream-50">
                  {meta.symbol}{fmtNum(displayBal, 2)}
                </p>

                <div className="mt-5 flex gap-2 border-t border-navy-700/60 pt-4">
                  <GoldButton
                    className="!py-2 !px-4 !text-xs"
                    onClick={() => {
                      setSend((s) => ({ ...s, currency: w.currency }));
                      setTab("send");
                    }}
                  >
                    Send Funds
                  </GoldButton>
                  <NavyButton className="!py-2 !px-4 !text-xs" onClick={() => setTab("receive")}>
                    Receive Info
                  </NavyButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ============ CARDS ============ */}
      {tab === "cards" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {cards.length === 0 ? (
              <EmptyState
                icon={<CreditCard size={44} />}
                title="No virtual cards issued yet"
                desc="Create an instant virtual debit card for secure international payments."
              />
            ) : (
              cards.map((c) => (
                <div key={c.id} className="rounded-3xl border border-gold-500/30 bg-gradient-to-br from-navy-800 to-navy-950 p-6 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-widest text-gold-400">{c.brand}</span>
                    <Badge tone={c.status === "active" ? "green" : "red"}>{c.status}</Badge>
                  </div>
                  <p className="font-mono mt-6 text-2xl font-bold tracking-widest text-cream-50">
                    •••• •••• •••• {c.last4}
                  </p>
                  <div className="mt-4 flex justify-between text-xs text-navy-200">
                    <span>{c.label}</span>
                    <span>Expires {c.expiry}</span>
                  </div>
                  <div className="mt-5 flex gap-2 border-t border-navy-700/60 pt-3">
                    <NavyButton
                      className="!py-1 !px-3 !text-xs"
                      onClick={() => cardAction(c.id, c.status === "active" ? "freeze" : "unfreeze")}
                    >
                      {c.status === "active" ? <><Snowflake size={12} /> Freeze</> : <><Play size={12} /> Activate</>}
                    </NavyButton>
                    <button
                      onClick={() => cardAction(c.id, "delete")}
                      className="ghost-btn !py-1 !px-3 !text-xs text-red-400"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="navy-card p-6 h-fit">
            <h3 className="font-display text-lg font-bold text-cream-50">Issue New Virtual Card</h3>
            <form onSubmit={issueCard} className="mt-4 space-y-3">
              <Field label="Card Label">
                <Input
                  value={newCard.label}
                  onChange={(e) => setNewCard({ ...newCard, label: e.target.value })}
                  placeholder="e.g. Travel Card"
                  required
                />
              </Field>
              <Field label="Card Network">
                <Select
                  value={newCard.brand}
                  onChange={(e) => setNewCard({ ...newCard, brand: e.target.value })}
                >
                  <option value="visa">Visa Debit</option>
                  <option value="mastercard">Mastercard</option>
                </Select>
              </Field>
              <GoldButton type="submit" disabled={cardLoading} className="w-full !py-2.5 !text-xs">
                {cardLoading ? <Spinner size={14} /> : <><Plus size={14} /> Issue Virtual Card</>}
              </GoldButton>
            </form>
          </div>
        </div>
      )}

      {/* ============ SEND ============ */}
      {tab === "send" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form onSubmit={doSend} className="navy-card p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-cream-50">Send Money Internationally</h3>
            <Badge tone="green"><ShieldCheck size={11} /> PCI-DSS Compliant · No Hidden Fees</Badge>

            <Field label="Currency">
              <Select value={send.currency} onChange={(e) => setSend({ ...send, currency: e.target.value })}>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="USDT">USDT (₮)</option>
              </Select>
            </Field>

            <Field label="Amount to Send">
              <Input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={send.amount}
                onChange={(e) => setSend({ ...send, amount: e.target.value })}
                required
              />
            </Field>

            <Field label="Recipient 10-Digit Account Number">
              <Input
                placeholder="e.g. 2440337011"
                value={send.recipientAccountNumber}
                onChange={(e) => setSend({ ...send, recipientAccountNumber: e.target.value })}
              />
            </Field>

            <Field label="Or Recipient Email">
              <Input
                type="email"
                placeholder="e.g. client@example.com"
                value={send.recipientEmail}
                onChange={(e) => setSend({ ...send, recipientEmail: e.target.value })}
              />
            </Field>

            <Field label="Transfer Note / Memo">
              <Input
                placeholder="What is this transfer for?"
                value={send.message}
                onChange={(e) => setSend({ ...send, message: e.target.value })}
                maxLength={100}
              />
            </Field>

            {sendErr && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                {sendErr}
              </div>
            )}

            <GoldButton type="submit" disabled={sendLoading} className="w-full !py-3">
              {sendLoading ? <Spinner size={16} /> : <><Send size={15} /> Execute Transfer</>}
            </GoldButton>
          </form>

          <div className="navy-card p-6">
            <h3 className="font-display text-xl font-bold text-cream-50">International Wire Guarantee</h3>
            <p className="mt-2 text-xs leading-relaxed text-navy-100">
              Transactions within Secure Capitals International settle instantly. Cross-border transfers to SWIFT partner networks are cleared with end-to-end encryption.
            </p>
            <div className="mt-6 rounded-2xl border border-gold-500/30 bg-gold-500/[0.08] p-5 space-y-2 text-xs">
              <p className="font-bold text-gold-300">Your Current Available Balance:</p>
              <p className="font-display text-2xl font-bold text-cream-50">${fmtNum(profileBalance, 2)} USD</p>
            </div>
          </div>
        </div>
      )}

      {/* ============ RECEIVE ============ */}
      {tab === "receive" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="navy-card p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-cream-50">Receive Funds</h3>
            <p className="text-xs text-navy-200">Share these international banking credentials to receive wires globally.</p>

            <div className="space-y-3">
              <div className="rounded-xl border border-navy-700/60 bg-navy-800/40 p-3.5">
                <span className="text-[0.64rem] font-bold uppercase tracking-wider text-navy-300">Beneficiary Name</span>
                <p className="mt-1 font-bold text-cream-50">{clientFullName}</p>
              </div>

              <div className="rounded-xl border border-navy-700/60 bg-navy-800/40 p-3.5">
                <span className="text-[0.64rem] font-bold uppercase tracking-wider text-navy-300">10-Digit Account Number</span>
                <p className="mt-1 flex items-center justify-between font-mono text-sm font-bold text-gold-300">
                  {clientAccountNumber}
                  <button onClick={() => copy(clientAccountNumber)} className="text-navy-300 hover:text-gold-300">
                    <Copy size={13} />
                  </button>
                </p>
              </div>

              <div className="rounded-xl border border-navy-700/60 bg-navy-800/40 p-3.5">
                <span className="text-[0.64rem] font-bold uppercase tracking-wider text-navy-300">IBAN</span>
                <p className="mt-1 flex items-center justify-between font-mono text-xs font-bold text-cream-100">
                  {u?.iban || "SC12SCIN0000000000"}
                  <button onClick={() => copy(u?.iban || "")} className="text-navy-300 hover:text-gold-300">
                    <Copy size={13} />
                  </button>
                </p>
              </div>

              <div className="rounded-xl border border-navy-700/60 bg-navy-800/40 p-3.5">
                <span className="text-[0.64rem] font-bold uppercase tracking-wider text-navy-300">SWIFT / BIC Code</span>
                <p className="mt-1 flex items-center justify-between font-mono text-sm font-bold text-cream-100">
                  {u?.swift || "SCNTUS33XXX"}
                  <button onClick={() => copy(u?.swift || "")} className="text-navy-300 hover:text-gold-300">
                    <Copy size={13} />
                  </button>
                </p>
              </div>
            </div>
          </div>

          <div className="navy-card p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-cream-50">Wire Transfer Desk</h3>
            <p className="text-xs leading-relaxed text-navy-200">
              For large institutional deposits, corporate escrows, or manual wire verification, contact our central compliance desk:
            </p>
            <div className="rounded-2xl border border-gold-500/30 bg-gold-500/[0.08] p-5">
              <span className="text-xs font-bold text-gold-400">Sole Support Contact:</span>
              <a
                href={`mailto:${ADMIN_EMAIL}`}
                className="mt-2 block font-display text-lg font-bold text-cream-50 hover:text-gold-300"
              >
                {ADMIN_EMAIL}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ============ HISTORY ============ */}
      {tab === "history" && (
        <div className="mt-6 space-y-4">
          <h3 className="font-display text-xl font-bold text-cream-50">Transaction History</h3>
          <div className="overflow-x-auto rounded-2xl border border-navy-600/60">
            <table className="data-table w-full">
              <thead className="bg-navy-900/80">
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="bg-navy-900/30">
                {(data?.transactions ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-navy-300">
                      No transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  (data.transactions as Txn[]).map((t) => (
                    <tr key={t.id}>
                      <td className="text-xs text-navy-200">{fmtDateTime(t.createdAt)}</td>
                      <td>
                        <Badge tone="navy">{t.type}</Badge>
                      </td>
                      <td className="text-xs text-cream-100">{t.title}</td>
                      <td>
                        <Badge tone={t.status === "completed" ? "green" : t.status === "pending" ? "gold" : "red"}>
                          {t.status}
                        </Badge>
                      </td>
                      <td className={`text-right font-mono font-bold ${t.amount >= 0 ? "text-green-400" : "text-cream-100"}`}>
                        {t.amount >= 0 ? "+" : ""}${fmtNum(Math.abs(t.amount), 2)} {t.currency}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============ BILLS ============ */}
      {tab === "bills" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form onSubmit={doBill} className="navy-card p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-cream-50">Pay Utilities &amp; Invoices</h3>
            <Field label="Biller Name">
              <Input
                placeholder="e.g. City Electricity / Global Telecom"
                value={bill.biller}
                onChange={(e) => setBill({ ...bill, biller: e.target.value })}
                required
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Amount ($ USD)">
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={bill.amount}
                  onChange={(e) => setBill({ ...bill, amount: e.target.value })}
                  required
                />
              </Field>
              <Field label="Invoice Reference">
                <Input
                  placeholder="e.g. INV-88319"
                  value={bill.reference}
                  onChange={(e) => setBill({ ...bill, reference: e.target.value })}
                />
              </Field>
            </div>
            {billErr && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                {billErr}
              </div>
            )}
            <GoldButton type="submit" disabled={billLoading} className="w-full !py-3">
              {billLoading ? <Spinner size={16} /> : "Submit Bill Payment"}
            </GoldButton>
          </form>

          <div className="navy-card p-6">
            <h3 className="font-display text-xl font-bold text-cream-50">Recent Bill Payments</h3>
            <div className="mt-4 space-y-2">
              {bills.length === 0 ? (
                <p className="py-8 text-center text-xs text-navy-300">No bills paid yet.</p>
              ) : (
                bills.map((b) => (
                  <div key={b.id} className="flex justify-between items-center rounded-xl border border-navy-700/60 bg-navy-800/40 p-3 text-xs">
                    <div>
                      <p className="font-bold text-cream-50">{b.title}</p>
                      <p className="text-navy-300">{timeAgo(b.createdAt)}</p>
                    </div>
                    <p className="font-mono font-bold text-red-400">-${fmtNum(b.amount, 2)}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============ INVESTMENTS ============ */}
      {tab === "invest" && (
        <div className="mt-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-xl font-bold text-cream-50">Your Investment Holdings</h3>
            <GoldButton onClick={() => router.push("/invest")} className="!py-2 !px-4 !text-xs">
              Open Investment Hub →
            </GoldButton>
          </div>
          <div className="navy-card p-6 text-center">
            <p className="text-xs text-navy-200">Total Portfolio Value:</p>
            <p className="font-display mt-2 text-4xl font-bold text-gold-300">
              ${fmtNum(data?.investmentValueUsd ?? 0, 2)}
            </p>
          </div>
        </div>
      )}

      {/* ============ NOTIFICATIONS ============ */}
      {tab === "notifications" && (
        <div className="mt-6 space-y-4">
          <h3 className="font-display text-xl font-bold text-cream-50">Account Notifications</h3>
          <div className="space-y-2">
            {(data?.notifications ?? []).length === 0 ? (
              <p className="navy-card p-8 text-center text-xs text-navy-300">No notifications.</p>
            ) : (
              (data.notifications as Notif[]).map((n) => (
                <div key={n.id} className="navy-card p-4 text-xs flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-green-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-cream-50">{n.title}</p>
                    <p className="text-navy-200 mt-0.5">{n.message}</p>
                    <p className="text-navy-400 text-[0.68rem] mt-1">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ============ KYC ============ */}
      {tab === "kyc" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="navy-card p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-cream-50">Identity &amp; Compliance (KYC)</h3>
            <Badge tone={kycStatus === "verified" ? "green" : "gold"}>
              {kycStatus === "verified" ? "Identity Verified" : "Review In Progress"}
            </Badge>

            <Field label="Document Classification">
              <Select value={kycType} onChange={(e) => setKycType(e.target.value)}>
                <option value="identity">Passport / Government National ID</option>
                <option value="proof_of_address">Proof of Address (Utility / Bank Statement)</option>
                <option value="selfie">Liveness Selfie</option>
              </Select>
            </Field>

            <Field label="Upload File (PDF, PNG, JPG)">
              <Input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => setKycFile(e.target.files?.[0] ?? null)}
              />
            </Field>

            <GoldButton onClick={uploadKyc} disabled={kycLoading} className="w-full !py-3">
              {kycLoading ? <Spinner size={16} /> : "Upload for Verification"}
            </GoldButton>
          </div>

          <div className="navy-card p-6 space-y-3">
            <h3 className="font-display text-xl font-bold text-cream-50">Attached Verification Files</h3>
            {kycDocs.length === 0 ? (
              <p className="py-8 text-center text-xs text-navy-300">No verification files uploaded yet.</p>
            ) : (
              kycDocs.map((d) => (
                <div key={d.id} className="flex justify-between items-center rounded-xl border border-navy-700/60 bg-navy-800/40 p-3 text-xs">
                  <div>
                    <p className="font-bold text-cream-50">{d.fileName}</p>
                    <p className="text-navy-300">{fmtDateTime(d.createdAt)}</p>
                  </div>
                  <Badge tone={d.status === "approved" ? "green" : "gold"}>{d.status}</Badge>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ============ SECURITY ============ */}
      {tab === "security" && (
        <div className="mt-6 navy-card p-6 max-w-2xl space-y-5">
          <h3 className="font-display text-xl font-bold text-cream-50">Security &amp; 2FA Protection</h3>
          <p className="text-xs text-navy-200">
            Your account is guarded by 256-bit SSL encryption, Supabase Auth persistence, and segregated wallet vaults.
          </p>

          <div className="rounded-xl border border-navy-700/60 bg-navy-800/40 p-4 space-y-2 text-xs">
            <p><strong>Primary Email:</strong> {u?.email}</p>
            <p><strong>Account Number:</strong> {clientAccountNumber}</p>
            <p><strong>Support Email:</strong> {ADMIN_EMAIL}</p>
          </div>
        </div>
      )}
    </div>
  );
}
