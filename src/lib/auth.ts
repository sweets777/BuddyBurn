import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const SESSION_COOKIE = "bb_session";
const SESSION_DAYS = 30;

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set and at least 32 chars.");
  }
  return secret;
}

function sign(data: string): string {
  return createHmac("sha256", getSessionSecret()).update(data).digest("hex");
}

export function createSessionToken(userId: bigint | number): string {
  const id = typeof userId === "bigint" ? userId.toString() : String(userId);
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 24 * 60 * 60;
  const nonce = randomBytes(8).toString("hex");
  const payload = `${id}:${exp}:${nonce}`;
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string): bigint | null {
  const dotIndex = token.lastIndexOf(".");
  if (dotIndex <= 0) return null;

  const payload = token.slice(0, dotIndex);
  const incomingSig = token.slice(dotIndex + 1);
  const expectedSig = sign(payload);

  const incoming = Buffer.from(incomingSig, "hex");
  const expected = Buffer.from(expectedSig, "hex");
  if (incoming.length !== expected.length || !timingSafeEqual(incoming, expected)) return null;

  const [id, exp] = payload.split(":");
  if (!id || !exp) return null;
  if (Number.isNaN(Number(exp)) || Number(exp) < Date.now() / 1000) return null;

  try {
    return BigInt(id);
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionUserId(): Promise<bigint | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireUserId(): Promise<bigint> {
  const userId = await getSessionUserId();
  if (!userId) redirect("/auth");
  return userId;
}
