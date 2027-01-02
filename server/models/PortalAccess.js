import { Schema } from "mongoose";
import { workspaceConnection } from "../config/workspaceDb.js";

// One replaceable grant per project. No raw code or session token is persisted.
const schema = new Schema({
  _id: { type: Schema.Types.ObjectId, ref: "Project" },
  client: { type: Schema.Types.ObjectId, ref: "Client", required: true },
  email: { type: String, required: true },
  digest: { type: String, required: true, index: true },
  kind: { type: String, enum: ["code", "session"], required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default workspaceConnection.models.PortalAccess ||
  workspaceConnection.model("PortalAccess", schema);
