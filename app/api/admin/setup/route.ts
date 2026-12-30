import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createAdminSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid setup request." }, { status: 400 });
  }

  const input = body as { name?: unknown; email?: unknown; password?: unknown };
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (name.length < 2 || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 128) {
    return NextResponse.json({ error: "Enter a name, valid email, and password of at least 12 characters." }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database is not configured. Please check the Vercel DATABASE_URL environment variable." }, { status: 503 });
  }
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) {
    return NextResponse.json({ error: "Admin authentication is not configured. Please set a 32+ character AUTH_SECRET in Vercel and redeploy." }, { status: 503 });
  }

  try {
    const user = await prisma.$transaction(async (tx) => {
      const existingAdmins = await tx.user.count({ where: { role: "ADMIN" } });
      if (existingAdmins > 0) throw new Error("ADMIN_ALREADY_EXISTS");

      return tx.user.create({
        data: {
          name,
          email,
          passwordHash: await hash(password, 12),
          role: "ADMIN",
          isActive: true,
        },
      });
    }, { isolationLevel: "Serializable" });

    await createAdminSession({ id: user.id, role: "ADMIN" });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "ADMIN_ALREADY_EXISTS") {
      return NextResponse.json({ error: "An admin account has already been created. Please sign in." }, { status: 409 });
    }
    console.error("[admin/setup] Admin setup failed:", error instanceof Error ? { name: error.name, message: error.message } : "Unknown error");
    return NextResponse.json({ error: "Admin setup failed. Please check the Vercel function logs." }, { status: 503 });
  }
}
