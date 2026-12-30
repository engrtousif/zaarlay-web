import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createCustomerSession } from "@/lib/auth";
import { customerRegisterSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid registration details." }, { status: 400 }); }
  const parsed = customerRegisterSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter your name, valid email, Pakistani mobile number and a password of at least 12 characters." }, { status: 400 });
  if (!process.env.DATABASE_URL || !process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) return NextResponse.json({ error: "Customer accounts are temporarily unavailable. Please try again later." }, { status: 503 });
  try {
    const email = parsed.data.email.toLowerCase();
    const phone = parsed.data.phone.replace(/^(?:\+92|0092)/, "0");
    const passwordHash = await hash(parsed.data.password, 12);
    const user = await prisma.user.create({ data: { name: parsed.data.name, email, phone, passwordHash, role: "CUSTOMER" }, select: { id: true, name: true, email: true } });
    await createCustomerSession({ id: user.id });
    return NextResponse.json({ authenticated: true, user }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "An account with this email or phone number already exists. Please sign in instead." }, { status: 409 });
    console.error("[account/register] Registration failed:", error instanceof Error ? { name: error.name, message: error.message } : "Unknown error");
    return NextResponse.json({ error: "We could not create your account right now. Please try again." }, { status: 503 });
  }
}
