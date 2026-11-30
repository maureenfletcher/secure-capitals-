"use client";

import { useEffect, useState, useMemo } from "react";
import {
  TrendingUp, ShieldCheck, CheckCircle2, AlertCircle, FileText, Upload,
  DollarSign, Clock, ArrowRight, Check, Landmark, Calculator
} from "lucide-react";
import { Input, Select, Textarea, Field, GoldButton, NavyButton, Badge, Spinner, EmptyState } from "@/components/ui";
import { fmtMoney, fmtNum, fmtDateTime } from "@/lib/utils";
import { ADMIN_EMAIL } from "@/lib/config";

const LOAN_TYPES = [
  { id: "personal", name: "Personal Loan", min: 500, max: 50000, maxMonths: 60, rate: 11.9, desc: "For debt consolidation, emergency expenses, or life milestones." },
  { id: "business", name: "Business Loan", min: 1000, max: 250000, maxMonths: 72, rate: 8.5, desc: "Working capital, inventory, expansion and equipment financing." },
  { id: "mortgage", name: "Mortgage Loan", min: 50000, max: 2000000, maxMonths: 360, rate: 6.5, desc: "Residential and commercial real estate acquisition." },
  { id: "student", name: "Student Loan", min: 1000, max: 50000, maxMonths: 84, rate: 4.9, desc: "Low-interest tuition, books and educational living costs." },
  { id: "payday", name: "Payday Bridge", min: 250, max: 5000, maxMonths: 6, rate: 14.0, desc: "Short-term fast liquidity with transparent fixed terms." },
];

export default function LoansPage() {
  const [selectedType, setSelectedType] = useState("personal");
  const [amount, setAmount] = useState("5000");
  const [months, setMonths] = useState("24");
  const [notes, setNotes] = useState("");
  const [userLoans, setUserLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [uploadLoanId, setUploadLoanId] = useState<number | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  const typeConfig = LOAN_TYPES.find((t) => t.id === selectedType) ?? LOAN_TYPES[0];

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 3500);
  };

  const loadLoans = async () => {
    try {
      const r = await fetch("/api/loans");
      const d = await r.json();
      if (d?.ok) setUserLoans(d.loans ?? []);
    } catch {}
  };

  useEffect(() => {
    loadLoans();
  }, []);

  // Loan calculator calculation
  const calc = useMemo(() => {
    const p = parseFloat(amount) || 0;
    const m = parseInt(months, 10) || 1;
    const r = (typeConfig.rate / 100) / 12;
    if (p <= 0 || m <= 0) return { monthly: 0, total: 0, interest: 0 };
    const monthly = r <= 0 ? p / m : p * (r / (1 - Math.pow(1 + r, -m)));
    const total = monthly * m;
    const interest = total - p;
    return { monthly, total, interest };
  }, [amount, months, typeConfig.rate]);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/loans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: selectedType,
          amount: parseFloat(amount),
          termMonths: parseInt(months, 10),
          notes,
        }),
      });
      const d = await r.json();
      if (d?.ok) {
        flash("Loan application submitted for review!");
        setNotes("");
        loadLoans();
      } else {
        flash(d?.error || "Application failed. Please log in first.");
      }
    } catch {
      flash("Please log in to apply for a loan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDisburse(loanId: number) {
    try {
      const r = await fetch(`/api/loans/${loanId}/disburse`, { method: "POST" });
      const d = await r.json();
      if (d?.ok) {
        flash("Loan funds disbursed to your USD wallet!");
        loadLoans();
      } else {
        flash(d?.error || "Disbursement failed");
      }
    } catch {
      flash("Error processing disbursement");
    }
  }

  async function handleUploadDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadLoanId || !uploadFile) {
      flash("Please choose a file");
      return;
    }
    setUploadLoading(true);
    try {
      const form = new FormData();
      form.append("file", uploadFile);
      const r = await fetch(`/api/loans/${uploadLoanId}/documents`, {
        method: "POST",
        body: form,
      });
      const d = await r.json();
      if (d?.ok) {
        flash("Document attached to loan application!");
        setUploadLoanId(null);
        setUploadFile(null);
        loadLoans();
      } else {
        flash(d?.error || "Upload failed");
      }
    } catch {
      flash("Upload failed");
    } finally {
      setUploadLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-gold-500/50 bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-200 shadow-2xl">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="text-center">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          International Lending
        </span>
        <h1 className="font-display mt-3 text-4xl font-bold text-cream-50 lg:text-5xl">
          Global Loans. <span className="text-gold-gradient">No Hidden Fees.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-navy-100">
          Borrow from $250 up to $2,000,000 across 40+ countries. Fast decisions, flexible terms, and transparent fixed interest rates backed by Secure Capitals International since 2001.
        </p>

        {/* Trust Badges Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[0.74rem] font-semibold text-navy-200">
          <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-gold-400" /> No Hidden Fees</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-gold-400" /> Secured Transaction - PCI-DSS</span>
          <span className="flex items-center gap-1.5"><Landmark size={14} className="text-gold-400" /> Since 2001 - 24+ Years Trusted</span>
          <span className="flex items-center gap-1.5"><Clock size={14} className="text-gold-400" /> 24-48h Fast Review</span>
        </div>
      </div>

      {/* Loan Types Grid */}
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {LOAN_TYPES.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setSelectedType(t.id);
              setAmount(String(Math.min(t.max, Math.max(t.min, parseInt(amount, 10) || 5000))));
              setMonths(String(Math.min(t.maxMonths, 24)));
            }}
            className={`rounded-2xl border p-5 text-left transition-all ${
              selectedType === t.id
                ? "border-gold-500 bg-gold-500/[0.08] shadow-[0_10px_30px_-10px_rgba(201,162,39,0.3)]"
                : "border-navy-600/60 bg-navy-900/60 hover:border-gold-500/40"
            }`}
          >
            <p className="font-display text-base font-bold text-cream-50">{t.name}</p>
            <p className="font-mono mt-2 text-xl font-bold text-gold-400">{t.rate}% APR</p>
            <p className="mt-1 text-[0.7rem] text-navy-200">
              Up to ${t.max.toLocaleString()} · {t.maxMonths} mos
            </p>
            <p className="mt-2 text-[0.74rem] text-navy-100 line-clamp-2">{t.desc}</p>
          </button>
        ))}
      </div>

      {/* Calculator & Application Form */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Calculator Left */}
        <div className="navy-card p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-cream-50">Loan Calculator</h3>
            <span className="badge badge-gold"><Calculator size={12} /> Live Preview</span>
          </div>
          <p className="mt-1 text-[0.78rem] text-navy-200">
            Selected: <span className="font-semibold text-gold-300">{typeConfig.name}</span> ({typeConfig.rate}% fixed APR)
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <div className="flex justify-between text-xs font-semibold text-navy-200">
                <span>Borrowing Amount</span>
                <span className="font-mono text-gold-300">${fmtNum(amount, 0)}</span>
              </div>
              <input
                type="range"
                min={typeConfig.min}
                max={typeConfig.max}
                step={typeConfig.min > 1000 ? 500 : 100}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-2 w-full accent-gold-500"
              />
              <div className="mt-1 flex justify-between text-[0.68rem] text-navy-300">
                <span>${typeConfig.min.toLocaleString()}</span>
                <span>${typeConfig.max.toLocaleString()}</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-navy-200">
                <span>Repayment Term</span>
                <span className="font-mono text-gold-300">{months} Months</span>
              </div>
              <input
                type="range"
                min={1}
                max={typeConfig.maxMonths}
                step={1}
                value={months}
                onChange={(e) => setMonths(e.target.value)}
                className="mt-2 w-full accent-gold-500"
              />
              <div className="mt-1 flex justify-between text-[0.68rem] text-navy-300">
                <span>1 month</span>
                <span>{typeConfig.maxMonths} months</span>
              </div>
            </div>

            {/* Calculations breakdown */}
            <div className="rounded-2xl border border-gold-500/25 bg-navy-950/70 p-5 space-y-3">
              <div className="flex items-baseline justify-between border-b border-navy-700/60 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-navy-200">Monthly Payment</span>
                <span className="font-display text-2xl font-bold text-gold-300">
                  ${fmtNum(calc.monthly, 2)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-navy-200">
                <span>Total Principal</span>
                <span className="font-mono text-cream-100">${fmtNum(amount, 2)}</span>
              </div>
              <div className="flex justify-between text-xs text-navy-200">
                <span>Estimated Interest</span>
                <span className="font-mono text-cream-100">${fmtNum(calc.interest, 2)}</span>
              </div>
              <div className="flex justify-between text-xs text-navy-200">
                <span>Total Repayment</span>
                <span className="font-mono font-bold text-gold-400">${fmtNum(calc.total, 2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Application Form Right */}
        <div className="navy-card p-6 lg:col-span-6">
          <h3 className="font-display text-xl font-bold text-cream-50">Apply For This Loan</h3>
          <p className="mt-1 text-[0.78rem] text-navy-200">
            Secured application · No upfront charges · Direct disbursement
          </p>

          <form onSubmit={handleApply} className="mt-6 space-y-4">
            <Field label="Selected Loan Type">
              <Select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
                {LOAN_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} ({t.rate}% APR)</option>
                ))}
              </Select>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Amount ($ USD)">
                <Input
                  type="number"
                  min={typeConfig.min}
                  max={typeConfig.max}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </Field>
              <Field label="Term (Months)">
                <Input
                  type="number"
                  min={1}
                  max={typeConfig.maxMonths}
                  value={months}
                  onChange={(e) => setMonths(e.target.value)}
                  required
                />
              </Field>
            </div>

            <Field label="Loan Purpose / Notes (optional)">
              <Textarea
                rows={3}
                placeholder="Briefly describe what this loan is for..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={400}
              />
            </Field>

            <div className="rounded-xl border border-navy-700/60 bg-navy-800/40 p-3 text-[0.72rem] text-navy-200">
              Secured with 256-Bit SSL · All accounts subject to standard compliance checks · Help:{" "}
              <a href={`mailto:${ADMIN_EMAIL}`} className="text-gold-300 underline underline-offset-2">
                {ADMIN_EMAIL}
              </a>
            </div>

            <GoldButton type="submit" disabled={loading} className="w-full !py-3.5">
              {loading ? <Spinner /> : <>Submit Application <ArrowRight size={16} /></>}
            </GoldButton>
          </form>
        </div>
      </div>

      {/* Loan Status Tracker */}
      <div className="mt-14">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[0.66rem] font-bold uppercase tracking-[0.28em] text-gold-400">
              Live Tracker
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold text-cream-50">Your Loan Applications</h2>
          </div>
          <button onClick={loadLoans} className="text-xs font-semibold text-gold-400 hover:text-gold-300">
            Refresh Status
          </button>
        </div>

        {userLoans.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={<TrendingUp size={44} />}
              title="No loan applications yet"
              desc="Use the calculator above to choose an amount and submit your first loan application."
            />
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {userLoans.map((l) => (
              <div key={l.id} className="navy-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-display text-lg font-bold text-cream-50 capitalize">
                        {l.type} Loan
                      </h4>
                      <Badge tone={l.status === "approved" || l.status === "active" ? "green" : l.status === "rejected" ? "red" : "gold"}>
                        {l.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-navy-200">
                      Applied {fmtDateTime(l.appliedAt)} · Ref #L-{l.id}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-display text-xl font-bold text-gold-300">
                      ${fmtNum(l.amount, 2)}
                    </p>
                    <p className="text-xs text-navy-200">
                      {l.termMonths} mos @ {l.interestRate}% APR
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy-700/60 pt-4">
                  <div className="text-xs text-navy-200">
                    Monthly Payment: <strong className="text-cream-100">${fmtNum(l.monthlyPayment, 2)}</strong>
                    {l.notes && <span className="ml-3 italic">"{l.notes}"</span>}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {/* Upload Docs Button */}
                    <NavyButton
                      className="!py-1.5 !px-3 !text-xs"
                      onClick={() => setUploadLoanId(uploadLoanId === l.id ? null : l.id)}
                    >
                      <Upload size={13} /> {uploadLoanId === l.id ? "Cancel" : "Upload Documents"}
                    </NavyButton>

                    {/* Disbursement button if approved */}
                    {l.status === "approved" && (
                      <GoldButton
                        className="!py-1.5 !px-3 !text-xs"
                        onClick={() => handleDisburse(l.id)}
                      >
                        <DollarSign size={13} /> Disburse Funds to Wallet
                      </GoldButton>
                    )}
                  </div>
                </div>

                {/* Upload Form Expansion */}
                {uploadLoanId === l.id && (
                  <form onSubmit={handleUploadDoc} className="mt-4 rounded-xl border border-gold-500/30 bg-navy-950/70 p-4">
                    <p className="text-xs font-semibold text-cream-100">Attach verification document (ID, Paystub, Bank Statement):</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <Input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                        required
                        className="!w-auto flex-1"
                      />
                      <GoldButton type="submit" disabled={uploadLoading} className="!py-2 !px-4 !text-xs">
                        {uploadLoading ? <Spinner size={14} /> : "Upload Document"}
                      </GoldButton>
                    </div>
                  </form>
                )}

                {/* Documents List */}
                {l.documents && l.documents.length > 0 && (
                  <div className="mt-3 border-t border-navy-800/80 pt-3">
                    <p className="text-[0.68rem] font-bold uppercase tracking-wider text-navy-300">Attached Documents:</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {l.documents.map((d: any) => (
                        <span key={d.id} className="badge badge-navy">
                          <FileText size={11} /> {d.fileName} ({d.status})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
