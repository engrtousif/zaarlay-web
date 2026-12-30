import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createCustomerSession } from "@/lib/auth";
import { customerLoginSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid sign-in details." }, { status: 400 }); }
  const parsed = customerLoginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password (at least 12 characters)." }, { status: 400 });
  if (!process.env.DATABASE_URL || !process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) return NextResponse.json({ error: "Customer sign-in is temporarily unavailable. Please try again later." }, { status: 503 });
  try {
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    if (!user || user.role !== "CUSTOMER" || !user.isActive) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    if (user.lockedUntil && user.lockedUntil > new Date()) return NextResponse.json({ error: "Too many attempts. Please try again in 15 minutes." }, { status: 429 });
    const valid = await compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      const attempts = user.failedLoginAttempts + 1;
      await prisma.user.update({ where: { id: user.id }, data: { failedLoginAttempts: attempts >= 5 ? 0 : { increment: 1 }, lockedUntil: attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null } });
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    await prisma.user.update({ where: { id: user.id }, data: { failedLoginAttempts: 0, lockedUntil: null } });
    await createCustomerSession({ id: user.id });
    return NextResponse.json({ authenticated: true, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error("[account/login] Sign-in failed:", error instanceof Error ? { name: error.name, message: error.message } : "Unknown error");
    return NextResponse.json({ error: "Customer sign-in is temporarily unavailable. Please try again." }, { status: 503 });
  }
}
