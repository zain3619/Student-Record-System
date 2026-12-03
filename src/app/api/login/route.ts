import { NextResponse } from "next/server";
import { cookieName, createSessionToken, credentialsMatch } from "@/lib/session";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!credentialsMatch(body.email ?? "", body.password ?? "")) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  const response = NextResponse.json({ success: true });
  response.cookies.set(cookieName, createSessionToken(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return response;
}
