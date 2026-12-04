/**
 * backend/src/middleware/auth.js
 *
 * Verifies Supabase JWT tokens from the Authorization: Bearer <token> header.
 * Supports both asymmetric JWKS signing keys (ES256/RS256 via SUPABASE_URL)
 * and legacy symmetric HS256 tokens (via SUPABASE_JWT_SECRET).
 */

import { createPublicKey } from "node:crypto";
import jwt from "jsonwebtoken";

const ASYMMETRIC_ALGS = new Set(["ES256", "RS256"]);
const JWKS_CACHE_TTL_MS = 10 * 60 * 1000;
const JWKS_REFRESH_COOLDOWN_MS = 30 * 1000;

let jwksCache = { url: "", keysByKid: new Map(), expiresAt: 0, lastFetchedAt: 0 };

function configError(message) {
  const err = new Error(message);
  err.isConfigError = true;
  return err;
}

async function fetchJwks(force = false) {
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  if (!supabaseUrl) {
    throw configError("SUPABASE_URL is not set");
  }

  const now = Date.now();
  const sameUrl = jwksCache.url === supabaseUrl;
  if (!force && sameUrl && jwksCache.expiresAt > now && jwksCache.keysByKid.size > 0) {
    return jwksCache.keysByKid;
  }
  if (force && sameUrl && now - jwksCache.lastFetchedAt < JWKS_REFRESH_COOLDOWN_MS && jwksCache.keysByKid.size > 0) {
    return jwksCache.keysByKid;
  }

  const res = await fetch(`${supabaseUrl}/auth/v1/.well-known/jwks.json`);
  if (!res.ok) {
    throw new Error(`Failed to fetch JWKS (${res.status})`);
  }

  const body = await res.json();
  const keysByKid = new Map();
  for (const jwk of body?.keys ?? []) {
    if (jwk.kid) {
      keysByKid.set(jwk.kid, createPublicKey({ key: jwk, format: "jwk" }));
    }
  }

  jwksCache = {
    url: supabaseUrl,
    keysByKid,
    expiresAt: now + JWKS_CACHE_TTL_MS,
    lastFetchedAt: now,
  };
  return keysByKid;
}

async function getAsymmetricKey(kid) {
  let keysByKid = await fetchJwks(false);
  let key = kid ? keysByKid.get(kid) : keysByKid.size === 1 ? keysByKid.values().next().value : undefined;
  if (!key && kid) {
    keysByKid = await fetchJwks(true);
    key = keysByKid.get(kid);
  }
  if (!key) {
    throw new Error("Unknown signing key (kid)");
  }
  return key;
}

async function verifySupabaseToken(token) {
  const decodedHeader = jwt.decode(token, { complete: true });
  const alg = decodedHeader?.header?.alg;

  if (alg === "HS256") {
    const secret = process.env.SUPABASE_JWT_SECRET;
    if (!secret) {
      throw configError("SUPABASE_JWT_SECRET is not set");
    }
    return jwt.verify(token, secret, { algorithms: ["HS256"] });
  }

  if (ASYMMETRIC_ALGS.has(alg)) {
    const publicKey = await getAsymmetricKey(decodedHeader.header.kid);
    return jwt.verify(token, publicKey, { algorithms: [alg] });
  }

  throw new Error(`Unsupported JWT algorithm: ${alg ?? "unknown"}`);
}

/**
 * requireAuth middleware — attaches the decoded token to req.user.
 * req.user.sub = Supabase user UUID (string)
 * req.user.email = user's email
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: missing token" });
  }

  const token = authHeader.replace("Bearer ", "").trim();

  if (!token) {
    return res.status(401).json({ error: "Unauthorized: empty token" });
  }

  try {
    const decoded = await verifySupabaseToken(token);
    req.user = decoded; // { sub: uuid, email, role, exp, ... }
    next();
  } catch (err) {
    if (err.isConfigError) {
      console.error("[auth middleware]", err.message);
      return res.status(500).json({ error: "Server misconfiguration" });
    }
    console.warn("[auth middleware] Invalid token:", err.message);
    return res.status(401).json({ error: "Unauthorized: invalid or expired token" });
  }
}

/**
 * requireAdmin — use AFTER requireAuth. Admin = app_metadata.role === "admin" in the JWT.
 * app_metadata can only be changed with the service key / dashboard, never by the user.
 */
export function requireAdmin(req, res, next) {
  if (req.user?.app_metadata?.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: admin only" });
  }
  next();
}
