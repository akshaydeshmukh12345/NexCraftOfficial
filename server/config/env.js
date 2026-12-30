/**
 * Central environment access.
 *
 * Imports dotenv and exports a validated config object plus assertEnv().
 * Import this module instead of reading process.env directly throughout the
 * server.
 *
 * Required environment variables:
 *   MONGO_URI        MongoDB connection string (required)
 *   JWT_SECRET       JWT signing secret, at least 16 characters (required)
 *
 * Optional environment variables:
 *   NODE_ENV         "development" | "production" (default: "development")
 *   PORT             Server port (default: 5000)
 *   JWT_EXPIRES_IN   JWT expiration (default: "7d")
 *   CLIENT_URL       Comma-separated client origins for CORS
 *                    (default: http://localhost:5173,http://127.0.0.1:5173)
 *   ADMIN_URL        Additional admin origins for CORS
 *   SMTP_HOST        SMTP server host (email delivery)
 *   SMTP_PORT        SMTP server port
 *   SMTP_USER        SMTP username
 *   SMTP_PASS        SMTP password
 *   EMAIL_FROM       Sender email address
 *   ENQUIRY_NOTIFY_TO Notification recipient for enquiries
 */
import "dotenv/config";

const REQUIRED_KEYS = ["MONGO_URI", "JWT_SECRET"];

function trimTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

function parseOrigins(value) {
  return String(value || "")
    .split(",")
    .map((origin) => trimTrailingSlash(origin.trim()))
    .filter(Boolean);
}

export function assertEnv() {
  const missing = REQUIRED_KEYS.filter(
    (key) => !String(process.env[key] || "").trim(),
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. Copy .env.example to .env and fill them in.`,
    );
  }

  const jwtSecret = String(process.env.JWT_SECRET).trim();
  if (jwtSecret.length < 16) {
    throw new Error("JWT_SECRET must be at least 16 characters long.");
  }

  if (process.env.NODE_ENV === "production") {
    if (jwtSecret === "replace-with-a-long-random-secret") {
      throw new Error("JWT_SECRET must not use the placeholder value in production.");
    }
    if (!String(process.env.CLIENT_URL || "").trim()) {
      throw new Error("CLIENT_URL must be explicitly configured in production.");
    }
  }
}

export const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientOrigins: [
    ...new Set([
      ...parseOrigins(
        process.env.CLIENT_URL || "http://localhost:5173,http://127.0.0.1:5173",
      ),
      ...parseOrigins(process.env.ADMIN_URL),
    ]),
  ],
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 0,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.EMAIL_FROM || "",
    notifyTo: process.env.ENQUIRY_NOTIFY_TO || process.env.SMTP_USER || "",
  },
};

export default config;
