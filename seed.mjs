import pg from "pg";
import crypto from "node:crypto";

const DATABASE_URL = process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
const ADMIN_EMAIL = "securecapitalsinternational@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Secure2026!!";
const pool = new pg.Pool({ connectionString: DATABASE_URL });

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

const popupData = [
  { name: "Michael", flag: "🇺🇸", city: "New York", country: "United States", action: "just deposited", amountText: "$5,000", timeText: "Just now" },
  { name: "Aisha", flag: "🇦🇪", city: "Dubai", country: "UAE", action: "just bought 12g Gold", amountText: "$980", timeText: "2 mins ago" },
  { name: "David", flag: "🇬🇧", city: "London", country: "United Kingdom", action: "just received a Loan of", amountText: "$15,000", timeText: "Just now" },
  { name: "Chiamaka", flag: "🇳🇬", city: "Lagos", country: "Nigeria", action: "just invested in Real Estate", amountText: "$2,500", timeText: "3 mins ago" },
  { name: "Sophia", flag: "🇨🇦", city: "Toronto", country: "Canada", action: "just withdrew", amountText: "$3,200", timeText: "Just now" },
  { name: "Ahmed", flag: "🇸🇦", city: "Riyadh", country: "Saudi Arabia", action: "just traded BTC/USD", amountText: "$8,400 profit", timeText: "4 mins ago" },
  { name: "Emma", flag: "🇦🇺", city: "Sydney", country: "Australia", action: "just opened a High-Yield Savings Account", amountText: "", timeText: "Just now" },
  { name: "Carlos", flag: "🇧🇷", city: "São Paulo", country: "Brazil", action: "just bought", amountText: "$1,200 USDT", timeText: "5 mins ago" },
  { name: "Yuki", flag: "🇯🇵", city: "Tokyo", country: "Japan", action: "just bought AAPL Stocks", amountText: "$4,500", timeText: "Just now" },
  { name: "Fatima", flag: "🇿🇦", city: "Johannesburg", country: "South Africa", action: "just sent", amountText: "$900 to UK", timeText: "6 mins ago" },
  { name: "Liam", flag: "🇮🇪", city: "Dublin", country: "Ireland", action: "just earned interest on Savings", amountText: "$450", timeText: "Just now" },
  { name: "Priya", flag: "🇮🇳", city: "Mumbai", country: "India", action: "just invested in Forex EUR/USD", amountText: "$6,000", timeText: "3 mins ago" },
  { name: "Omar", flag: "🇶🇦", city: "Doha", country: "Qatar", action: "just bought 25g Gold", amountText: "", timeText: "Just now" },
  { name: "Grace", flag: "🇰🇪", city: "Nairobi", country: "Kenya", action: "just got approved for a Business Loan", amountText: "$10,000", timeText: "Just now" },
  { name: "Lucas", flag: "🇩🇪", city: "Berlin", country: "Germany", action: "just sold ETH", amountText: "$7,800", timeText: "2 mins ago" },
];

const trustBadgeData = [
  { label: "Since 2001", description: "24+ Years Trusted", icon: "award", order: 1 },
  { label: "256-Bit SSL Secured", description: "Bank-grade encryption", icon: "lock", order: 2 },
  { label: "2FA & Biometric Protection", description: "Two-factor authentication", icon: "fingerprint", order: 3 },
  { label: "KYC / AML Verified", description: "Identity & compliance checks", icon: "shieldCheck", order: 4 },
  { label: "PCI-DSS Compliant", description: "Secure payments", icon: "creditCard", order: 5 },
  { label: "40+ Countries Served", description: "Global footprint", icon: "globe", order: 6 },
  { label: "24/7 Email Support", description: "securecapitalsinternational@gmail.com", icon: "mail", order: 7 },
  { label: "$250M+ Assets Secured", description: "Insured storage", icon: "vault", order: 8 },
  { label: "99.9% Uptime", description: "Reliable infrastructure", icon: "activity", order: 9 },
  { label: "Global Compliance", description: "Regulatory aligned", icon: "badgeCheck", order: 10 },
  { label: "Instant Transfers", description: "Fast international payouts", icon: "zap", order: 11 },
  { label: "No Hidden Fees", description: "Clear pricing, always", icon: "tag", order: 12 },
  { label: "4.9/5 Rated — 12,000+ Clients", description: "Verified reviews", icon: "star", order: 13 },
  { label: "Secure Gold Vault", description: "Insured storage", icon: "gem", order: 14 },
];

const marketSeed = [
  { symbol: "USD", name: "US Dollar", kind: "currency", price: "1.0000", change24h: "0.02" },
  { symbol: "EUR", name: "Euro", kind: "currency", price: "0.9218", change24h: "0.31" },
  { symbol: "GBP", name: "British Pound", kind: "currency", price: "0.7845", change24h: "-0.18" },
  { symbol: "USDT", name: "Tether", kind: "crypto", price: "1.0000", change24h: "0.01" },
  { symbol: "BTC", name: "Bitcoin", kind: "crypto", price: "67432.10", change24h: "2.84" },
  { symbol: "ETH", name: "Ethereum", kind: "crypto", price: "3412.55", change24h: "1.92" },
  { symbol: "GOLD", name: "Gold (per gram)", kind: "metal", price: "74.25", change24h: "1.24" },
  { symbol: "XAG", name: "Silver (per gram)", kind: "metal", price: "0.8650", change24h: "0.62" },
  { symbol: "AAPL", name: "Apple Inc", kind: "stock", price: "232.88", change24h: "0.83" },
  { symbol: "TSLA", name: "Tesla Inc", kind: "stock", price: "248.50", change24h: "-1.12" },
  { symbol: "NVDA", name: "NVIDIA Corp", kind: "stock", price: "131.20", change24h: "3.45" },
  { symbol: "EURUSD", name: "Euro / US Dollar", kind: "forex", price: "1.0856", change24h: "0.34" },
  { symbol: "GBPUSD", name: "Pound / US Dollar", kind: "forex", price: "1.2744", change24h: "0.18" },
];

const settingsSeed = [
  { key: "loan_rate_personal", value: "11.9", description: "Personal loan annual interest rate (%)" },
  { key: "loan_rate_business", value: "8.5", description: "Business loan annual interest rate (%)" },
  { key: "loan_rate_mortgage", value: "6.5", description: "Mortgage annual interest rate (%)" },
  { key: "loan_rate_student", value: "4.9", description: "Student loan annual interest rate (%)" },
  { key: "loan_rate_payday", value: "14.0", description: "Payday loan annual interest rate (%)" },
  { key: "savings_rate_fixed", value: "4.75", description: "Fixed deposit annual rate (%)" },
  { key: "savings_rate_high_yield", value: "5.10", description: "High-yield savings annual rate (%)" },
  { key: "savings_rate_target", value: "4.25", description: "Target savings annual rate (%)" },
  { key: "savings_rate_auto_save", value: "4.75", description: "Auto-save annual rate (%)" },
  { key: "wire_fee_usd", value: "15.00", description: "International wire transfer fee (USD)" },
  { key: "deposit_fee_pct", value: "0.00", description: "Deposit fee (%)" },
  { key: "withdrawal_fee_usd", value: "0.00", description: "Withdrawal fee (USD)" },
];

const bannerSeed = [
  { code: "site_announcement", title: "24+ Years of Trust", message: "Secure Capitals International — bank, save, borrow and invest with confidence across 40+ countries.", active: true },
  { code: "site_hero", title: "", message: "", active: false },
];

const announcementSeed = [
  { title: "High-Yield Savings rates increased", message: "Our High-Yield Savings Annual rate is now 5.10%. New deposits earn this rate immediately.", type: "success", active: true },
  { title: "Gold Vault updates", message: "Secure Gold Vault insured storage now covers 12,000+ clients. Buy grams of gold from your dashboard.", type: "info", active: true },
];

const realEstateSeed = [
  { title: "Marina Villas — Dubai", location: "Dubai Marina, Dubai", country: "UAE", price: "4800000", unitPrice: "10000", units: 480, yieldRate: "9.2", imageUrl: "", description: "Waterfront 3-bedroom villa, fully furnished, premium marina view." },
  { title: "Shoreditch Office — London", location: "Shoreditch, London", country: "United Kingdom", price: "2200000", unitPrice: "8000", units: 275, yieldRate: "8.7", imageUrl: "", description: "Grade-A flexible workspace in East London, high rental demand." },
  { title: "Brickell Penthouse — Miami", location: "Brickell, Miami", country: "United States", price: "6500000", unitPrice: "16000", units: 406, yieldRate: "7.9", imageUrl: "", description: "Luxury penthouse with skyline views, prime financial district location." },
];

async function main() {
  const c = await pool.connect();
  try {
    // admin user (idempotent)
    const existingQ = await c.query("select id from users where email=$1 limit 1", [ADMIN_EMAIL]);
    if (existingQ.rows.length === 0) {
      const hash = hashPassword(ADMIN_PASSWORD);
      await c.query(
        `insert into users (email,full_name,password_hash,role,status,kyc_status,account_number,iban,swift,two_factor_enabled,created_at,last_active_at)
         values ($1,$2,$3,'admin','active','verified',$4,$5,'SCNTUS33XXX',false,now(),now())`,
        [ADMIN_EMAIL, "Secure Capitals International", hash, "2001000001", "SC12000SCIN1234567890123456"]
      );
      // default USD wallet
      const uidQ = await c.query("select id from users where email=$1", [ADMIN_EMAIL]);
      await c.query(`insert into wallets (user_id,currency,balance) values ($1,'USD','250000.00'),($1,'EUR','10000.00'),($1,'GBP','5000.00'),($1,'USDT','100000.00')`, [uidQ.rows[0].id]);
      console.log("Admin user created. Default password:", ADMIN_PASSWORD);
    } else {
      // ensure role admin
      await c.query("update users set role='admin' where email=$1 and role<>'admin'", [ADMIN_EMAIL]);
      console.log("Admin user exists.");
    }

    // ensure admin profile in profiles table
    const adminUserQ = await c.query("select id, full_name, email, phone, account_number, country, city from users where email=$1", [ADMIN_EMAIL]);
    if (adminUserQ.rows.length > 0) {
      const au = adminUserQ.rows[0];
      await c.query(
        `insert into profiles (user_id, full_name, email, phone, balance, account_number, country, city, role, status, created_at, updated_at)
         values ($1, $2, $3, $4, '250000.00', $5, $6, $7, 'admin', 'active', now(), now())
         on conflict (email) do update set role='admin', status='active'`,
        [au.id, au.full_name, au.email, au.phone, au.account_number, au.country, au.city]
      );
    }

    // backfill Charlotte Duke if missing
    const charlotteEmail = "dukecharlotteofficialmailbox@gmail.com";
    const charlotteQ = await c.query("select id from users where email=$1", [charlotteEmail]);
    let charlotteUserId = charlotteQ.rows[0]?.id;
    if (!charlotteUserId) {
      const charlotteHash = hashPassword("Charlotte2026!!");
      const cuRes = await c.query(
        `insert into users (email, full_name, password_hash, role, status, kyc_status, account_number, iban, swift, created_at, last_active_at)
         values ($1, 'Charlotte Duke', $2, 'user', 'active', 'pending', '1783693883', 'SC88SCIN1783693883000000', 'SCNTUS33XXX', now(), now())
         returning id`,
        [charlotteEmail, charlotteHash]
      );
      charlotteUserId = cuRes.rows[0].id;
      await c.query(`insert into wallets (user_id, currency, balance) values ($1, 'USD', 0), ($1, 'EUR', 0), ($1, 'GBP', 0), ($1, 'USDT', 0)`, [charlotteUserId]);
    }

    await c.query(
      `insert into profiles (user_id, full_name, email, phone, balance, account_number, country, city, role, status, created_at, updated_at)
       values ($1, 'Charlotte Duke', $2, '+234 803 555 0192', '0.00', '1783693883', 'Nigeria', 'Abuja', 'user', 'active', now(), now())
       on conflict (email) do update set role='user', status='active', phone='+234 803 555 0192', account_number='1783693883'`,
      [charlotteUserId, charlotteEmail]
    );
    console.log("Charlotte Duke profile verified in profiles table.");

    // popup config
    await c.query("insert into popup_config (id, enabled, interval_seconds, stay_seconds) values (1, true, 7, 5) on conflict (id) do nothing");

    // live popups (only insert if table empty)
    const cntQ = await c.query("select count(*)::int as n from live_popups");
    if (cntQ.rows[0].n === 0) {
      for (let i = 0; i < popupData.length; i++) {
        const p = popupData[i];
        await c.query(
          `insert into live_popups (name,flag,country,country_name,action,amount_text,time_text,enabled,"order") values ($1,$2,$3,$4,$5,$6,$7,true,$8)`,
          [p.name, p.flag, p.city, p.country, p.action, p.amountText, p.timeText, i + 1]
        );
      }
      console.log(`Inserted ${popupData.length} live popup messages.`);
    }

    // trust badges (only if empty)
    const bcQ = await c.query("select count(*)::int as n from trust_badges");
    if (bcQ.rows[0].n === 0) {
      for (const b of trustBadgeData) {
        await c.query(
          `insert into trust_badges (label, description, icon, active, "order") values ($1,$2,$3,true,$4)`,
          [b.label, b.description, b.icon, b.order]
        );
      }
      console.log(`Inserted ${trustBadgeData.length} trust badges.`);
    }

    // settings upsert
    for (const s of settingsSeed) {
      await c.query(
        `insert into settings (key, value, description) values ($1,$2,$3) on conflict (key) do nothing`,
        [s.key, s.value, s.description]
      );
    }
    console.log("Settings ensured.");

    // market data upsert
    for (const m of marketSeed) {
      await c.query(
        `insert into market_data (symbol, name, kind, price, change_24h, updated_at) values ($1,$2,$3,$4,$5,now())
         on conflict (symbol) do update set price=excluded.price, "name"=excluded.name, kind=excluded.kind`,
        [m.symbol, m.name, m.kind, m.price, m.change24h]
      );
    }
    console.log("Market data ensured.");

    // banners upsert
    for (const b of bannerSeed) {
      await c.query(
        `insert into banners (code, title, message, active, updated_at) values ($1,$2,$3,$4,now())
         on conflict (code) do nothing`,
        [b.code, b.title, b.message, b.active]
      );
    }

    // announcements (only if empty)
    const acQ = await c.query("select count(*)::int as n from announcements");
    if (acQ.rows[0].n === 0) {
      for (const a of announcementSeed) {
        await c.query(
          `insert into announcements (title, message, type, active, published_at) values ($1,$2,$3,$4,now())`,
          [a.title, a.message, a.type, a.active]
        );
      }
      console.log("Announcements seeded.");
    }

    // real estate listings (only if empty)
    const reQ = await c.query("select count(*)::int as n from real_estate_listings");
    if (reQ.rows[0].n === 0) {
      for (const r of realEstateSeed) {
        await c.query(
          `insert into real_estate_listings (title, location, country, price, unit_price, units, yield_rate, description, status)
           values ($1,$2,$3,$4,$5,$6,$7,$8,'active')`,
          [r.title, r.location, r.country, r.price, r.unitPrice, r.units, r.yieldRate, r.description]
        );
      }
      console.log("Real estate listings seeded.");
    }

    console.log("Seed complete.");
  } finally {
    c.release();
    await pool.end();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
