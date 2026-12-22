import crypto from "crypto";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "";
}

function getTokenSecret() {
  return (
    process.env.ADMIN_TOKEN_SECRET ||
    process.env.ADMIN_PASSWORD ||
    ""
  );
}

function timingSafeCompare(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAdminConfigured() {
  return Boolean(getAdminPassword() && getTokenSecret());
}

export function verifyAdminPassword(candidate) {
  const expected = getAdminPassword();
  if (!expected || typeof candidate !== "string") return false;
  return timingSafeCompare(candidate, expected);
}

export function signAdminToken() {
  const secret = getTokenSecret();
  if (!secret) {
    throw new Error("ADMIN_TOKEN_SECRET is not configured");
  }

  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ role: "admin", exp: expiresAt })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return {
    token: `${payload}.${signature}`,
    expiresAt,
  };
}

export function verifyAdminToken(token) {
  const secret = getTokenSecret();
  if (!secret || typeof token !== "string") return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payload, signature] = parts;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!timingSafeCompare(signature, expectedSignature)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    return (
      decoded?.role === "admin" &&
      typeof decoded?.exp === "number" &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export function requireAdmin(req, res, next) {
  if (!isAdminConfigured()) {
    return res.status(503).json({
      error: "ADMIN_PASSWORD belum diatur di server backend",
    });
  }

  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : "";

  if (!token || !verifyAdminToken(token)) {
    return res.status(401).json({
      error: "Sesi admin tidak valid atau sudah berakhir. Silakan login ulang.",
    });
  }

  return next();
}
