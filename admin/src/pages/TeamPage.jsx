import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Download,
  FilterX,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UsersRound,
} from "lucide-react";

import { adminApi } from "../api";
import {
  AdminPagination,
  AdminState,
  Avatar,
  Button,
  Drawer,
  EmptyState,
  Field,
  Notice,
  PageHeader,
  Progress,
  StatusPill,
} from "../components";
import { TEAM_ROLES } from "../constants";
import { percent } from "../format";
import useDebouncedValue from "../hooks/useDebouncedValue";
import useWorkspaceList from "../hooks/useWorkspaceList";
import { useWorkspace } from "../workspace";
import downloadWorkspaceCsv from "../lib/downloadWorkspaceCsv";

const PAGE_SIZE = 9;

const EMPTY_MEMBER = {
  name: "",
  role: "Designer",
  email: "",
  phone: "",
  status: "active",
  capacity: 3,
  skills: "",
  notes: "",
};

function MemberForm({ initial, submitLabel, onSubmit, onCancel, pending = false }) {
  const [form, setForm] = useState(() => ({ ...EMPTY_MEMBER, ...(initial || {}) }));

  function update(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "capacity" ? Number(value) || 1 : value,
    }));
  }

  return (
    <form
      id="team-form"
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending) onSubmit({ ...form, name: form.name.trim() });
      }}
    >
      <div className="form-grid">
        <Field label="Name" required>
          <input name="name" value={form.name} onChange={update} required maxLength={120} />
        </Field>
        <Field label="Role">
          <select name="role" value={form.role} onChange={update}>
            {TEAM_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
        </Field>
        <Field label="Email">
          <input name="email" type="email" value={form.email} onChange={update} />
        </Field>
        <Field label="Phone">
          <input name="phone" value={form.phone} onChange={update} maxLength={40} />
        </Field>
        <Field label="Availability">
          <select name="status" value={form.status} onChange={update}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </Field>
        <Field label="Project capacity" hint="Used for the workload bar.">
          <input name="capacity" type="number" min="1" max="20" value={form.capacity} onChange={update} />
        </Field>
        <Field label="Skills" className="field--full" hint="Comma separated, e.g. Webflow, brand identity, motion.">
          <input name="skills" value={form.skills} onChange={update} maxLength={300} />
        </Field>
        <Field label="Notes" className="field--full">
          <textarea name="notes" rows={3} value={form.notes} onChange={update} maxLength={2000} />
        </Field>
      </div>
    </form>
  );
}

export default function TeamPage() {
  const { createTeamMemberRecord, updateTeamMemberRecord, removeTeamMember } = useWorkspace();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [saving, setSaving] = useState(false);

  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const loader = async (params) => adminApi.team(params);
  const { data: team, pagination, facets, summary, loading, refreshing, error, reload } =
    useWorkspaceList(loader, {
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch,
      role,
      status,
      sort,
    });

  const roleOptions = useMemo(
    () => Array.from(new Set([...TEAM_ROLES, ...(facets?.roles || [])])),
    [facets?.roles],
  );

  const statusCounts = facets?.status || {};
  const total = Number(summary?.total) || 0;
  const active = Number(summary?.active) || 0;
  const assigned = Number(summary?.assigned) || 0;
  const rolesCovered = Number(summary?.rolesCovered) || 0;
  const hasFilters = Boolean(search.trim() || role || status);

  useEffect(() => {
    if (!loading && !refreshing && pagination.pages > 0 && page > pagination.pages) {
      setPage(pagination.pages);
    }
  }, [loading, refreshing, pagination.pages, page]);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(member) {
    setEditing(member);
    setFormOpen(true);
  }

  function clearFilters() {
    setSearch("");
    setRole("");
    setStatus("");
    setPage(1);
  }

  async function handleCreate(payload) {
    if (saving) return;
    setSaving(true);
    try {
      const member = await createTeamMemberRecord(payload);
      setFormOpen(false);
      setNotice(`${member.name} added to the team directory.`);
      setNoticeIsError(false);
      setPage(1);
      reload();
    } catch (createError) {
      setNotice(createError.message || "Unable to add team member.");
      setNoticeIsError(true);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(payload) {
    if (saving || !editing) return;
    setSaving(true);
    try {
      await updateTeamMemberRecord(editing.id, payload);
      setFormOpen(false);
      setNotice(`${payload.name} updated.`);
      setNoticeIsError(false);
      reload();
    } catch (updateError) {
      setNotice(updateError.message || "Unable to update team member.");
      setNoticeIsError(true);
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(member) {
    const next = member.status === "inactive" ? "active" : "inactive";
    try {
      await updateTeamMemberRecord(member.id, { status: next });
      setNotice(`${member.name} marked ${next}.`);
      setNoticeIsError(false);
      reload();
    } catch (statusError) {
      setNotice(statusError.message || "Unable to update team member status.");
      setNoticeIsError(true);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      await downloadWorkspaceCsv("team", {
        search: debouncedSearch,
        role,
        status,
        sort,
      });
    } catch (exportError) {
      setNotice(exportError.message || "Unable to export team members.");
      setNoticeIsError(true);
    } finally {
      setExporting(false);
    }
  }

  async function handleDelete(member) {
    if (!window.confirm(`Delete ${member.name} from the team directory? Members assigned to clients or projects cannot be deleted.`)) return;
    try {
      await removeTeamMember(member.id);
      setNotice(`${member.name} deleted.`);
      setNoticeIsError(false);
      reload();
    } catch (deleteError) {
      setNotice(deleteError.message || "Unable to delete this team member.");
      setNoticeIsError(true);
    }
  }

  const currentPage = pagination.page || page;
  const pages = pagination.pages ?? 0;

  return (
    <AdminState
      loading={loading && team.length === 0}
      error={!team.length && error ? error : ""}
      onRetry={reload}
    >
      <PageHeader
        eyebrow="TEAM"
        title="The people behind the work."
        description="Manage team roles, availability and workload across assigned projects."
        meta={
          <>
            <span>{total} people</span>
            <span>{active} active</span>
            <span>{rolesCovered} roles covered</span>
          </>
        }
        actions={<Button icon={Plus} onClick={openCreate}>Add team member</Button>}
      />

      {notice && (
        <div style={{ marginBottom: 14 }}>
          <div className={`notice notice--${noticeIsError ? "danger" : "success"}`}>
            <div>{notice}</div>
            <button type="button" className="button button--plain button--sm" onClick={() => setNotice("")}>Dismiss</button>
          </div>
        </div>
      )}

      {error && team.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <Notice
            tone="danger"
            action={<button type="button" className="button button--plain button--sm" onClick={reload}>Retry</button>}
          >
            {error}
          </Notice>
        </div>
      )}

      <div className="kpi-grid" style={{ marginBottom: 16 }}>
        <div className="kpi">
          <div className="kpi-top"><span className="kpi-label">Team size</span><span className="kpi-icon"><UsersRound size={15} /></span></div>
          <strong className="kpi-value">{total}</strong>
          <span className="kpi-hint">Team directory records</span>
        </div>
        <div className="kpi kpi--emerald">
          <div className="kpi-top"><span className="kpi-label">Available</span><span className="kpi-icon"><UserCheck size={15} /></span></div>
          <strong className="kpi-value">{active}</strong>
          <span className="kpi-hint">Not marked inactive</span>
        </div>
        <div className="kpi kpi--sky">
          <div className="kpi-top"><span className="kpi-label">Assigned</span><span className="kpi-icon"><Briefcase size={15} /></span></div>
          <strong className="kpi-value">{assigned}</strong>
          <span className="kpi-hint">People on at least one project</span>
        </div>
        <div className="kpi kpi--violet">
          <div className="kpi-top"><span className="kpi-label">Roles</span><span className="kpi-icon"><UsersRound size={15} /></span></div>
          <strong className="kpi-value">{rolesCovered}</strong>
          <span className="kpi-hint">Distinct roles in the team</span>
        </div>
      </div>

      <div className="toolbar" style={{ marginBottom: 16 }}>
        <label className="search-field">
          <span className="visually-hidden">Search team</span>
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, role, skill or email…"
          />
        </label>
        <label className="select-field">
          <span className="visually-hidden">Filter by role</span>
          <select value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }} aria-label="Filter by role">
            <option value="">All roles</option>
            {roleOptions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="select-field">
          <span className="visually-hidden">Filter by status</span>
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="active">Active ({Number(statusCounts.active) || 0})</option>
            <option value="inactive">Inactive ({Number(statusCounts.inactive) || 0})</option>
          </select>
        </label>
        <label className="select-field">
          <span className="visually-hidden">Sort team</span>
          <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} aria-label="Sort team">
            <option value="newest">Newest first</option>
            <option value="name">Name</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
        {hasFilters && (
          <Button variant="ghost" size="sm" icon={FilterX} onClick={clearFilters}>Clear</Button>
        )}
        <Button variant="ghost" size="sm" icon={Download} onClick={handleExport} disabled={exporting}>{exporting ? "Exporting…" : "Export CSV"}</Button>
        <span className="toolbar-meta">
          {refreshing ? "Updating…" : `${pagination.total ?? team.length} matching`}
        </span>
      </div>

      {team.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title={hasFilters ? "No team members match this view" : "No team members yet"}
          description={
            hasFilters
              ? "Try another role or clear the search to see everyone."
              : "Add your first team member to assign project owners and build the workload view."
          }
          action={
            hasFilters ? (
              <Button variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>
            ) : (
              <Button icon={Plus} onClick={openCreate}>Add team member</Button>
            )
          }
        />
      ) : (
        <>
          <div className="team-grid" aria-busy={refreshing}>
            {team.map((member) => {
              const projectCount = Number(member.workloadCount) || 0;
              const capacity = Number(member.capacity) || 1;
              const load = percent(projectCount, capacity);
              return (
                <article className="team-card" key={member.id}>
                  <div className="team-card-head">
                    <Avatar name={member.name} tone="forest" />
                    <div>
                      <h3>{member.name}</h3>
                      <p>{member.role}{member.status === "inactive" ? " · inactive" : ""}</p>
                    </div>
                    <StatusPill status={member.status === "inactive" ? "slate" : "emerald"} label={member.status === "inactive" ? "Inactive" : "Active"} />
                  </div>

                  <div className="client-contact">
                    {member.email && <span><Mail size={12} style={{ display: "inline", marginRight: 5 }} />{member.email}</span>}
                    {member.phone && <span><Phone size={12} style={{ display: "inline", marginRight: 5 }} />{member.phone}</span>}
                    {member.skills && <span className="tag-list" style={{ marginTop: 4 }}>{member.skills.split(",").map((skill) => <span className="tag" key={skill}>{skill.trim()}</span>)}</span>}
                  </div>

                  <div className="team-workload">
                    <div className="workload-head">
                      <span>{projectCount} of {capacity} project slots</span>
                      <span>{load}%</span>
                    </div>
                    <Progress value={load} tone={load > 100 ? "danger" : load > 75 ? "gold" : "emerald"} />
                  </div>

                  <div className="project-card-foot">
                    <button type="button" className="button button--plain button--sm" onClick={() => openEdit(member)}>
                      <Pencil size={12} style={{ display: "inline", marginRight: 4 }} /> Edit
                    </button>
                    <button type="button" className="button button--plain button--sm" onClick={() => toggleStatus(member)}>
                      {member.status === "inactive" ? "Mark active" : "Mark inactive"}
                    </button>
                    <button type="button" className="button button--plain button--sm" onClick={() => handleDelete(member)}>
                      <Trash2 size={12} aria-hidden="true" style={{ display: "inline", marginRight: 4 }} /> Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <div style={{ marginTop: 16 }}>
            <AdminPagination
              page={currentPage}
              pages={pages}
              total={pagination.total || 0}
              onChange={setPage}
              disabled={refreshing}
            />
          </div>
        </>
      )}

      {team.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <section className="panel">
            <header className="panel-head">
              <div>
                <h2>Workload view</h2>
                <p>Derived from active projects assigned to each team member on this page.</p>
              </div>
            </header>
            <div className="panel-body">
              <ul className="workload-list">
                {team.map((member) => {
                  const count = Number(member.workloadCount) || 0;
                  const capacity = Number(member.capacity) || 1;
                  const load = percent(count, capacity);
                  return (
                    <li className="health-row" key={member.id}>
                      <div className="health-head">
                        <span style={{ color: "var(--ink-2)", fontWeight: 600 }}>{member.name} · {member.role}</span>
                        <span>{count}/{capacity} slots · {load}%</span>
                      </div>
                      <div className="health-track" aria-hidden="true">
                        <span className={`health-fill${load > 100 ? "" : " health-fill--emerald"}`} style={{ width: `${Math.min(load, 100)}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </div>
      )}

      <Drawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit team member" : "Add a team member"}
        subtitle={editing ? editing.name : "Add a team member for project ownership."}
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="team-form" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Add member"}</Button>
          </>
        }
      >
        <MemberForm key={editing?.id || "new"} initial={editing} submitLabel={editing ? "Save changes" : "Add member"} onSubmit={editing ? handleUpdate : handleCreate} onCancel={() => setFormOpen(false)} pending={saving} />
      </Drawer>
    </AdminState>
  );
}
