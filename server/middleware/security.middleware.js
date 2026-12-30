/**
 * Security middleware for Express.
 *
 * Exports:
 * - securityHeaders: sets minimal, dependency-free security headers
 *   (X-Content-Type-Options, X-Frame-Options, Referrer-Policy, etc.,
 *   plus HSTS in production).
 * - requestContext: assigns a unique request ID to each request (from
 *   X-Request-Id header or a generated UUID) and echoes it in the
 *   X-Request-Id response header for log correlation.
 */
import { randomUUID } from "node:crypto";
export function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; frame-ancestors 'none'",
  );
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()",
  );

  if (req.path.startsWith("/api/admin")) {
    res.setHeader("Cache-Control", "no-store");
  }

  if (process.env.NODE_ENV === "production") {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=15552000; includeSubDomains",
    );
  }

  next();
}

// Correlates client reports with server logs.
export function requestContext(req, res, next) {
  const incoming = req.headers["x-request-id"];
  req.id =
    typeof incoming === "string" && incoming.trim()
      ? incoming.trim().slice(0, 100)
      : randomUUID();

  res.setHeader("X-Request-Id", req.id);
  next();
}
