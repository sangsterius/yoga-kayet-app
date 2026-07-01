import "server-only";

import { jwtVerify, SignJWT, type JWTPayload } from "jose";
import { cookies } from "next/headers";

const SESSION_COOKIE_NAME = "yk_session";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days — low-risk single-user tool, phone-in-hand use

function getEncodedSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET env var is not set");
  return new TextEncoder().encode(secret);
}

interface SessionPayload extends JWTPayload {
  role: "manager"; // single fixed identity; there is exactly one login
  expiresAt: number;
}

async function encrypt(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getEncodedSecret());
}

async function decrypt(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getEncodedSecret(), { algorithms: ["HS256"] });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function createSession(): Promise<void> {
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  const token = await encrypt({ role: "manager", expiresAt: expiresAt.getTime() });
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

export async function deleteSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function readSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return decrypt(store.get(SESSION_COOKIE_NAME)?.value);
}

// For use in proxy.ts, which reads the cookie off the incoming request
// directly rather than via next/headers.
export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  return (await decrypt(token)) !== null;
}

export { SESSION_COOKIE_NAME };
