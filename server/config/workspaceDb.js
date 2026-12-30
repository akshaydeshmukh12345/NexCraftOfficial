// Dedicated MongoDB connection for the NexCraft admin workspace.
//
// The rest of the application keeps using the default mongoose connection
// (creative_collective). Only Client, Project, TeamMember and AdminActivity
// are bound to this connection, so unrelated collections are never moved.
import dnsBootstrap from "../.dns-bootstrap.cjs";
import mongoose from "mongoose";

export const DEFAULT_WORKSPACE_DB_NAME = "nexcraft_workspace";
export const WORKSPACE_METADATA_COLLECTION = "workspace_metadata";

const PROTECTED_DATABASES = new Set(["admin", "local", "config"]);
const WORKSPACE_DB_PATTERN = /^nexcraft_workspace(_[a-z0-9_]+)?$/;

export const workspaceConnection = mongoose.createConnection();

function databaseNameFromUri(uri) {
  if (!uri) return "";
  try {
    const parsed = new URL(uri);
    return decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  } catch {
    return "";
  }
}

export function getPrimaryDatabaseName(env = process.env) {
  return databaseNameFromUri(String(env.MONGO_URI || "").trim());
}

// Test runs must always use a dedicated *_test database, and development can
// never be pointed at an unrelated/production database by a stray env value.
export function resolveWorkspaceDatabaseName(env = process.env) {
  const isTest = env.NODE_ENV === "test";
  const configured = String(env.WORKSPACE_MONGO_DB_NAME || "").trim();
  const name = configured || (isTest ? `${DEFAULT_WORKSPACE_DB_NAME}_test` : DEFAULT_WORKSPACE_DB_NAME);

  if (!WORKSPACE_DB_PATTERN.test(name)) {
    throw new Error(
      `Workspace database name "${name}" is not allowed. Use nexcraft_workspace or a nexcraft_workspace_* environment name.`,
    );
  }

  if (isTest && !name.endsWith("_test")) {
    throw new Error("Test environment must use a workspace database ending in _test.");
  }

  if (PROTECTED_DATABASES.has(name)) {
    throw new Error(`Refusing to use protected MongoDB database "${name}" for the workspace.`);
  }

  const primaryName = getPrimaryDatabaseName(env);
  if (primaryName && primaryName === name) {
    throw new Error("Workspace database must be separate from the main application database.");
  }

  return name;
}

// Reuses the existing MongoDB server/cluster, credentials and query options
// from MONGO_URI (or an explicit WORKSPACE_MONGO_URI) while swapping only the
// database name. Credentials are never logged or hardcoded.
export function buildWorkspaceMongoUri(env = process.env) {
  const dbName = resolveWorkspaceDatabaseName(env);
  const baseUri = String(env.WORKSPACE_MONGO_URI || env.MONGO_URI || "").trim();

  if (!baseUri) {
    throw new Error(
      "MONGO_URI is missing. Add it to NC/server/.env before starting the server.",
    );
  }

  // String-based path replacement keeps credentials, replica-set hosts and
  // every query option exactly as provided in MONGO_URI.
  const schemeMatch = baseUri.match(/^(mongodb(?:\+srv)?:\/\/)/i);
  if (!schemeMatch) {
    throw new Error("MONGO_URI must use mongodb:// or mongodb+srv://");
  }

  const scheme = schemeMatch[1];
  const rest = baseUri.slice(scheme.length);
  const queryIndex = rest.indexOf("?");
  const authorityAndPath = queryIndex === -1 ? rest : rest.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : rest.slice(queryIndex);
  const slashIndex = authorityAndPath.indexOf("/");
  const authority = slashIndex === -1 ? authorityAndPath : authorityAndPath.slice(0, slashIndex);

  if (!authority) {
    throw new Error("MONGO_URI is not a valid MongoDB connection string.");
  }

  return { uri: `${scheme}${authority}/${encodeURIComponent(dbName)}${query}`, dbName };
}

export async function ensureWorkspaceMetadata() {
  if (!workspaceConnection.db) {
    throw new Error("Workspace database is not connected.");
  }

  const db = workspaceConnection.db;
  const existing = await db
    .listCollections({ name: WORKSPACE_METADATA_COLLECTION }, { nameOnly: true })
    .toArray();

  if (existing.length === 0) {
    await db.createCollection(WORKSPACE_METADATA_COLLECTION);
  }

  await db.collection(WORKSPACE_METADATA_COLLECTION).updateOne(
    { _id: "workspace" },
    {
      $setOnInsert: {
        schemaVersion: 1,
        initializedAt: new Date(),
      },
    },
    { upsert: true },
  );
}

let workspaceListenersAttached = false;

function attachWorkspaceListeners() {
  if (workspaceListenersAttached) return;
  workspaceListenersAttached = true;

  workspaceConnection.on("error", (error) => {
    console.error("Workspace MongoDB connection error:", error.message);
  });

  workspaceConnection.on("disconnected", () => {
    console.warn("Workspace MongoDB disconnected.");
  });

  workspaceConnection.on("reconnected", () => {
    console.log(
      `Workspace MongoDB reconnected: ${workspaceConnection.host}/${workspaceConnection.db?.databaseName || ""}`,
    );
  });
}

export async function connectWorkspaceDB({ ensureMetadata = false } = {}) {
  if (workspaceConnection.readyState !== 1) {
    const { uri, dbName } = buildWorkspaceMongoUri();
    const isSrv = uri.toLowerCase().startsWith("mongodb+srv://");

    mongoose.set("strictQuery", true);
    attachWorkspaceListeners();

    const maxAttempts = 3;
    const parsedMaxPool = Number.parseInt(process.env.MONGO_MAX_POOL_SIZE, 10);
    const parsedMinPool = Number.parseInt(process.env.MONGO_MIN_POOL_SIZE, 10);
    const maxPoolSize =
      Number.isInteger(parsedMaxPool) && parsedMaxPool > 0 ? parsedMaxPool : 20;
    const minPoolSize =
      Number.isInteger(parsedMinPool) && parsedMinPool >= 0
        ? Math.min(parsedMinPool, maxPoolSize)
        : 2;
    let lastError;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await workspaceConnection.openUri(uri, {
          serverSelectionTimeoutMS: 10000,
          connectTimeoutMS: 10000,
          socketTimeoutMS: 45000,
          maxPoolSize,
          minPoolSize,
          autoCreate: process.env.SAFE_STARTUP_DIAGNOSTICS !== "1",
          autoIndex: process.env.SAFE_STARTUP_DIAGNOSTICS !== "1",
          ...(isSrv ? dnsBootstrap.mongoNetworkOptions : {}),
        });
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        if (attempt < maxAttempts) {
          console.warn(
            `Workspace MongoDB attempt ${attempt}/${maxAttempts} failed (${error.message}). Retrying in 2s...`,
          );
          await new Promise((resolve) => setTimeout(resolve, 2000));
        }
      }
    }

    if (lastError) {
      throw new Error(
        `Unable to connect to Workspace MongoDB after ${maxAttempts} attempts: ${lastError.message}`,
      );
    }

    const ping = await workspaceConnection.db.admin().ping();
    if (Number(ping?.ok) !== 1) {
      throw new Error("MongoDB workspace ping failed.");
    }

    if (workspaceConnection.db.databaseName !== dbName) {
      throw new Error(
        `Workspace connected to "${workspaceConnection.db.databaseName}" but expected "${dbName}".`,
      );
    }

    console.log(
      `MongoDB workspace connected: ${workspaceConnection.host}/${workspaceConnection.db.databaseName}`,
    );
  }

  if (ensureMetadata) {
    await ensureWorkspaceMetadata();
  }

  return workspaceConnection;
}

export async function disconnectWorkspaceDB() {
  if (workspaceConnection.readyState !== 0) {
    await workspaceConnection.close();
  }
}

export default connectWorkspaceDB;
