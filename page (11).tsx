"use client";

import { useEffect, useState } from "react";
import {
  PiggyBank, ShieldCheck, CheckCircle2, TrendingUp, Sparkles, Plus,
  ArrowRight, DollarSign, Calendar, Target, RefreshCw
} from "lucide-react";
import { Input, Select, Field, GoldButton, NavyButton, Badge, Spinner, EmptyState } from "@/components/ui";
import { fmtMoney, fmtNum, fmtDateTime } from "@/lib/utils";
import { ADMIN_EMAIL } from "@/lib/config";

const SAVINGS_PLANS = [
  { type: "high_yield", name: "High-Yield Savings", rate: "5.10%", desc: "Daily compounding interest with anytime withdrawals.", min: "$100" },
  { type: "fixed", name: "Fixed Deposit Vault", rate: "4.75%", desc: "Lock funds for 6, 12, or 24 months for guaranteed yield.", min: "$500" },
  { type: "target", name: "Target Savings Goal", rate: "4.25%", desc: "Save toward a milestone with progress tracking.", min: "$50" },
  { type: "auto_save", name: "Auto-Save Smart Rules", rate: "4.75%", desc: "Automated recurring savings with competitive returns.", min: "$25" },
];

export default function SavingsPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Create form
  const [newPlan, setNewPlan] = useState({
    type: "high_yield",
    name: "",
    targetAmount: "",
    monthlyAmount: "",
    termMonths: "12",
  });
  const [createLoading, setCreateLoading] = useState(false);

  // Deposit modal/input
  const [depositPlanId, setDepositPlanId] = useState<number | null>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositLoading, setDepositLoading] = useState(false);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 3500);
  };

  const loadPlans = async () => {
    try {
      const r = await fetch("/api/savings");
      const d = await r.json();
      if (d?.ok) setPlans(d.savings ?? []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    loadPlans();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateLoading(true);
    try {
      const r = await fetch("/api/savings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPlan),
      });
      const d = await r.json();
      if (d?.ok) {
        flash("Savings plan created!");
        setNewPlan({ type: "high_yield", name: "", targetAmount: "", monthlyAmount: "", termMonths: "12" });
        loadPlans();
      } else {
        flash(d?.error || "Creation failed. Please log in first.");
      }
    } catch {
      flash("Please log in to create a savings plan.");
    } finally {
      setCreateLoading(false);
    }
  }

  async function handleDeposit(e: React.FormEvent) {
    e.preventDefault();
    if (!depositPlanId || !depositAmount) return;
    setDepositLoading(true);
    try {
      const r = await fetch(`/api/savings/${depositPlanId}/deposit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: parseFloat(depositAmount) }),
      });
      const d = await r.json();
      if (d?.ok) {
        flash("Deposit credited to savings goal!");
        setDepositPlanId(null);
        setDepositAmount("");
        loadPlans();
      } else {
        flash(d?.error || "Deposit failed");
      }
    } catch {
      flash("Error processing deposit");
    } finally {
      setDepositLoading(false);
    }
  }

  async function handleHarvest(id: number) {
    try {
      const r = await fetch(`/api/savings/${id}/harvest`, { method: "POST" });
      const d = await r.json();
      if (d?.ok) {
        flash(`+$${d.interest} accrued interest harvested!`);
        loadPlans();
      } else {
        flash(d?.error || "Could not harvest interest");
      }
    } catch {
      flash("Error harvesting interest");
    }
  }

  async function handleClose(id: number, name: string) {
    if (!confirm(`Are you sure you want to close "${name}" and return all funds to your USD wallet?`)) return;
    try {
      const r = await fetch(`/api/savings/${id}/close`, { method: "POST" });
      const d = await r.json();
      if (d?.ok) {
        flash(d.message);
        loadPlans();
      } else {
        flash(d?.error || "Close failed");
      }
    } catch {
      flash("Error closing savings plan");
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
          Global Wealth Growth
        </span>
        <h1 className="font-display mt-3 text-4xl font-bold text-cream-50 lg:text-5xl">
          High-Yield Savings. <span className="text-gold-gradient">Compounding Growth.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-navy-100">
          Earn up to 5.10% annual yield on your capital. Insured, flexible, and fully accessible in USD, EUR, and GBP with Secure Capitals International.
        </p>

        {/* Trust Badges Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[0.74rem] font-semibold text-navy-200">
          <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-gold-400" /> Since 2001 - 24+ Years</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-gold-400" /> Up to 5.10% Annual Yield</span>
          <span className="flex items-center gap-1.5"><Sparkles size={14} className="text-gold-400" /> Daily Compounding</span>
          <span className="flex items-center gap-1.5"><DollarSign size={14} className="text-gold-400" /> No Hidden Fees</span>
        </div>
      </div>

      {/* Plans Overview Cards */}
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {SAVINGS_PLANS.map((p) => (
          <div key={p.type} className="navy-card p-6 flex flex-col justify-between">
            <div>
              <p className="font-display text-lg font-bold text-cream-50">{p.name}</p>
              <p className="font-display mt-3 text-3xl font-bold text-gold-300">{p.rate}</p>
              <p className="text-[0.68rem] font-bold uppercase tracking-wider text-navy-300">Annual Return</p>
              <p className="mt-3 text-xs leading-relaxed text-navy-100">{p.desc}</p>
            </div>
            <div className="mt-5 border-t border-navy-700/60 pt-4 flex items-center justify-between">
              <span className="text-[0.72rem] text-navy-200">Min: {p.min}</span>
              <button
                onClick={() => setNewPlan((prev) => ({ ...prev, type: p.type }))}
                className="text-xs font-semibold text-gold-400 hover:text-gold-300"
              >
                Choose plan →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Creation Form */}
      <div className="mt-12 navy-card p-6">
        <h3 className="font-display text-xl font-bold text-cream-50">Open a New Savings Account</h3>
        <p className="mt-1 text-xs text-navy-200">Select a plan, set your target, and start growing capital immediately.</p>

        <form onSubmit={handleCreate} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Plan Type">
            <Select
              value={newPlan.type}
              onChange={(e) => setNewPlan({ ...newPlan, type: e.target.value })}
            >
              <option value="high_yield">High-Yield Savings (5.10%)</option>
              <option value="fixed">Fixed Deposit (4.75%)</option>
              <option value="target">Target Savings (4.25%)</option>
              <option value="auto_save">Auto-Save Plan (4.75%)</option>
            </Select>
          </Field>

          <Field label="Goal / Account Name">
            <Input
              placeholder="e.g. Dream House Fund"
              value={newPlan.name}
              onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
              required
            />
          </Field>

          <Field label="Target Amount (optional)">
            <Input
              type="number"
              placeholder="e.g. 25000"
              value={newPlan.targetAmount}
              onChange={(e) => setNewPlan({ ...newPlan, targetAmount: e.target.value })}
            />
          </Field>

          <div className="flex items-end">
            <GoldButton type="submit" disabled={createLoading} className="w-full !py-3">
              {createLoading ? <Spinner size={16} /> : <><Plus size={16} /> Create Savings Goal</>}
            </GoldButton>
          </div>
        </form>
      </div>

      {/* Active Plans List */}
      <div className="mt-14">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[0.66rem] font-bold uppercase tracking-[0.28em] text-gold-400">
              Portfolio
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold text-cream-50">Your Active Savings Goals</h2>
          </div>
          <button onClick={loadPlans} className="text-xs font-semibold text-gold-400 hover:text-gold-300">
            Refresh
          </button>
        </div>

        {plans.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={<PiggyBank size={44} />}
              title="No savings accounts yet"
              desc="Open your first high-yield savings plan or fixed deposit vault above."
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {plans.map((p) => {
              const target = p.targetAmount ? p.targetAmount : 0;
              const progress = target > 0 ? Math.min(100, (p.currentAmount / target) * 100) : 0;

              return (
                <div key={p.id} className="navy-card p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-display text-lg font-bold text-cream-50">{p.name}</h4>
                      <p className="text-xs text-navy-200 capitalize">
                        {p.type.replace("_", " ")} · {p.rate}% APR
                      </p>
                    </div>
                    <Badge tone={p.status === "active" ? "green" : "navy"}>{p.status}</Badge>
                  </div>

                  <p className="font-display mt-4 text-3xl font-bold text-gold-300">
                    ${fmtNum(p.currentAmount, 2)}
                  </p>

                  {target > 0 && (
                    <div className="mt-3">
                      <div className="flex justify-between text-[0.72rem] text-navy-200">
                        <span>Target: ${fmtNum(target, 2)}</span>
                        <span>{progress.toFixed(0)}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-navy-800">
                        <div className="h-full rounded-full bg-gold-500" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-navy-700/60 pt-4">
                    <GoldButton
                      className="!py-1.5 !px-3 !text-xs"
                      onClick={() => setDepositPlanId(depositPlanId === p.id ? null : p.id)}
                    >
                      <Plus size={13} /> Deposit Funds
                    </GoldButton>
                    <NavyButton
                      className="!py-1.5 !px-3 !text-xs"
                      onClick={() => handleHarvest(p.id)}
                    >
                      <Sparkles size={13} /> Harvest Interest
                    </NavyButton>
                    {p.status === "active" && (
                      <button
                        onClick={() => handleClose(p.id, p.name)}
                        className="ghost-btn !py-1.5 !px-3 !text-xs text-red-400 hover:text-red-300"
                      >
                        Close &amp; Withdraw
                      </button>
                    )}
                  </div>

                  {/* Deposit input dropdown */}
                  {depositPlanId === p.id && (
                    <form onSubmit={handleDeposit} className="mt-4 rounded-xl border border-gold-500/30 bg-navy-950/70 p-4">
                      <p className="text-xs font-semibold text-cream-100">Deposit from your USD wallet:</p>
                      <div className="mt-3 flex items-center gap-2">
                        <Input
                          type="number"
                          min="1"
                          step="0.01"
                          placeholder="Amount ($ USD)"
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(e.target.value)}
                          required
                          className="flex-1"
                        />
                        <GoldButton type="submit" disabled={depositLoading} className="!py-2 !px-4 !text-xs">
                          {depositLoading ? <Spinner size={14} /> : "Confirm Deposit"}
                        </GoldButton>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
