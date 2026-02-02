import { NextRequest } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";

function getBearerToken(req: NextRequest): string | null {
  const header = req.headers.get("authorization") ?? req.headers.get("Authorization");
  if (!header) return null;
  const m = header.match(/^Bearer\s+(.+)$/i);
  return m?.[1] ?? null;
}

function parseAllowlist(): Set<string> {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

export type AdminIdentity = {
  uid: string;
  email: string;
};

export async function requireAdmin(
  req: NextRequest
): Promise<
  | { ok: true; admin: AdminIdentity }
  | { ok: false; response: Response }
> {
  const token = getBearerToken(req);
  if (!token) {
    return {
      ok: false,
      response: Response.json(
        { ok: false, error: { code: "UNAUTHORIZED", message: "Missing token" } },
        { status: 401 }
      ),
    };
  }

  try {
    const decoded = await adminAuth().verifyIdToken(token);
    let email = (decoded.email ?? "").toLowerCase();

    // Some tokens may omit email; fall back to user record lookup.
    if (!email) {
      try {
        const user = await adminAuth().getUser(decoded.uid);
        email = (user.email ?? "").toLowerCase();
      } catch {
        // ignore
      }
    }

    if (!email) {
      return {
        ok: false,
        response: Response.json(
          { ok: false, error: { code: "FORBIDDEN", message: "No email" } },
          { status: 403 }
        ),
      };
    }

    const allowlist = parseAllowlist();

    // If ADMIN_EMAILS is configured, enforce it. If not configured, allow (useful for local dev).
    if (allowlist.size > 0 && !allowlist.has(email)) {
      return {
        ok: false,
        response: Response.json(
          { ok: false, error: { code: "FORBIDDEN", message: "Not allowed" } },
          { status: 403 }
        ),
      };
    }

    return { ok: true, admin: { uid: decoded.uid, email } };
  } catch {
    return {
      ok: false,
      response: Response.json(
        { ok: false, error: { code: "UNAUTHORIZED", message: "Invalid token" } },
        { status: 401 }
      ),
    };
  }
}

