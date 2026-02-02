import { NextRequest } from "next/server";
import crypto from "crypto";
import { adminDb } from "@/lib/firebase/admin";
import { rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

function getIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid JSON" } },
      { status: 400 }
    );
  }

  const b = body as Record<string, unknown>;
  const name = String(b.name ?? "").trim();
  const email = String(b.email ?? "").trim();
  const subject = String(b.subject ?? "").trim();
  const message = String(b.message ?? "").trim();
  const honeypot = String(b.website ?? "").trim(); // hidden field

  if (!name || !email || !message) {
    return Response.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "name, email, message are required",
        },
      },
      { status: 400 }
    );
  }

  const ip = getIp(req);
  const ipHash = sha256(ip);

  const rl = rateLimit(`contact:${ipHash}`, { windowMs: 60_000, max: 3 });
  if (!rl.ok) {
    return Response.json(
      {
        ok: false,
        error: { code: "TOO_MANY_REQUESTS", message: "Too many requests" },
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  // Honeypot filled => treat as spam, return ok but don't store.
  if (honeypot) {
    return Response.json({ ok: true, data: { id: "spam" } }, { status: 201 });
  }

  const ref = await adminDb().collection("contactMessages").add({
    name,
    email,
    subject,
    message,
    status: "new",
    createdAt: new Date(),
    ipHash,
    userAgent: req.headers.get("user-agent") ?? "",
  });

  return Response.json({ ok: true, data: { id: ref.id } }, { status: 201 });
}

