import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "home_expense_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;

interface SessionPayload {
  iat: number;
  exp: number;
}

export function getAppPin(): string {
  const configured = process.env.APP_PIN || process.env.APP_PASSWORD;
  return configured && configured.trim().length > 0 ? configured.trim() : "1234";
}

function getAuthSecret(): string {
  const envSecret = process.env.AUTH_SECRET;
  if (envSecret && envSecret.trim().length > 0) {
    return envSecret.trim();
  }
  return crypto
    .createHash("sha256")
    .update(`home-expense-secret:${getAppPin()}`)
    .digest("hex");
}

export function verifyPin(submittedPin: string): boolean {
  const expectedDigest = crypto
    .createHash("sha256")
    .update(getAppPin())
    .digest();
  const submittedDigest = crypto
    .createHash("sha256")
    .update(submittedPin.trim())
    .digest();
  return crypto.timingSafeEqual(expectedDigest, submittedDigest);
}

export function createSessionToken(nowMs: number = Date.now()): string {
  const payload: SessionPayload = {
    iat: nowMs,
    exp: nowMs + SESSION_MAX_AGE_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  nowMs: number = Date.now()
): boolean {
  if (!token || typeof token !== "string") return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) return false;

  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig || providedSig.includes(".")) {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return false;

  try {
    const decoded = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const parsed = JSON.parse(decoded) as Partial<SessionPayload>;
    return typeof parsed.exp === "number" && parsed.exp > nowMs;
  } catch {
    return false;
  }
}

export async function isAuthenticatedSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production" && process.env.HTTPS === "true",
  };
}
