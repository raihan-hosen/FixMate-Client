import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth, USER_ROLES, type UserRole } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TOKEN_TTL_SECONDS = 15 * 60;

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64url");
}

function signJwt(payload: Record<string, unknown>, secret: string, ttlSeconds: number): string {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const body = { ...payload, iat: now, exp: now + ttlSeconds };
  const unsigned = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(JSON.stringify(body))}`;
  const signature = createHmac("sha256", secret).update(unsigned).digest("base64url");
  return `${unsigned}.${signature}`;
}

/**
 * GET /api/auth/token
 * Verifies the active BetterAuth session and mints a short-lived JWT
 * ({ userId, email, role, name }) signed with JWT_SECRET for the Express API.
 */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "JWT_SECRET is not configured" }, { status: 500 });
  }

  const user = session.user;
  const role: UserRole = normalizeRole(user.role);

  const token = signJwt(
    { userId: user.id, email: user.email, role, name: user.name },
    secret,
    TOKEN_TTL_SECONDS,
  );

  return NextResponse.json({
    token,
    tokenType: "Bearer",
    expiresIn: TOKEN_TTL_SECONDS,
  });
}

function normalizeRole(role: unknown): UserRole {
  return USER_ROLES.includes(role as UserRole) ? (role as UserRole) : "customer";
}
