import { NextRequest, NextResponse } from "next/server";
import {
  addSubscriber,
  ReadOnlyStorageError,
  removeSubscriber,
} from "@/lib/store";
import {
  checkRateLimit,
  isSafeWebhookUrl,
  isSameOriginRequest,
} from "@/lib/security";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4096;
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "unknown";
}

function sanitizeSource(raw?: string): string {
  if (!raw || typeof raw !== "string") return "website";
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 64);
  return cleaned || "website";
}

async function parseJsonPayload(
  req: NextRequest
): Promise<{ data?: Record<string, unknown>; error?: NextResponse }> {
  if (
    !isSameOriginRequest(
      req.headers.get("origin"),
      req.headers.get("host"),
      SITE_CONFIG.url
    )
  ) {
    return {
      error: NextResponse.json({ error: "Forbidden cross-origin request." }, { status: 403 }),
    };
  }

  const contentType = req.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      error: NextResponse.json(
        { error: "Content-Type must be application/json." },
        { status: 415 }
      ),
    };
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return {
      error: NextResponse.json({ error: "Payload too large." }, { status: 413 }),
    };
  }

  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    return {
      error: NextResponse.json({ error: "Invalid request body." }, { status: 400 }),
    };
  }

  if (Buffer.byteLength(rawText, "utf-8") > MAX_BODY_BYTES) {
    return {
      error: NextResponse.json({ error: "Payload too large." }, { status: 413 }),
    };
  }

  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        error: NextResponse.json({ error: "Invalid JSON object." }, { status: 400 }),
      };
    }
    return { data: parsed as Record<string, unknown> };
  } catch {
    return {
      error: NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 }),
    };
  }
}

async function forwardToWebhook(
  webhookUrl: string,
  email: string,
  source: string
): Promise<boolean> {
  if (!isSafeWebhookUrl(webhookUrl)) {
    return false;
  }
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        source,
        subscribedAt: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`newsletter:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many subscription requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  const parsed = await parseJsonPayload(req);
  if (parsed.error) return parsed.error;
  const body = parsed.data!;

  // Honeypot trap: bots filling hidden `website` field receive silent 200 without storing
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      alreadySubscribed: false,
      message:
        "Subscribed! You will receive weekly AI, GPU, and domain price-drop alerts.",
    });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const source = sanitizeSource(
    typeof body.source === "string" ? body.source : undefined
  );
  const webhookUrl = process.env.NEWSLETTER_WEBHOOK_URL?.trim();

  try {
    const result = await addSubscriber(email, source);
    if (webhookUrl && !result.alreadySubscribed) {
      await forwardToWebhook(webhookUrl, email.toLowerCase(), source);
    }
    return NextResponse.json({
      ok: true,
      alreadySubscribed: result.alreadySubscribed,
      message: result.alreadySubscribed
        ? "You are already subscribed to StackCost weekly price-drop alerts."
        : "Subscribed! You will receive weekly AI, GPU, and domain price-drop alerts.",
    });
  } catch (err) {
    if (err instanceof ReadOnlyStorageError && webhookUrl) {
      const delivered = await forwardToWebhook(
        webhookUrl,
        email.toLowerCase(),
        source
      );
      if (delivered) {
        return NextResponse.json({
          ok: true,
          alreadySubscribed: false,
          message:
            "Subscribed! You will receive weekly AI, GPU, and domain price-drop alerts.",
        });
      }
    }

    if (err instanceof ReadOnlyStorageError) {
      return NextResponse.json(
        {
          error:
            "Subscription storage is temporarily unavailable. Please email editorial@stackcost.io to join the digest.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Unable to save subscription right now. Please try again." },
      { status: 500 }
    );
  }
}

/**
 * GDPR / CCPA self-service erasure endpoint.
 * Always returns the same neutral message to prevent email-existence enumeration.
 */
export async function DELETE(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`newsletter-del:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  const parsed = await parseJsonPayload(req);
  if (parsed.error) return parsed.error;
  const body = parsed.data!;

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  try {
    await removeSubscriber(email);
    return NextResponse.json({
      ok: true,
      message:
        "If that address was subscribed, it has been removed from StackCost alerts.",
    });
  } catch (err) {
    if (err instanceof ReadOnlyStorageError) {
      return NextResponse.json(
        {
          error:
            "Automated removal is unavailable on read-only storage; email editorial@stackcost.io for deletion.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Unable to process removal request right now." },
      { status: 500 }
    );
  }
}
