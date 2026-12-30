// Express API entry point: validates env, connects the database and starts the server.
import "dotenv/config";

import http from "node:http";
import net from "node:net";
import mongoose from "mongoose";

import app from "./app.js";
import { assertEnv, config } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { connectWorkspaceDB, disconnectWorkspaceDB } from "./config/workspaceDb.js";
import { verifyEmailTransport } from "./services/email.service.js";

let server;
let shuttingDown = false;

function probeHealth(port) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const request = http.get(
      { host: "127.0.0.1", port, path: "/api/health", timeout: 1500, agent: false },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          body += chunk;
          if (body.length > 4096) {
            finish({ state: "occupied-unhealthy" });
            request.destroy();
          }
        });
        response.on("end", () => {
          if (response.statusCode !== 200) {
            return finish({ state: "occupied-unhealthy" });
          }
          try {
            const payload = JSON.parse(body);
            const isNexCraftHealth =
              payload?.success === true &&
              typeof payload?.message === "string" &&
              payload.message.includes("Server is healthy");
            finish({
              state: isNexCraftHealth ? "nexcraft-running" : "occupied-unhealthy",
            });
          } catch {
            finish({ state: "occupied-unhealthy" });
          }
        });
      },
    );

    request.on("timeout", () => {
      finish({ state: "occupied-unhealthy" });
      request.destroy();
    });
    request.on("error", (error) => {
      if (error?.code === "ECONNREFUSED") {
        return finish({ state: "free" });
      }
      finish({ state: "unknown" });
    });
  });
}

function isTcpPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port });
    let settled = false;
    const finish = (open) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(800);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(true));
    socket.once("error", (error) => finish(error?.code !== "ECONNREFUSED"));
  });
}

async function inspectPort(port) {
  const health = await probeHealth(port);
  if (health.state === "free" || health.state === "nexcraft-running") {
    return health.state;
  }
  if (await isTcpPortOpen(port)) {
    return "occupied-unhealthy";
  }
  return "free";
}

async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received, shutting down gracefully.`);

  if (server?.listening) {
    const closed = new Promise((resolve) => server.close(resolve));
    if (typeof server.closeAllConnections === "function") {
      server.closeAllConnections();
    }
    await closed;
  }

  await disconnectWorkspaceDB().catch((error) => {
    console.error("Workspace MongoDB disconnect error:", error.message);
  });
  await mongoose.disconnect().catch((error) => {
    console.error("MongoDB disconnect error:", error.message);
  });
  process.exit(exitCode);
}

async function start() {
  assertEnv();
  const port = config.port;
  const portState = await inspectPort(port);

  if (portState === "nexcraft-running") {
    console.log(
      `NexCraftEra backend is already running on port ${port}; skipping duplicate start.`,
    );
    process.exit(0);
  }
  if (portState === "occupied-unhealthy") {
    console.error(
      `Port ${port} is already in use by another process. NexCraftEra backend was not started.`,
    );
    process.exit(1);
  }

  const safeDiagnostics = process.env.SAFE_STARTUP_DIAGNOSTICS === "1";

  // Diagnostics connect without allowing Mongoose to create collections or
  // indexes. They also skip the explicit workspace metadata write and SMTP
  // network verification, so npm run dev can be checked without DB mutations.
  if (safeDiagnostics) {
    mongoose.set("autoCreate", false);
    mongoose.set("autoIndex", false);
  }

  await connectDB();
  await connectWorkspaceDB({ ensureMetadata: !safeDiagnostics });

  if (!safeDiagnostics) {
    const emailStatus = await verifyEmailTransport();
    if (!emailStatus.configured || !emailStatus.verified) {
      console.warn(`Email delivery unavailable: ${emailStatus.message}`);
    } else {
      console.log("SMTP connection verified.");
    }
  } else {
    console.log("Safe startup diagnostics enabled; DB initialization and SMTP verification skipped.");
  }

  server = app.listen(port, () => {
    console.log(`NexCraftEra server running on port ${port}`);
  });

  server.on("error", (error) => {
    if (error?.code === "EADDRINUSE") {
      console.error(
        `Port ${port} is already in use; NexCraftEra backend is not starting a duplicate instance.`,
      );
      shutdown("EADDRINUSE", 1).catch(() => process.exit(1));
      return;
    }
    console.error("NexCraftEra server error:", error.message);
    shutdown("server error", 1).catch(() => process.exit(1));
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  shutdown("uncaughtException", 1).catch(() => process.exit(1));
});

start().catch((error) => {
  console.error("Failed to start the NexCraftEra server:", error.message);
  process.exit(1);
});
