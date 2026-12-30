// Admin workspace state mirrors the persistent server records and keeps
// unrelated drafts, preferences and in-progress UI data in browser storage.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { adminApi } from "./api";

const STORAGE_KEY = "nexcraft_admin_workspace_v1";

function uid(prefix = "id") {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function localRecordId(prefix) {
  return uid(prefix);
}

const EMPTY_WORKSPACE = {
  projects: [],
  clients: [],
  team: [],
  enquiryMeta: {},
  enquiryEdits: {},
  portfolioMeta: {},
  testimonialMeta: {},
  serviceDrafts: [],
  audits: [],
  brief: null,
  settings: {
    profile: { name: "", title: "", phone: "" },
    preferences: { theme: "light", density: "comfortable" },
    notifications: {
      newEnquiry: true,
      followUp: true,
      contentApproval: true,
      weeklyDigest: false,
    },
    website: {
      siteName: "NexCraft",
      supportEmail: "supportnexcraft@gmail.com",
      bookingUrl: "",
      maintenanceMode: false,
    },
    permissions: null,
  },
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function mergeStored(stored) {
  const base = clone(EMPTY_WORKSPACE);
  if (!stored || typeof stored !== "object") return base;

  return {
    ...base,
    ...stored,
    settings: {
      ...base.settings,
      ...(stored.settings || {}),
      profile: { ...base.settings.profile, ...(stored.settings?.profile || {}) },
      preferences: {
        ...base.settings.preferences,
        ...(stored.settings?.preferences || {}),
      },
      notifications: {
        ...base.settings.notifications,
        ...(stored.settings?.notifications || {}),
      },
      website: {
        ...base.settings.website,
        ...(stored.settings?.website || {}),
      },
    },
  };
}

function loadWorkspace() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? mergeStored(JSON.parse(raw)) : clone(EMPTY_WORKSPACE);
  } catch {
    return clone(EMPTY_WORKSPACE);
  }
}

function activity(text, type = "update") {
  return { id: uid("act"), text, type, at: new Date().toISOString() };
}

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [workspace, setWorkspace] = useState(loadWorkspace);
  const [syncStatus, setSyncStatus] = useState("idle");
  const [syncError, setSyncError] = useState("");
  const [syncRevision, setSyncRevision] = useState(0);
  const syncSequence = useRef(0);
  const workspaceRef = useRef(workspace);
  workspaceRef.current = workspace;

  useEffect(() => {
    let active = true;
    const sequence = ++syncSequence.current;
    const sync = async () => {
      if (!localStorage.getItem("nexcraft_admin_token")) {
        setSyncStatus("idle");
        return;
      }

      const legacy = workspaceRef.current || loadWorkspace();
      const hasLegacyRecords = ["team", "clients", "projects"].some(
        (key) => (legacy[key] || []).length > 0,
      );

      // Server lists are loaded per screen. Startup only imports browser
      // records that have not reached the server yet (and retries failures).
      if (!hasLegacyRecords) {
        setSyncStatus("ready");
        setSyncError("");
        return;
      }

      setSyncStatus("loading");
      setSyncError("");
      const migrationIssues = [];
      const imported = { team: new Set(), clients: new Set(), projects: new Set() };
      try {
        // Team and clients first so project references resolve on import.
        for (const [key, create] of [
          ["team", adminApi.createTeamMember],
          ["clients", adminApi.createClient],
          ["projects", adminApi.createProject],
        ]) {
          for (const item of legacy[key] || []) {
            try {
              await create({ ...item, legacyId: item.id });
              imported[key].add(item.id);
            } catch (error) {
              // A stale browser token is cleared by the API client. Keep every
              // local record untouched and wait for the next successful sign-in
              // before retrying the import instead of showing an error banner.
              if (error.status === 401) throw error;
              migrationIssues.push(`${key} record “${item.name || item.id}”: ${error.message}`);
            }
          }
        }
        if (!active || sequence !== syncSequence.current) return;

        // Successfully imported rows now live on the server; keep only the
        // failures in browser storage so a retry does not re-post everything.
        if (Object.values(imported).some((ids) => ids.size > 0)) {
          setWorkspace((current) => ({
            ...current,
            team: current.team.filter((row) => !imported.team.has(row.id)),
            clients: current.clients.filter((row) => !imported.clients.has(row.id)),
            projects: current.projects.filter((row) => !imported.projects.has(row.id)),
          }));
        }

        if (migrationIssues.length) {
          setSyncStatus("partial");
          setSyncError(`Some saved browser records still need attention. They remain in this browser. ${migrationIssues.slice(0, 3).join("; ")}${migrationIssues.length > 3 ? `; and ${migrationIssues.length - 3} more` : ""}`);
        } else {
          setSyncStatus("ready");
        }
      } catch (error) {
        if (!active || sequence !== syncSequence.current) return;
        if (error.status === 401) {
          setSyncStatus("idle");
          setSyncError("");
          return;
        }
        setSyncStatus("error");
        setSyncError(error.message || "Workspace sync failed. Your browser records remain available.");
      }
    };
    sync();
    const onSession = () => setSyncRevision((revision) => revision + 1);
    const onSyncError = (event) => {
      setSyncStatus("partial");
      setSyncError(event.detail || "A workspace change could not be saved to the server.");
    };
    window.addEventListener("nexcraft:session", onSession);
    window.addEventListener("nexcraft:workspace-sync-error", onSyncError);
    return () => {
      active = false;
      window.removeEventListener("nexcraft:session", onSession);
      window.removeEventListener("nexcraft:workspace-sync-error", onSyncError);
    };
  }, [syncRevision]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Storage can be unavailable; the session still works in memory.
    }
  }, [workspace]);

  // Apply theme and density to the document so every screen (including the
  // login page) follows the saved console preference.
  useEffect(() => {
    const { theme, density } = workspace.settings.preferences;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved =
        theme === "system" ? (media.matches ? "dim" : "light") : theme;
      document.documentElement.dataset.theme = resolved;
    };
    apply();
    media.addEventListener("change", apply);
    document.documentElement.dataset.density = density;
    return () => media.removeEventListener("change", apply);
  }, [workspace.settings.preferences]);

  const update = useCallback((producer) => {
    setWorkspace((current) => producer(current));
  }, []);

  const actions = useMemo(() => {
    const stamp = () => new Date().toISOString();

    return {
      async createClientRecord(payload) {
        const client = { id: uid("cli"), status: "prospect", notes: "", communications: [], ...payload, createdAt: stamp(), updatedAt: stamp() };
        const result = await adminApi.createClient({ ...client, legacyId: client.id });
        return result?.data || client;
      },
      async updateClientRecord(id, patch) {
        const result = await adminApi.updateClient(id, patch);
        return result?.data || { id, ...patch };
      },
      async createProjectRecord(payload) {
        const project = { id: uid("prj"), archived: false, progress: 0, milestones: [], tasks: [], deliverables: [], team: [], files: [], approvals: [], feedback: [], notes: "", scope: "", ...payload, createdAt: stamp(), updatedAt: stamp(), activity: [activity("Project created")] };
        const result = await adminApi.createProject({ ...project, legacyId: project.id });
        return result?.data || project;
      },
      async updateProjectRecord(id, patch) {
        const result = await adminApi.updateProject(id, patch);
        return result?.data || { id, ...patch };
      },
      async createTeamMemberRecord(payload) {
        const member = { id: uid("tm"), status: "active", ...payload, createdAt: stamp() };
        const result = await adminApi.createTeamMember({ ...member, legacyId: member.id });
        return result?.data || member;
      },
      async updateTeamMemberRecord(id, patch) {
        const result = await adminApi.updateTeamMember(id, patch);
        return result?.data || { id, ...patch };
      },
      async addProject(payload) {
        const project = { id: uid("prj"), archived: false, progress: 0, milestones: [], tasks: [], deliverables: [], team: [], files: [], approvals: [], feedback: [], notes: "", scope: "", ...payload, createdAt: stamp(), updatedAt: stamp(), activity: [activity("Project created")] };
        const result = await adminApi.createProject({ ...project, legacyId: project.id });
        return result?.data || project;
      },
      async updateProject(id, patch) {
        const result = await adminApi.updateProject(id, patch);
        return result?.data || { id, ...patch };
      },
      async addClient(payload) {
        const client = { id: uid("cli"), status: "prospect", notes: "", communications: [], ...payload, createdAt: stamp(), updatedAt: stamp() };
        const result = await adminApi.createClient({ ...client, legacyId: client.id });
        return result?.data || client;
      },
      async updateClient(id, patch) {
        const result = await adminApi.updateClient(id, patch);
        return result?.data || { id, ...patch };
      },
      async removeClient(id) {
        await adminApi.deleteClient(id);
      },
      async addClientCommunication(id, entry) {
        const current = await adminApi.client(id);
        const communication = { id: uid("comm"), at: stamp(), ...entry };
        const result = await adminApi.updateClient(id, {
          communications: [communication, ...(current?.data?.communications || [])],
        });
        return result?.data || communication;
      },
      async addTeamMember(payload) {
        const member = { id: uid("tm"), status: "active", ...payload, createdAt: stamp() };
        const result = await adminApi.createTeamMember({ ...member, legacyId: member.id });
        return result?.data || member;
      },
      async updateTeamMember(id, patch) {
        const result = await adminApi.updateTeamMember(id, patch);
        return result?.data || { id, ...patch };
      },
      async removeTeamMember(id) {
        await adminApi.deleteTeamMember(id);
      },

      setEnquiryMeta(id, patch) {
        update((current) => {
          const existing = current.enquiryMeta[id] || {};
          return {
            ...current,
            enquiryMeta: {
              ...current.enquiryMeta,
              [id]: {
                assignee: "",
                followUpDate: "",
                followUps: [],
                statusHistory: [],
                notesLog: [],
                ...existing,
                ...patch,
              },
            },
          };
        });
      },

      addFollowUp(id, entry) {
        update((current) => {
          const existing = current.enquiryMeta[id] || { followUps: [] };
          return {
            ...current,
            enquiryMeta: {
              ...current.enquiryMeta,
              [id]: {
                ...existing,
                followUps: [
                  { id: uid("fu"), createdAt: stamp(), ...entry },
                  ...(existing.followUps || []),
                ],
                followUpDate: entry.date || existing.followUpDate || "",
              },
            },
          };
        });
      },

      recordEnquiryStatus(id, status, previous) {
        update((current) => {
          const existing = current.enquiryMeta[id] || { statusHistory: [] };
          return {
            ...current,
            enquiryMeta: {
              ...current.enquiryMeta,
              [id]: {
                ...existing,
                statusHistory: [
                  {
                    id: uid("st"),
                    from: previous || "",
                    to: status,
                    at: stamp(),
                  },
                  ...(existing.statusHistory || []),
                ],
              },
            },
          };
        });
      },

      addEnquiryNoteLog(id, body) {
        update((current) => {
          const existing = current.enquiryMeta[id] || { notesLog: [] };
          return {
            ...current,
            enquiryMeta: {
              ...current.enquiryMeta,
              [id]: {
                ...existing,
                notesLog: [
                  { id: uid("note"), body, at: stamp() },
                  ...(existing.notesLog || []),
                ],
              },
            },
          };
        });
      },

      setEnquiryEdit(id, patch) {
        update((current) => ({
          ...current,
          enquiryEdits: {
            ...current.enquiryEdits,
            [id]: { ...(current.enquiryEdits[id] || {}), ...patch },
          },
        }));
      },

      setPortfolioMeta(id, patch) {
        update((current) => ({
          ...current,
          portfolioMeta: {
            ...current.portfolioMeta,
            [id]: { ...(current.portfolioMeta[id] || {}), ...patch },
          },
        }));
      },

      setTestimonialMeta(id, patch) {
        update((current) => ({
          ...current,
          testimonialMeta: {
            ...current.testimonialMeta,
            [id]: { ...(current.testimonialMeta[id] || {}), ...patch },
          },
        }));
      },

      saveServiceDraft(draft) {
        update((current) => ({
          ...current,
          serviceDrafts: current.serviceDrafts.some((item) => item.id === draft.id)
            ? current.serviceDrafts.map((item) =>
                item.id === draft.id ? { ...item, ...draft } : item,
              )
            : [{ ...draft }, ...current.serviceDrafts],
        }));
      },

      addAudit(payload) {
        const audit = {
          id: uid("audit"),
          createdAt: stamp(),
          ...payload,
        };
        update((current) => ({
          ...current,
          audits: [audit, ...current.audits],
        }));
        return audit;
      },

      updateAudit(id, patch) {
        update((current) => ({
          ...current,
          audits: current.audits.map((audit) =>
            audit.id === id ? { ...audit, ...patch } : audit,
          ),
        }));
      },

      removeAudit(id) {
        update((current) => ({
          ...current,
          audits: current.audits.filter((audit) => audit.id !== id),
        }));
      },

      saveBrief(brief) {
        update((current) => ({
          ...current,
          brief: { ...brief, savedAt: stamp() },
        }));
      },

      resetWorkspace() {
        update(() => clone(EMPTY_WORKSPACE));
      },

      updateSettings(patch) {
        update((current) => ({
          ...current,
          settings: {
            ...current.settings,
            ...patch,
            preferences: {
              ...current.settings.preferences,
              ...(patch.preferences || {}),
            },
            notifications: {
              ...current.settings.notifications,
              ...(patch.notifications || {}),
            },
            website: {
              ...current.settings.website,
              ...(patch.website || {}),
            },
            profile: {
              ...current.settings.profile,
              ...(patch.profile || {}),
            },
          },
        }));
      },
    };
  }, [update]);

  const value = useMemo(
    () => ({ ...workspace, ...actions, syncStatus, syncError, retryWorkspaceSync: () => setSyncRevision((revision) => revision + 1), dismissWorkspaceSyncError: () => setSyncError("") }),
    [workspace, actions, syncStatus, syncError],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {syncStatus === "loading" && (
        <div className="notice notice--info" role="status" style={{ margin: 12 }}>Importing saved browser records…</div>
      )}
      {syncError && (
        <div className="notice notice--error" role="alert" style={{ margin: 12 }}>
          <span>{syncError}</span>
          <button type="button" className="button button--plain button--sm" onClick={() => setSyncError("")}>Dismiss</button>
          <button type="button" className="button button--plain button--sm" onClick={() => setSyncRevision((revision) => revision + 1)}>Retry sync</button>
        </div>
      )}
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return value;
}

export function enquiryMetaOf(workspace, id) {
  return (
    workspace.enquiryMeta?.[id] || {
      assignee: "",
      followUpDate: "",
      followUps: [],
      statusHistory: [],
      notesLog: [],
    }
  );
}
