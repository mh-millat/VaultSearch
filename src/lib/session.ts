import { createHmac, timingSafeEqual } from "node:crypto";

export type SessionRole = "ADMIN" | "MANAGER" | "VIEWER";

export interface DemoSession {
  role: SessionRole;
  userId: string;
  workspaceId: string;
  expiresAt: number;
}

const COOKIE_NAME = "vaultsearch_session";

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not configured");
  return value;
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionCookie(session: Omit<DemoSession, "expiresAt">) {
  const value: DemoSession = {
    ...session,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  };
  const payload = Buffer.from(JSON.stringify(value)).toString("base64url");
  const signature = sign(payload);
  return `${COOKIE_NAME}=${payload}.${signature}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`;
}

export function parseSessionCookie(cookieHeader: string | null): DemoSession | null {
  if (!cookieHeader) return null;
  const cookie = cookieHeader
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${COOKIE_NAME}=`));
  if (!cookie) return null;

  const raw = cookie.slice(COOKIE_NAME.length + 1);
  const separator = raw.lastIndexOf(".");
  if (separator < 1) return null;
  const payload = raw.slice(0, separator);
  const signature = raw.slice(separator + 1);

  const expected = sign(payload);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const value = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as DemoSession;
    if (value.expiresAt < Date.now()) return null;
    if (!["ADMIN", "MANAGER", "VIEWER"].includes(value.role)) return null;
    if (!value.userId || !value.workspaceId) return null;
    return value;
  } catch {
    return null;
  }
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
