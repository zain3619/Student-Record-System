import { NextResponse } from "next/server";
import { createStudent, listStudents } from "@/lib/db";
import { validateStudent } from "@/lib/students";
import { isAuthenticated } from "@/lib/session";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function GET() {
  try {
    if (!await isAuthenticated(await cookies())) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const students = await listStudents();
    return NextResponse.json({ students });
  } catch (error) {
    console.error("GET /api/students failed:", error);
    const message = process.env.DATABASE_URL
      ? "Neon database is unavailable. Check DATABASE_URL and run database/schema.sql in the Neon SQL Editor."
      : "The local student database could not be opened.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await isAuthenticated(await cookies())) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  } catch (error) {
    console.error("POST /api/students authentication failed:", error);
    return NextResponse.json({ error: "Could not verify your session. Sign in again." }, { status: 401 });
  }
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const validated = validateStudent(body);
  if ("error" in validated) return NextResponse.json({ error: validated.error }, { status: 400 });
  try {
    const student = await createStudent(validated.value);
    return NextResponse.json({ student }, { status: 201 });
  } catch (error) {
    const dbError = error as { code?: string; constraint?: string; message?: string };
    if (dbError.code === "23505" || dbError.code === "SQLITE_CONSTRAINT_UNIQUE" || dbError.message?.includes("UNIQUE constraint failed")) {
      const field = dbError.message?.toLowerCase().includes("email") || dbError.constraint?.includes("email") ? "Email" : "Roll number";
      return NextResponse.json({ error: `${field} already exists. Please use a unique ${field.toLowerCase()}.` }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not save the student. Check your database connection and try again." }, { status: 500 });
  }
}
