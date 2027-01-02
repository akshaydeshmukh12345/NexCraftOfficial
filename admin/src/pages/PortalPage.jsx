import { useCallback, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Download,
  FolderKanban,
  MonitorSmartphone,
  ShieldCheck,
} from "lucide-react";

import { getAdminUser } from "../auth";
import { ADMIN_PERMISSION, hasPermission } from "../permissions";
import useAdminMutation from "../hooks/useAdminMutation";
import { adminApi, allPages } from "../api";
import useAdminData from "../hooks/useAdminData";
import {
  AdminState,
  Avatar,
  Button,
  EmptyState,
  LocalBadge,
  PageHeader,
  Panel,
} from "../components";
import { PROJECT_STAGES, findStage, todayISO } from "../constants";
import { formatDate } from "../format";

function PortalControls({ project, client }) {
  const action = useAdminMutation();
  const admin = getAdminUser();
  if (!hasPermission(admin, ADMIN_PERMISSION.projectsWrite)) return null;
  const eligible = hasPermission(admin, ADMIN_PERMISSION.clientsRead) &&
    client?.status === "active" && client.email && project.status !== "archived" && !project.archived;

  function changeAccess(send) {
    const confirmText = send
      ? "Send a single-use code to " + client.email + " for " + project.name + "? This ends any previous access."
      : "End access to " + project.name + " and cancel outstanding codes?";
    if (!window.confirm(confirmText)) return;
    action.run(() => send ? adminApi.invitePortal(project._id, client) : adminApi.revokePortal(project._id),
      { successMessage: send ? "Code sent. It expires in 15 minutes." : "Access revoked." });
  }

  return (
    <Panel title="Client access" description="Share the project name, service, status, stage, progress and dates for one hour.">
      <div className="row wrap">
        {eligible ? (
          <Button disabled={action.pending} onClick={() => changeAccess(true)}>Send access code</Button>
        ) : <span className="subtle">Sending requires client read permission and an active linked client with email.</span>}
        <Button variant="ghost" disabled={action.pending} onClick={() => changeAccess(false)}>Revoke access</Button>
      </div>
      {action.error && <p role="alert">{action.error}</p>}
      {action.success && <p role="status">{action.success}</p>}
    </Panel>
  );
}

export default function PortalPage() {
  const [selectedId, setSelectedId] = useState("");

  const loader = useCallback(async () => {
    const [projectsResult, clientsResult, teamResult] = await Promise.all([
      allPages(params => adminApi.projects({ ...params, sort: "newest" })),
      allPages(params => adminApi.clients({ ...params, sort: "name" })).catch(() => ({ data: [] })),
      allPages(params => adminApi.team({ ...params, sort: "name" })).catch(() => ({ data: [] })),
    ]);
    return {
      projects: projectsResult.data || [],
      clients: clientsResult.data || [],
      team: teamResult.data || [],
    };
  }, []);

  const { data, loading, error, reload } = useAdminData(loader);
  const projects = data?.projects || [];
  const clients = data?.clients || [];
  const team = data?.team || [];

  const project =
    projects.find((item) => item.id === selectedId) || projects[0] || null;
  const client = clients.find((item) => item.id === project?.clientId || item._id === project?.clientId);
  const owner = team.find((member) => member.id === project?.ownerId);
  const projectTeam = (project?.teamIds || [])
    .map((id) => team.find((member) => member.id === id))
    .filter(Boolean);

  if (!project) {
    return (
      <AdminState loading={loading} error={error} onRetry={reload}>
        <PageHeader
          eyebrow="DELIVERY"
          title="Client portal preview."
          description="Choose a project to manage client access."
          meta={<><span>No projects yet</span><span>Preview is empty until work exists</span></>}
          actions={
            <Button to="/projects?new=1" icon={FolderKanban}>
              Create a project
            </Button>
          }
        />
        <EmptyState
          icon={MonitorSmartphone}
          title="The portal preview needs a project"
          description="Create a delivery project and the client-facing portal will render it here. No sample clients or fabricated projects are used."
          action={
            <div className="row wrap" style={{ justifyContent: "center" }}>
              <Button to="/projects" variant="ghost">
                View projects
              </Button>
              <Button to="/projects?new=1">Create project</Button>
            </div>
          }
        />
        <div className="local-banner" style={{ marginTop: 16 }}>
          <MonitorSmartphone size={16} aria-hidden="true" />
          <span>
            Link an active client with email to a project to send a portal code.
          </span>
        </div>
      </AdminState>
    );
  }

  const stage = findStage(PROJECT_STAGES, project.stage);
  const stageIndex = PROJECT_STAGES.findIndex((item) => item.id === project.stage);
  const milestones =
    (project.milestones || []).length > 0
      ? project.milestones.map((milestone, index) => ({
          id: milestone.id,
          label: milestone.label,
          done: Boolean(milestone.done),
          meta: milestone.due
            ? formatDate(milestone.due)
            : index <= stageIndex
              ? "Complete"
              : "Upcoming",
        }))
      : PROJECT_STAGES.map((item, index) => ({
          id: item.id,
          label: item.label,
          done: index < stageIndex || project.stage === "support",
          meta: index < stageIndex ? "Complete" : index === stageIndex ? "In progress" : "Upcoming",
        }));

  const openTasks = (project.tasks || []).filter((task) => !task.done).slice(0, 4);
  const updates = (project.activity || []).slice(0, 4);
  const deliverables = (project.deliverables || []).slice(0, 5);
  const approvals = (project.approvals || []).slice(0, 3);
  const dueSoon =
    project.dueDate && project.dueDate >= todayISO() && project.dueDate
      ? formatDate(project.dueDate)
      : project.dueDate
        ? `${formatDate(project.dueDate)} (passed)`
        : "To be confirmed";

  return (
    <AdminState loading={loading && projects.length === 0} error={error} onRetry={reload}>
      <PageHeader
        eyebrow="DELIVERY"
        title="Client portal preview."
        description="Manage access to the selected project and review workspace details."
        meta={
          <>
            <span>{projects.length} project{projects.length === 1 ? "" : "s"} loaded</span>
            <span>{stage.label} stage</span>
            <span>{project.progress || 0}% complete</span>
          </>
        }
        actions={
          <>
            {projects.length > 1 && (
              <label className="select-field">
                <span className="visually-hidden">Choose project</span>
                <select
                  value={project.id}
                  onChange={(event) => setSelectedId(event.target.value)}
                  aria-label="Choose project"
                >
                  {projects.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <Button to={`/projects/${project.id}`} variant="ghost" icon={ArrowUpRight}>
              Open project
            </Button>
          </>
        }
      />

      <PortalControls key={project.id} project={project} client={client} />

      <div className="portal-preview-shell">
        <div className="portal-preview-bar">
          <span>
            <MonitorSmartphone size={13} aria-hidden="true" /> Client portal · browser
            preview
          </span>
          <span>
            <LocalBadge label="Design preview · workspace data" />
          </span>
        </div>

        <div className="portal-top">
          <div className="portal-brand">
            <img className="portal-brand-mark" src="/nexcraft.png" alt="" />
            <div>
              <strong>NexCraft</strong>
              <span>Client studio</span>
            </div>
          </div>
          <div className="portal-user">
            <Avatar name={client?.company || client?.name || project.client || "Client"} size="sm" />
            <span>{client?.company || client?.name || project.client || "Client"}</span>
          </div>
        </div>

        <div className="portal-body">
          <div className="portal-hero">
            <div>
              <span>PROJECT PORTAL</span>
              <h2>
                {project.name} <em>{stage.label.toLowerCase()}</em>
              </h2>
              <p>
                {project.description ||
                  project.scope ||
                  "Your project workspace, kept simple and up to date."}
              </p>
            </div>
            <div className="portal-progress-card">
              <span>
                Overall progress <strong>{project.progress || 0}%</strong>
              </span>
              <div className="progress">
                <span
                  className="progress-fill"
                  style={{ width: `${Math.max(0, Math.min(100, project.progress || 0))}%` }}
                />
              </div>
              <span style={{ marginTop: 7 }}>
                Target date <strong>{dueSoon}</strong>
              </span>
            </div>
          </div>

          <div className="portal-grid">
            <div className="portal-card">
              <h3>Project timeline</h3>
              <ul className="portal-timeline">
                {milestones.map((milestone) => (
                  <li key={milestone.id} className={milestone.done ? "is-done" : ""}>
                    <span className="portal-dot" aria-hidden="true" />
                    <div>
                      <strong>{milestone.label}</strong>
                      <span>{milestone.meta}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="portal-card">
              <h3>Next steps</h3>
              {openTasks.length === 0 ? (
                <p>No open tasks are shared right now.</p>
              ) : (
                <ul className="portal-list">
                  {openTasks.map((task) => (
                    <li key={task.id}>
                      <span>{task.title}</span>
                      <span className="portal-dot" aria-hidden="true" style={{ marginTop: 0 }} />
                    </li>
                  ))}
                </ul>
              )}

              <h3 style={{ marginTop: 18 }}>Your team</h3>
              <ul className="portal-list">
                {owner && (
                  <li>
                    <span>{owner.name}</span>
                    <span>{owner.role} · lead</span>
                  </li>
                )}
                {projectTeam.map((member) => (
                  <li key={member.id}>
                    <span>{member.name}</span>
                    <span>{member.role}</span>
                  </li>
                ))}
                {!owner && projectTeam.length === 0 && (
                  <li>
                    <span>Team assignment</span>
                    <span>To be confirmed</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="portal-grid">
            <div className="portal-card">
              <h3>Latest updates</h3>
              {updates.length === 0 ? (
                <p>No project updates have been shared yet.</p>
              ) : (
                updates.map((item) => (
                  <div className="portal-update" key={item.id}>
                    <strong>{item.text}</strong>
                    <span>{formatDate(item.at)}</span>
                  </div>
                ))
              )}
            </div>

            <div className="portal-card">
              <h3>Files and deliverables</h3>
              {deliverables.length === 0 ? (
                <p>No files have been shared yet.</p>
              ) : (
                <ul className="portal-list">
                  {deliverables.map((file, index) => {
                    const label = typeof file === "string" ? file : file.title || file.name;
                    return (
                      <li key={file.id || `${label}-${index}`}>
                        <span>{label}</span>
                        <span>
                          <Download size={12} aria-hidden="true" />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              <h3 style={{ marginTop: 18 }}>Approvals</h3>
              {approvals.length === 0 ? (
                <p>Nothing is waiting for your approval.</p>
              ) : (
                approvals.map((approval, index) => (
                  <div className="portal-approval" key={approval.id || index} style={{ marginBottom: 8 }}>
                    <span>{approval.title || approval.label || "Approval"}</span>
                    <span className="pill pill--emerald" style={{ padding: "3px 8px" }}>
                      <Check size={10} aria-hidden="true" />
                      {approval.status || "Requested"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="local-banner" style={{ marginTop: 16 }}>
        <ShieldCheck size={16} aria-hidden="true" />
        <span>
          <strong>Internal preview.</strong> This workspace preview includes more detail than the live client page.
        </span>
      </div>

      <div style={{ marginTop: 16 }}>
        <Panel
          title="What the client sees"
          description="A deliberate, limited view of the project so nothing internal leaks."
        >
          <ul className="check-list">
            <li>Project status, progress and timeline</li>
            <li>Project name, service and current stage</li>
            <li>No internal notes, budget references, leads or admin controls</li>
          </ul>
          <p className="subtle" style={{ margin: "12px 0 0" }}>
            Clients enter their emailed code at /portal. Team details, updates, files and approvals remain internal.
          </p>
        </Panel>
      </div>
    </AdminState>
  );
}
