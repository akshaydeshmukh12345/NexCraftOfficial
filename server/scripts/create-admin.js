// One-time first Owner bootstrap CLI.
// Usage: npm run create-admin
// Prompts for full name, email and a hidden password. It refuses to run if an
// Owner/Super Admin account already exists, and never accepts passwords as CLI
// arguments or environment variables.
import "dotenv/config";
import dnsBootstrap from "../.dns-bootstrap.cjs";

import readline from "node:readline";
import mongoose from "mongoose";

import Admin from "../models/Admin.js";
import AdminBootstrapLock from "../models/AdminBootstrapLock.js";
import {
  bootstrapFirstOwner,
  firstOwnerExists,
} from "../services/owner-bootstrap.service.js";

function ask(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

function askHidden(question) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    return Promise.reject(
      new Error("Interactive terminal required. Run this command directly in a terminal; passwords are not accepted via arguments, pipes, or environment variables."),
    );
  }

  return new Promise((resolve, reject) => {
    const input = process.stdin;
    const output = process.stdout;
    const wasRaw = Boolean(input.isRaw);
    let value = "";

    output.write(question);

    const cleanup = () => {
      input.removeListener("data", onData);
      input.removeListener("end", onEnd);
      input.setRawMode(wasRaw);
      input.pause();
      input.setEncoding("utf8");
    };

    const finish = (callback, result) => {
      cleanup();
      callback(result);
    };

    const onEnd = () => finish(reject, new Error("Bootstrap cancelled: input closed."));

    function onData(chunk) {
      for (const character of String(chunk)) {
        if (character === "\u0003") {
          output.write("\n");
          finish(reject, new Error("Bootstrap cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          output.write("\n");
          finish(resolve, value);
          return;
        }
        if (character === "\u007f" || character === "\b") {
          if (value.length > 0) value = value.slice(0, -1);
          continue;
        }
        if (character >= " ") value += character;
      }
    }

    input.resume();
    input.setRawMode(true);
    input.setEncoding("utf8");
    input.on("data", onData);
    input.on("end", onEnd);
  });
}

async function run() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Configure server/.env before running bootstrap.");
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("Run this command in an interactive terminal. Passwords are never accepted via arguments, pipes, or environment variables.");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    autoIndex: false,
    autoCreate: false,
    serverSelectionTimeoutMS: 10000,
    ...dnsBootstrap.mongoNetworkOptions,
  });

  if (await firstOwnerExists(Admin)) {
    throw new Error("An Owner/Super Admin account already exists. First-owner bootstrap is disabled.");
  }

  const name = await ask("Owner full name: ");
  const email = await ask("Owner email: ");
  const password = await askHidden("Owner password (hidden): ");
  const confirmation = await askHidden("Confirm password (hidden): ");

  if (password !== confirmation) {
    throw new Error("Passwords do not match.");
  }

  const owner = await bootstrapFirstOwner({
    AdminModel: Admin,
    LockModel: AdminBootstrapLock,
    name,
    email,
    password,
  });

  console.log(`First Owner created: ${owner.email} (${owner.role}, ${owner.status}). Sign in with email and password.`);
}

run()
  .catch((error) => {
    console.error(`Bootstrap failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect().catch(() => {});
    }
  });
