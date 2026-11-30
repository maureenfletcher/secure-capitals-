export function cn(...inputs: Array<string | false | null | undefined | Array<string | false | null | undefined>>) {
  const out: string[] = [];
  for (const i of inputs) {
    if (!i) continue;
    if (Array.isArray(i)) out.push(...i.filter(Boolean) as string[]);
    else if (typeof i === "string") out.push(i);
  }
  return out.join(" ");
}

export function fmtMoney(n: number | string, currency = "USD", decimals?: number) {
  const v = typeof n === "string" ? parseFloat(n) : n;
  if (Number.isNaN(v)) return `${currency} 0.00`;
  const d = decimals ?? (currency === "USDT" || currency === "XAG" ? 2 : 2);
  const sym = currencySymbol(currency);
  return `${sym}${v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
}

export function currencySymbol(code: string) {
  switch (code.toUpperCase()) {
    case "USD": return "$";
    case "EUR": return "€";
    case "GBP": return "£";
    case "USDT": return "₮";
    case "CAD": return "$";
    default: return "";
  }
}

export function fmtNum(n: number | string, decimals = 2) {
  const v = typeof n === "string" ? parseFloat(n) : n;
  if (Number.isNaN(v)) return "0";
  return v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function fmtQty(n: number | string, decimals = 4) {
  const v = typeof n === "string" ? parseFloat(n) : n;
  if (Number.isNaN(v)) return "0";
  return v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: decimals });
}

export function timeAgo(date: Date | string | number) {
  const d = new Date(date);
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return "Just now";
  if (sec < 3600) {
    const m = Math.floor(sec / 60);
    return `${m} min${m === 1 ? "" : "s"} ago`;
  }
  if (sec < 86400) {
    const h = Math.floor(sec / 3600);
    return `${h} hour${h === 1 ? "" : "s"} ago`;
  }
  const day = Math.floor(sec / 86400);
  return `${day} day${day === 1 ? "" : "s"} ago`;
}

export function fmtDate(date: Date | string | number) {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function fmtDateTime(date: Date | string | number) {
  const d = new Date(date);
  return d.toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function pct(n: number | string) {
  const v = typeof n === "string" ? parseFloat(n) : n;
  if (Number.isNaN(v)) return "0.00%";
  return `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
}

export function genAccountNumber() {
  // 10-digit unique account number
  return String(Math.floor(1000000000 + Math.random() * 9000000000));
}

export function genIban(countryCode = "SC") {
  const bank = "SCIN";
  const checksum = String(Math.floor(10 + Math.random() * 89)).padStart(2, "0");
  const digits = String(Math.floor(1000000000000000 + Math.random() * 9000000000000000));
  return `SC${checksum}${bank}${digits}`;
}

export function swiftFor(countryCode = "US") {
  return `SCNT${countryCode.toUpperCase().slice(0, 2)}33XXX`;
}

export function maskLast4() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function genOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}
