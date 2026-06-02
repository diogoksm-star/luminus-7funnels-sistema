// Autenticação simples por cookie assinado (HMAC-SHA256, Web Crypto).
// Edge-compatible — usada tanto no middleware quanto em server actions.
// Credenciais e segredo vêm de env; há defaults só para desenvolvimento local.

export const SESSION_COOKIE = "luminus_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 dias

const enc = new TextEncoder();

function b64urlEncode(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function getSecret(): string {
  return process.env.AUTH_SECRET ?? "luminus-dev-secret-change-in-production";
}

async function hmac(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return b64urlEncode(new Uint8Array(sig));
}

// Comparação em tempo constante para evitar timing attacks.
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function validateCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.AUTH_USERNAME ?? "equipe";
  const expectedPass = process.env.AUTH_PASSWORD ?? "luminus";
  return (
    timingSafeEqual(username, expectedUser) &&
    timingSafeEqual(password, expectedPass)
  );
}

// Token = base64url(JSON{user,exp}).assinatura
export async function createSession(username: string): Promise<string> {
  const payload = {
    user: username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = b64urlEncode(enc.encode(JSON.stringify(payload)));
  const sig = await hmac(body);
  return `${body}.${sig}`;
}

export async function verifySession(
  token: string | undefined,
): Promise<{ user: string } | null> {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot < 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);

  const expected = await hmac(body);
  if (!timingSafeEqual(sig, expected)) return null;

  try {
    const json = JSON.parse(new TextDecoder().decode(b64urlDecode(body)));
    if (typeof json.exp !== "number" || json.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return { user: String(json.user) };
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
