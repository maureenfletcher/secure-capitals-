import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await destroySession();
  } catch {}

  const accept = req.headers.get("accept") || "";
  const contentType = req.headers.get("content-type") || "";

  if (accept.includes("application/json") || contentType.includes("application/json")) {
    return NextResponse.json({ ok: true });
  }

  const url = new URL("/", req.url);
  return NextResponse.redirect(url, 303);
}

export async function GET(req: Request) {
  try {
    await destroySession();
  } catch {}
  const url = new URL("/", req.url);
  return NextResponse.redirect(url, 303);
}
