import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  Download,
  FilterX,
  FolderKanban,
  Mail,
  Phone,
  Plus,
  Search,
  UserRound,
  Users,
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
  StatusPill,
} from "../components";
import { CLIENT_STATUSES, findStage, todayISO } from "../constants";
import { formatDate } from "../format";
import useDebouncedValue from "../hooks/useDebouncedValue";
import useWorkspaceList from "../hooks/useWorkspaceList";
import { useWorkspace } from "../workspace";
import downloadWorkspaceCsv from "../lib/downloadWorkspaceCsv";

const PAGE_SIZE = 9;

const EMPTY_CLIENT = {
  name: "",
  company: "",
  email: "",
  phone: "",
  website: "",
  industry: "",
  location: "",
  status: "prospect",
  ownerId: "",
  notes: "",
  since: todayISO(),
};

function ClientForm({ initial, team, submitLabel, onSubmit, onCancel, pending = false }) {
  const [form, setForm] = useState(() => ({ ...EMPTY_CLIENT, ...(initial || {}) }));

  function update(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  return (
    <form
      id="client-form"
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending) onSubmit({ ...form, name: form.name.trim() });
      }}
    >
      <div className="form-section">
        <div className="form-section-head">
          <h3>Client identity</h3>
          <p>Persistent client record</p>
        </div>
        <div className="form-grid">
          <Field label="Name" required>
            <input name="name" value={form.name} onChange={update} required maxLength={150} placeholder="Primary contact" />
          </Field>
          <Field label="Company">
            <input name="company" value={form.company} onChange={update} maxLength={150} />
          </Field>
          <Field label="Email">
            <input name="email" type="email" value={form.email} onChange={update} />
          </Field>
          <Field label="Phone">
            <input name="phone" value={form.phone} onChange={update} maxLength={40} />
          </Field>
          <Field label="Website">
            <input name="website" value={form.website} onChange={update} maxLength={300} placeholder="https://" />
          </Field>
          <Field label="Industry">
            <input name="industry" value={form.industry} onChange={update} maxLength={100} />
          </Field>
          <Field label="Location">
            <input name="location" value={form.location} onChange={update} maxLength={120} />
          </Field>
          <Field label="Relationship status">
            <select name="status" value={form.status} onChange={update}>
              {CLIENT_STATUSES.map((status) => (
                <option key={status.id} value={status.id}>{status.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Relationship owner">
            <select name="ownerId" value={form.ownerId} onChange={update}>
              <option value="">Unassigned</option>
              {team.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Client since">
            <input name="since" type="date" value={form.since} onChange={update} />
          </Field>
          <Field label="Internal notes" className="field--full">
            <textarea name="notes" rows={4} value={form.notes} onChange={update} maxLength={2000} placeholder="Relationship context, preferences, history…" />
          </Field>
        </div>
      </div>
    </form>
  );
}

function ClientCard({ client, team }) {
  const status = findStage(CLIENT_STATUSES, client.status);
  const owner = team.find((member) => member.id === client.ownerId);
  const projectCount = Number(client.projectCount) || 0;
  const activeProjects = Number(client.activeProjectCount) || 0;

  return (
    <Link to={`/clients/${client.id}`} className="client-card">
      <div className="client-card-head">
        <Avatar name={client.company || client.name} tone="forest" />
        <div>
          <h3>{client.company || client.name}</h3>
          <p>{client.company ? client.name : client.industry || "Client record"}</p>
        </div>
        <StatusPill status={status.tone} label={status.label} />
      </div>

      <div className="client-contact">
        {client.email && (
          <span><Mail size={12} aria-hidden="true" style={{ display: "inline", marginRight: 5 }} />{client.email}</span>
        )}
        {client.phone && (
          <span><Phone size={12} aria-hidden="true" style={{ display: "inline", marginRight: 5 }} />{client.phone}</span>
        )}
        {!client.email && !client.phone && <span>No contact details yet</span>}
      </div>

      <div className="client-stats">
        <div className="client-stat">
          <strong>{projectCount}</strong>
          <span>Projects</span>
        </div>
        <div className="client-stat">
          <strong>{activeProjects}</strong>
          <span>Active</span>
        </div>
        <div className="client-stat">
          <strong>{owner ? owner.name.split(" ")[0] : "—"}</strong>
          <span>Owner</span>
        </div>
      </div>

      <div className="project-card-foot">
        <span>{client.since ? `Client since ${formatDate(client.since)}` : `Added ${formatDate(client.createdAt)}`}</span>
        <span className="text-link">Open <ArrowUpRight size={12} aria-hidden="true" /></span>
      </div>
    </Link>
  );
}

export default function ClientsPage() {
  const { createClientRecord } = useWorkspace();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [teamOptions, setTeamOptions] = useState([]);
  const [formOpen, setFormOpen] = useState(
    () => new URLSearchParams(window.location.search).get("new") === "1",
  );
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [saving, setSaving] = useState(false);

  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const loader = async (params) => adminApi.clients(params);
  const { data: clients, pagination, facets, summary, loading, refreshing, error, reload } =
    useWorkspaceList(loader, {
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch,
      status,
      sort,
    });

  // Team names are only needed to resolve owner labels and form options, so
  // this lightweight list is loaded when the screen opens (not at sign-in).
  useEffect(() => {
    let active = true;
    adminApi
      .team({ page: 1, limit: 100, sort: "name" })
      .then((result) => {
        if (active) setTeamOptions(result?.data || []);
      })
      .catch(() => {
        if (active) setTeamOptions([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const statusCounts = facets?.status || {};
  const counts = {
    all: Object.values(statusCounts).length
      ? Object.values(statusCounts).reduce((sum, value) => sum + Number(value || 0), 0)
      : pagination.total || 0,
    ...Object.fromEntries(
      CLIENT_STATUSES.map((item) => [item.id, Number(statusCounts[item.id]) || 0]),
    ),
  };
  const withProjects = Number(summary?.withProjects) || 0;
  const hasFilters = Boolean(search.trim() || status);

  useEffect(() => {
    if (!loading && !refreshing && pagination.pages > 0 && page > pagination.pages) {
      setPage(pagination.pages);
    }
  }, [loading, refreshing, pagination.pages, page]);

  async function handleCreate(payload) {
    if (saving) return;
    setSaving(true);
    try {
      const client = await createClientRecord(payload);
      setFormOpen(false);
      setNotice(`“${client.company || client.name}” added to the client directory.`);
      setNoticeIsError(false);
      setPage(1);
      reload();
    } catch (createError) {
      setNotice(createError.message || "Unable to create client.");
      setNoticeIsError(true);
    } finally {
      setSaving(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      await downloadWorkspaceCsv("clients", { search: debouncedSearch, status, sort });
    } catch (exportError) {
      setNotice(exportError.message || "Unable to export clients.");
      setNoticeIsError(true);
    } finally {
      setExporting(false);
    }
  }

  function clearFilters() {
    setSearch("");
    setStatus("");
    setPage(1);
  }

  function changeStatus(next) {
    setStatus(next);
    setPage(1);
  }

  function changeSort(next) {
    setSort(next);
    setPage(1);
  }

  const currentPage = pagination.page || page;
  const pages = pagination.pages ?? 0;

  return (
    <AdminState
      loading={loading && clients.length === 0}
      error={!clients.length && error ? error : ""}
      onRetry={reload}
    >
      <PageHeader
        eyebrow="RELATIONSHIPS"
        title="Clients, remembered properly."
        description="Manage client contacts, relationship status, communication history and delivery work."
        meta={
          <>
            <span>{counts.all} clients</span>
            <span>{counts.active || 0} active</span>
            <span>{withProjects} with delivery work</span>
          </>
        }
        actions={<Button icon={Plus} onClick={() => setFormOpen(true)}>New client</Button>}
      />

      {notice && (
        <div style={{ marginBottom: 14 }}>
          <div className={`notice notice--${noticeIsError ? "danger" : "success"}`}>
            <div>{notice}</div>
            <button type="button" className="button button--plain button--sm" onClick={() => setNotice("")}>Dismiss</button>
          </div>
        </div>
      )}

      {error && clients.length > 0 && (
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
          <div className="kpi-top"><span className="kpi-label">All clients</span><span className="kpi-icon"><Users size={15} /></span></div>
          <strong className="kpi-value">{counts.all}</strong>
          <span className="kpi-hint">Client directory records</span>
        </div>
        <div className="kpi kpi--emerald">
          <div className="kpi-top"><span className="kpi-label">Active</span><span className="kpi-icon"><UserRound size={15} /></span></div>
          <strong className="kpi-value">{counts.active || 0}</strong>
          <span className="kpi-hint">Current relationships</span>
        </div>
        <div className="kpi kpi--amber">
          <div className="kpi-top"><span className="kpi-label">Prospects</span><span className="kpi-icon"><Building2 size={15} /></span></div>
          <strong className="kpi-value">{counts.prospect || 0}</strong>
          <span className="kpi-hint">Potential clients</span>
        </div>
        <div className="kpi kpi--sky">
          <div className="kpi-top"><span className="kpi-label">With projects</span><span className="kpi-icon"><FolderKanban size={15} /></span></div>
          <strong className="kpi-value">{withProjects}</strong>
          <span className="kpi-hint">Linked delivery work</span>
        </div>
      </div>

      <div className="filter-chips" style={{ marginBottom: 12 }}>
        <button type="button" className={status === "" ? "chip is-active" : "chip"} onClick={() => changeStatus("")}>
          All <span className="chip-count">{counts.all}</span>
        </button>
        {CLIENT_STATUSES.map((item) => (
          <button key={item.id} type="button" className={status === item.id ? "chip is-active" : "chip"} onClick={() => changeStatus(item.id)}>
            {item.label} <span className="chip-count">{counts[item.id] || 0}</span>
          </button>
        ))}
      </div>

      <div className="toolbar" style={{ marginBottom: 16 }}>
        <label className="search-field">
          <span className="visually-hidden">Search clients</span>
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, company, email or industry…"
          />
        </label>
        <label className="select-field">
          <span className="visually-hidden">Sort clients</span>
          <select value={sort} onChange={(event) => changeSort(event.target.value)} aria-label="Sort clients">
            <option value="newest">Newest first</option>
            <option value="name">Company name</option>
            <option value="projects">Most projects</option>
          </select>
        </label>
        {hasFilters && (
          <Button variant="ghost" size="sm" icon={FilterX} onClick={clearFilters}>Clear</Button>
        )}
        <Button variant="ghost" size="sm" icon={Download} onClick={handleExport} disabled={exporting}>{exporting ? "Exporting…" : "Export CSV"}</Button>
        <span className="toolbar-meta">
          {refreshing ? "Updating…" : `${pagination.total ?? clients.length} matching`}
        </span>
      </div>

      {clients.length === 0 ? (
        <EmptyState
          icon={Users}
          title={hasFilters ? "No clients match this view" : "No clients yet"}
          description={
            hasFilters
              ? "Try another status or clear the search to see the full directory."
              : "Add the first client here, or convert an enquiry to create one automatically."
          }
          action={
            hasFilters ? (
              <Button variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>
            ) : (
              <div className="row wrap" style={{ justifyContent: "center" }}>
                <Button icon={Plus} onClick={() => setFormOpen(true)}>New client</Button>
                <Button to="/enquiries" variant="ghost">Open enquiries</Button>
              </div>
            )
          }
        />
      ) : (
        <>
          <div className="client-grid" aria-busy={refreshing}>
            {clients.map((client) => (
              <ClientCard key={client.id} client={client} team={teamOptions} />
            ))}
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

      <Drawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="Add a client"
        subtitle="Create a client relationship record."
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="client-form" disabled={saving}>{saving ? "Saving…" : "Add client"}</Button>
          </>
        }
      >
        <ClientForm initial={null} team={teamOptions} submitLabel="Add client" onSubmit={handleCreate} onCancel={() => setFormOpen(false)} pending={saving} />
      </Drawer>
    </AdminState>
  );
}
