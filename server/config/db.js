import dnsBootstrap from "../.dns-bootstrap.cjs";
import mongoose from "mongoose";

const MAX_CONNECT_ATTEMPTS = 3;
const RETRY_DELAY_MS = 2000;
let listenersAttached = false;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected.");
  });

  mongoose.connection.on("reconnected", () => {
    console.log(`MongoDB reconnected: ${mongoose.connection.host}`);
  });
}

export async function connectDB() {
  const uri = String(process.env.MONGO_URI || "").trim();

  if (!uri) {
    throw new Error(
      "MONGO_URI is missing. Add it to server/.env before starting the server.",
    );
  }

  mongoose.set("strictQuery", true);
  attachConnectionListeners();

  const isSrv = uri.toLowerCase().startsWith("mongodb+srv://");
  const parsedMaxPool = Number.parseInt(process.env.MONGO_MAX_POOL_SIZE, 10);
  const parsedMinPool = Number.parseInt(process.env.MONGO_MIN_POOL_SIZE, 10);
  const maxPoolSize =
    Number.isInteger(parsedMaxPool) && parsedMaxPool > 0 ? parsedMaxPool : 20;
  const minPoolSize =
    Number.isInteger(parsedMinPool) && parsedMinPool >= 0
      ? Math.min(parsedMinPool, maxPoolSize)
      : 2;
  const options = {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize,
    minPoolSize,
    autoCreate: process.env.SAFE_STARTUP_DIAGNOSTICS !== "1",
    autoIndex: process.env.SAFE_STARTUP_DIAGNOSTICS !== "1",
    ...(isSrv ? dnsBootstrap.mongoNetworkOptions : {}),
  };

  let lastError;
  for (let attempt = 1; attempt <= MAX_CONNECT_ATTEMPTS; attempt += 1) {
    try {
      await mongoose.connect(uri, options);
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
      return mongoose.connection;
    } catch (error) {
      lastError = error;
      if (attempt < MAX_CONNECT_ATTEMPTS) {
        console.warn(
          `MongoDB connection attempt ${attempt}/${MAX_CONNECT_ATTEMPTS} failed (${error.message}). Retrying in ${RETRY_DELAY_MS / 1000}s...`,
        );
        await wait(RETRY_DELAY_MS);
      }
    }
  }

  throw new Error(
    `Unable to connect to MongoDB after ${MAX_CONNECT_ATTEMPTS} attempts: ${lastError?.message || "Unknown error"}`,
  );
}

export async function disconnectDB() {
  await mongoose.disconnect();
}

export default connectDB;
