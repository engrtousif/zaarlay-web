import { NextRequest, NextResponse } from "next/server";
import { clearCustomerSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  await clearCustomerSession();
  return NextResponse.json({ authenticated: false });
}
