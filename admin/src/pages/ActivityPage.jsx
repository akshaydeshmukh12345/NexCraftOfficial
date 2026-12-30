import { useEffect, useState } from "react";
import { Activity, FilterX, RefreshCw, Search, ShieldCheck } from "lucide-react";

import { adminApi } from "../api";
import {
  AdminPagination,
  AdminState,
  Button,
  EmptyState,
  Notice,
  PageHeader,
  StatusPill,
} from "../components";
import { formatDateTime, titleCase } from "../format";
import useDebouncedValue from "../hooks/useDebouncedValue";
import useWorkspaceList from "../hooks/useWorkspaceList";

const PAGE_SIZE = 15;

const ACTION_OPTIONS = [
  { value: "created", label: "Created", tone: "emerald" },
  { value: "updated", label: "Updated", tone: "sky" },
  { value: "archived", label: "Archived", tone: "amber" },
  { value: "deleted", label: "Deleted", tone: "danger" },
  { value: "enquiry_converted", label: "Enquiry converted", tone: "violet" },
];

const MODULE_OPTIONS = [
  { value: "client", label: "Client" },
  { value: "project", label: "Project" },
  { value: "team_member", label: "Team member" },
];

function actionMeta(value) {
  return (
    ACTION_OPTIONS.find((option) => option.value === value) || {
      value,
      label: titleCase(value || "activity"),
      tone: "slate",
    }
  );
}

function moduleLabel(value) {
  return (
    MODULE_OPTIONS.find((option) => option.value === value)?.label ||
    titleCase(value || "Record")
  );
}

function loadActivity(params) {
  return adminApi.activity(params);
}

export default function ActivityPage() {
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");
  const [module, setModule] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const { data: activities, pagination, loading, refreshing, error, reload } =
    useWorkspaceList(loadActivity, {
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch,
      action,
      module,
    });

  const hasFilters = Boolean(search.trim() || action || module);
  const total = Number(pagination.total) || 0;
  const pages = pagination.pages ?? 0;

  useEffect(() => {
    if (!loading && !refreshing && pages > 0 && page > pages) {
      setPage(pages);
    }
  }, [loading, refreshing, pages, page]);

  function clearFilters() {
    setSearch("");
    setAction("");
    setModule("");
    setPage(1);
  }

  const currentPage = pagination.page || page;

  return (
    <AdminState
      loading={loading && activities.length === 0}
      error={!activities.length && error ? error : ""}
      onRetry={reload}
    >
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Activity log."
        description="Review who changed workspace clients, projects and team records, what changed and when. Newest events appear first."
        meta={
          <>
            <span>{total} recorded event{total === 1 ? "" : "s"}</span>
            <span>Newest first</span>
            <span>Passwords, tokens and sensitive payloads are never shown</span>
          </>
        }
        actions={
          <Button
            variant="ghost"
            icon={RefreshCw}
            onClick={reload}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing…" : "Refresh"}
          </Button>
        }
      />

      {error && activities.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <Notice
            tone="danger"
            action={
              <button
                type="button"
                className="button button--plain button--sm"
                onClick={reload}
              >
                Retry
              </button>
            }
          >
            {error}
          </Notice>
        </div>
      )}

      <div className="toolbar" style={{ marginBottom: 16 }}>
        <label className="search-field">
          <span className="visually-hidden">Search activity</span>
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search summary or record ID…"
          />
        </label>

        <label className="select-field">
          <span className="visually-hidden">Filter by action</span>
          <select
            value={action}
            onChange={(event) => {
              setAction(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by action"
          >
            <option value="">All actions</option>
            {ACTION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="select-field">
          <span className="visually-hidden">Filter by module</span>
          <select
            value={module}
            onChange={(event) => {
              setModule(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by module"
          >
            <option value="">All modules</option>
            {MODULE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {hasFilters && (
          <Button variant="ghost" size="sm" icon={FilterX} onClick={clearFilters}>
            Clear
          </Button>
        )}

        <span className="toolbar-meta">
          {refreshing
            ? "Updating…"
            : `${activities.length} shown · ${total} matching`}
        </span>
      </div>

      {activities.length === 0 ? (
        <EmptyState
          icon={hasFilters ? Search : Activity}
          title={
            hasFilters
              ? "No activity matches these filters"
              : "No workspace activity recorded yet"
          }
          description={
            hasFilters
              ? "Try another action or module, or clear the filters to see the full log."
              : "Creating, updating, archiving or deleting workspace records will add an entry here."
          }
          action={
            hasFilters ? (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="table-wrap" aria-busy={refreshing}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Admin</th>
                  <th>Action</th>
                  <th>Module</th>
                  <th>Record</th>
                  <th>Summary</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((record) => {
                  const meta = actionMeta(record.action);
                  const actor = record.actor || {};
                  return (
                    <tr key={record.id}>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {formatDateTime(record.createdAt)}
                      </td>
                      <td>
                        <span className="cell-title">{actor.name || "Unknown admin"}</span>
                        {actor.role && (
                          <span className="cell-sub">
                            <ShieldCheck
                              size={11}
                              aria-hidden="true"
                              style={{ display: "inline", marginRight: 4 }}
                            />
                            {titleCase(actor.role)}
                          </span>
                        )}
                      </td>
                      <td>
                        <StatusPill status={meta.tone} label={meta.label} />
                      </td>
                      <td>{moduleLabel(record.entityType)}</td>
                      <td>
                        <code
                          title={record.entityId}
                          style={{ fontSize: "0.78rem", wordBreak: "break-all" }}
                        >
                          {record.entityId || "—"}
                        </code>
                      </td>
                      <td>{record.summary || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 16 }}>
            <AdminPagination
              page={currentPage}
              pages={pages}
              total={total}
              onChange={setPage}
              disabled={refreshing}
            />
          </div>
        </>
      )}
    </AdminState>
  );
}
