// Verifies the dedicated workspace MongoDB connection and model bindings.
// Read-only against the main application database (creative_collective);
// only workspace_metadata is initialized in nexcraft_workspace.
import "dotenv/config";
import "../.dns-bootstrap.cjs";
import mongoose from "mongoose";

import { connectDB, disconnectDB } from "../config/db.js";
import {
  connectWorkspaceDB,
  disconnectWorkspaceDB,
  resolveWorkspaceDatabaseName,
  workspaceConnection,
  WORKSPACE_METADATA_COLLECTION,
} from "../config/workspaceDb.js";
import Client from "../models/Client.js";
import Project from "../models/Project.js";
import TeamMember from "../models/TeamMember.js";
import AdminActivity from "../models/AdminActivity.js";

const workspaceModels = [Client, Project, TeamMember, AdminActivity];

async function main() {
  const expectedWorkspaceDb = resolveWorkspaceDatabaseName();
  const mainDatabaseName = (() => {
    try {
      return decodeURIComponent(new URL(process.env.MONGO_URI).pathname.replace(/^\//, ""));
    } catch {
      return "";
    }
  })();

  await connectDB();
  await connectWorkspaceDB({ ensureMetadata: true });

  const mainPing = await mongoose.connection.db.admin().ping();
  const workspacePing = await workspaceConnection.db.admin().ping();

  const actualWorkspaceDb = workspaceConnection.db.databaseName;
  const mainCollections = (await mongoose.connection.db.listCollections().toArray())
    .map((collection) => collection.name)
    .sort();
  const workspaceCollections = (await workspaceConnection.db.listCollections().toArray())
    .map((collection) => collection.name)
    .sort();

  console.log(`Main connection database: ${mongoose.connection.db.databaseName}`);
  console.log(`Main ping: ${mainPing.ok === 1 ? "ok" : "failed"}`);
  console.log(`Workspace connection database: ${actualWorkspaceDb}`);
  console.log(`Workspace ping: ${workspacePing.ok === 1 ? "ok" : "failed"}`);

  for (const model of workspaceModels) {
    const modelDb = model.db?.db?.databaseName || model.db?.name;
    console.log(`Model ${model.modelName}: ${modelDb}`);
    if (modelDb !== expectedWorkspaceDb) {
      throw new Error(
        `Model ${model.modelName} resolved to ${modelDb}, expected ${expectedWorkspaceDb}`,
      );
    }
  }

  if (actualWorkspaceDb !== expectedWorkspaceDb) {
    throw new Error(
      `Workspace connection is ${actualWorkspaceDb}, expected ${expectedWorkspaceDb}`,
    );
  }
  if (actualWorkspaceDb === mainDatabaseName) {
    throw new Error("Workspace database must not equal the main application database.");
  }
  if (Number(mainPing.ok) !== 1 || Number(workspacePing.ok) !== 1) {
    throw new Error("MongoDB ping failed.");
  }
  if (!workspaceCollections.includes(WORKSPACE_METADATA_COLLECTION)) {
    throw new Error("workspace_metadata collection was not initialized.");
  }

  console.log(`Main collections (read-only check): ${mainCollections.join(", ") || "(none)"}`);
  console.log(`Workspace collections: ${workspaceCollections.join(", ") || "(none)"}`);
  console.log("Workspace database verification passed.");
}

main()
  .catch((error) => {
    console.error("Workspace database verification failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectWorkspaceDB().catch(() => {});
    await disconnectDB().catch(() => {});
  });
