import crypto from "node:crypto";

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf-8");
  const bufB = Buffer.from(b, "utf-8");
  if (bufA.length !== bufB.length) {
    // Still perform constant-time compare against self to avoid length-timing leak
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isCronAuthorized(
  authHeader: string | null,
  secret = process.env.CRON_SECRET,
  nodeEnv = process.env.NODE_ENV
): { authorized: boolean; misconfigured: boolean } {
  const trimmedSecret = (secret || "").trim();
  const isProd = nodeEnv === "production";

  if (!trimmedSecret) {
    // Fail-closed in production when CRON_SECRET is missing; allow in local dev only
    return {
      authorized: !isProd,
      misconfigured: isProd,
    };
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { authorized: false, misconfigured: false };
  }

  const token = authHeader.slice(7).trim();
  return {
    authorized: timingSafeEqualStr(token, trimmedSecret),
    misconfigured: false,
  };
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateBucket>();

/**
 * Simple in-memory fixed-window rate limiter per client key.
 * Cleans expired buckets opportunistically to prevent unbounded growth.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (v.resetAt <= now) buckets.delete(k);
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Validates same-origin browser requests when an Origin header is present
 * (defense-in-depth against cross-site form/AJAX submissions).
 */
export function isSameOriginRequest(
  originHeader: string | null,
  hostHeader: string | null,
  siteUrl: string
): boolean {
  if (!originHeader) return true;
  try {
    const origin = new URL(originHeader);
    if (origin.origin === new URL(siteUrl).origin) {
      return true;
    }
    if (hostHeader && origin.host === hostHeader) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Prevents SSRF against local/private network targets for operator-configured webhooks.
 */
export function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.endsWith(".local") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host === "169.254.169.254"
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Escapes HTML-significant characters and Unicode line separators inside JSON-LD
 * script tags per OWASP XSS Prevention guidelines so untrusted strings cannot break
 * out of `<script type="application/ld+json">`.
 */
export function safeJsonLdStringify(
  data: Record<string, unknown> | Record<string, unknown>[]
): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
