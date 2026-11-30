import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// ---------- users & sessions ----------
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  supabaseId: text("supabase_id"),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  fullName: text("full_name").notNull(),
  country: text("country"),
  city: text("city"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("user"), // 'user' | 'admin'
  status: text("status").notNull().default("active"), // 'active' | 'blocked'
  kycStatus: text("kyc_status").notNull().default("pending"), // 'pending'|'verified'|'rejected'
  accountNumber: text("account_number").unique(),
  iban: text("iban").unique(),
  swift: text("swift"),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  twoFactorCode: text("two_factor_code"),
  twoFactorExpiresAt: timestamp("two_factor_expires_at", { withTimezone: true }),
  otpCode: text("otp_code"),
  otpExpiresAt: timestamp("otp_expires_at", { withTimezone: true }),
  otpPurpose: text("otp_purpose"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
});

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  supabaseId: text("supabase_id"),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  balance: numeric("balance", { precision: 20, scale: 2 }).notNull().default("0"),
  accountNumber: text("account_number").unique(),
  country: text("country"),
  city: text("city"),
  role: text("role").notNull().default("user"), // 'user' | 'admin'
  status: text("status").notNull().default("active"), // 'active' | 'blocked' | 'deactivated' | 'suspended'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

// ---------- wallets & cards ----------
export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  currency: text("currency").notNull(), // USD | EUR | GBP | USDT
  balance: numeric("balance", { precision: 20, scale: 8 }).notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("wallets_user_currency_idx").on(t.userId, t.currency), index("wallets_user_idx").on(t.userId)]);

export const cards = pgTable("cards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  last4: text("last4").notNull(),
  brand: text("brand").notNull().default("visa"), // visa | mastercard
  type: text("type").notNull().default("virtual"), // virtual | physical
  status: text("status").notNull().default("active"), // active | frozen
  expiry: text("expiry").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("cards_user_idx").on(t.userId)]);

// ---------- transactions / deposits / withdrawals ----------
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  walletId: integer("wallet_id").references(() => wallets.id, { onDelete: "set null" }),
  type: text("type").notNull(), // deposit | withdrawal | transfer_in | transfer_out | loan_disbursement | loan_repayment | buy_gold | sell_gold | buy_stock | sell_stock | buy_crypto | sell_crypto | buy_forex | sell_forex | buy_real_estate | savings_deposit | interest_credit | bill_payment | order_trade | trade_margin | order_close
  title: text("title").notNull(),
  description: text("description"),
  amount: numeric("amount", { precision: 20, scale: 8 }).notNull(), // signed: + credited, - debited
  currency: text("currency").notNull(),
  status: text("status").notNull().default("completed"), // pending | completed | rejected | cancelled
  counterparty: text("counterparty"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("tx_user_idx").on(t.userId), index("tx_created_idx").on(t.createdAt)]);

// ---------- loans ----------
export const loans = pgTable("loans", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // personal | business | mortgage | student | payday
  amount: numeric("amount", { precision: 20, scale: 2 }).notNull(),
  termMonths: integer("term_months").notNull(),
  interestRate: numeric("interest_rate", { precision: 8, scale: 4 }).notNull(), // annual %
  monthlyPayment: numeric("monthly_payment", { precision: 20, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending | approved | rejected | active | completed
  notes: text("notes"),
  appliedAt: timestamp("applied_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("loans_user_idx").on(t.userId)]);

export const loanDocuments = pgTable("loan_documents", {
  id: serial("id").primaryKey(),
  loanId: integer("loan_id").notNull().references(() => loans.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  mime: text("mime"),
  size: integer("size"),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("loan_docs_user_idx").on(t.userId)]);

// ---------- savings ----------
export const savings = pgTable("savings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // fixed | target | high_yield | auto_save
  name: text("name").notNull(),
  targetAmount: numeric("target_amount", { precision: 20, scale: 2 }),
  monthlyAmount: numeric("monthly_amount", { precision: 20, scale: 2 }), // auto_save
  currentAmount: numeric("current_amount", { precision: 20, scale: 2 }).notNull().default("0"),
  rate: numeric("rate", { precision: 8, scale: 4 }).notNull().default("4.25"), // annual %
  termMonths: integer("term_months"),
  status: text("status").notNull().default("active"), // active | completed | closed
  lastHarvestAt: timestamp("last_harvest_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("savings_user_idx").on(t.userId)]);

// ---------- investments ----------
export const investments = pgTable("investments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // gold | stock | crypto | forex | real_estate
  asset: text("asset").notNull(), // GOLD | AAPL | BTC | EURUSD | listing:42
  qty: numeric("qty", { precision: 24, scale: 8 }).notNull(),
  avgPrice: numeric("avg_price", { precision: 24, scale: 8 }).notNull(),
  currentPrice: numeric("current_price", { precision: 24, scale: 8 }),
  listingId: integer("listing_id").references(() => realEstateListings.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("investments_user_kind_asset_idx").on(t.userId, t.kind, t.asset), index("investments_user_idx").on(t.userId)]);

// ---------- real estate ----------
export const realEstateListings = pgTable("real_estate_listings", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  location: text("location").notNull(),
  country: text("country").notNull(),
  price: numeric("price", { precision: 20, scale: 2 }).notNull(), // full property value
  unitPrice: numeric("unit_price", { precision: 20, scale: 2 }).notNull(), // per fractional unit
  units: integer("units").notNull().default(100),
  yieldRate: numeric("yield_rate", { precision: 8, scale: 4 }).notNull().default("8.5"),
  imageUrl: text("image_url"),
  description: text("description"),
  status: text("status").notNull().default("active"), // active | sold | draft
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- market data ----------
export const marketData = pgTable("market_data", {
  id: serial("id").primaryKey(),
  symbol: text("symbol").notNull().unique(), // GOLD | BTC | ETH | USDT | AAPL | TSLA | NVDA | EURUSD | GBPUSD | USD | EUR | GBP | XAG
  name: text("name").notNull(),
  kind: text("kind").notNull(), // metal | crypto | stock | forex | currency | index
  price: numeric("price", { precision: 24, scale: 8 }).notNull(),
  change24h: numeric("change_24h", { precision: 10, scale: 4 }).notNull().default("0"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- trading ----------
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  side: text("side").notNull(), // buy | sell
  kind: text("kind").notNull(), // market | limit
  qty: numeric("qty", { precision: 24, scale: 8 }).notNull(),
  limitPrice: numeric("limit_price", { precision: 24, scale: 8 }),
  leverage: integer("leverage").notNull().default(1),
  status: text("status").notNull().default("open"), // open | filled | cancelled
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  filledAt: timestamp("filled_at", { withTimezone: true }),
}, (t) => [index("orders_user_idx").on(t.userId)]);

export const positions = pgTable("positions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  side: text("side").notNull(), // long | short
  qty: numeric("qty", { precision: 24, scale: 8 }).notNull(),
  entryPrice: numeric("entry_price", { precision: 24, scale: 8 }).notNull(),
  leverage: integer("leverage").notNull().default(1),
  margin: numeric("margin", { precision: 20, scale: 2 }).notNull().default("0"),
  stopLoss: numeric("stop_loss", { precision: 24, scale: 8 }),
  status: text("status").notNull().default("open"), // open | closed
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  closedPnl: numeric("closed_pnl", { precision: 20, scale: 2 }),
}, (t) => [index("positions_user_idx").on(t.userId)]);

export const watchlist = pgTable("watchlist", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("watchlist_user_symbol_idx").on(t.userId, t.symbol)]);

// ---------- notifications ----------
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull().default("info"), // info | success | warning | alert
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("notifications_user_idx").on(t.userId)]);

// ---------- live pop-ups ----------
export const livePopups = pgTable("live_popups", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  country: text("country").notNull(), // city
  countryName: text("country_name").notNull(), // US, Dubai...
  flag: text("flag").notNull(), // emoji
  action: text("action").notNull(), // "just deposited"
  amountText: text("amount_text").notNull(), // "$5,000"
  timeText: text("time_text").notNull().default("Just now"),
  enabled: boolean("enabled").notNull().default(true),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const popupConfig = pgTable("popup_config", {
  id: integer("id").primaryKey().default(1),
  enabled: boolean("enabled").notNull().default(true),
  intervalSeconds: integer("interval_seconds").notNull().default(7), // 5..10
  staySeconds: integer("stay_seconds").notNull().default(5),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- trust badges ----------
export const trustBadges = pgTable("trust_badges", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  description: text("description"),
  icon: text("icon").notNull().default("shield"),
  active: boolean("active").notNull().default(true),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- banners / announcements ----------
export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // site_announcement | site_hero
  title: text("title").notNull().default(""),
  message: text("message").notNull().default(""),
  active: boolean("active").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull().default("info"),
  active: boolean("active").notNull().default(true),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- contact / admin inbox ----------
export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"), // new | read | replied
  adminReply: text("admin_reply"),
  repliedAt: timestamp("replied_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("contact_msg_idx").on(t.createdAt)]);

// ---------- settings (interest rates, fees, etc.) ----------
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- KYC documents ----------
export const kycDocuments = pgTable("kyc_documents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  mime: text("mime"),
  size: integer("size"),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("kyc_user_idx").on(t.userId)]);
