import { useCallback, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Layers,
  Pencil,
  Sparkles,
} from "lucide-react";

import { getAdminUser } from "../auth";
import { ADMIN_PERMISSION, hasPermission } from "../permissions";
import useAdminMutation from "../hooks/useAdminMutation";
import { adminApi, allPages } from "../api";
import useAdminData from "../hooks/useAdminData";
import {
  AdminState,
  Button,
  Drawer,
  EmptyState,
  Field,
  Kpi,
  LocalBadge,
  Modal,
  Notice,
  PageHeader,
  Panel,
  StatusPill,
} from "../components";
import { SERVICE_CATALOG } from "../constants";
import { formatRelative } from "../format";
import { useWorkspace } from "../workspace";

const categories = ["web-development", "digital-marketing", "video-editing", "graphic-design"];

function ServiceForm({ item, onSave, pending }) {
  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    for (const key of ["details", "suitableFor"]) {
      values[key] = values[key].split("\n").map((line) => line.trim()).filter(Boolean);
    }
    if (!values.slug.trim()) delete values.slug;
    onSave(values);
  }
  return <form className="stack" onSubmit={submit}>
    <div className="form-grid">
      <Field label="Title" required><input name="title" required maxLength={200} defaultValue={item.title} /></Field>
      <Field label="Slug"><input name="slug" maxLength={200} defaultValue={item.slug} /></Field>
      <Field label="Category"><select name="category" defaultValue={item.category}>
        {categories.map((value) => <option key={value}>{value}</option>)}
      </select></Field>
      <Field label="Display order"><input type="number" min="0" max="100000" name="order" defaultValue={item.order || 0} /></Field>
      <Field label="Short title"><input name="shortTitle" defaultValue={item.shortTitle} /></Field>
      <Field label="Visual label"><input name="visualLabel" defaultValue={item.visualLabel} /></Field>
      <Field label="Description" required className="field--full">
        <textarea name="description" required defaultValue={item.description} />
      </Field>
      <Field label="Overview" className="field--full"><textarea name="overview" defaultValue={item.overview} /></Field>
      <Field label="Offerings (one per line)" hint="Title | Description | Comma-separated tags"><textarea name="details" defaultValue={item.details?.join("\n")} /></Field>
      <Field label="Suitable for (one per line)" hint="Title | Description"><textarea name="suitableFor" defaultValue={item.suitableFor?.join("\n")} /></Field>
    </div>
    <Button type="submit" disabled={pending}>{item.isActive ? "Save changes" : "Save draft"}</Button>
  </form>;
}

export default function ServicesPage() {
  const user = getAdminUser();
  const write = hasPermission(user, ADMIN_PERMISSION.contentWrite);
  const publish = hasPermission(user, ADMIN_PERMISSION.contentPublish);
  const remove = hasPermission(user, ADMIN_PERMISSION.contentDelete);
  const [editing, setEditing] = useState(null);
  const [choosingDraft, setChoosingDraft] = useState(false);
  const [search, setSearch] = useState("");
  const mutation = useAdminMutation();
  async function change(task, { creating = false } = {}) {
    setNotice("");
    const result = await mutation.run(task);
    if (result.ok) {
      setChoosingDraft(false);
      setEditing(null);
      if (creating) {
        setSearch("");
        openPreview(result.result.data);
      } else {
        setSelectedId(null);
      }
      setNotice(result.result.message);
      reload();
    }
  }
  const { serviceDrafts, saveServiceDraft } = useWorkspace();
  const [selectedId, setSelectedId] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [notice, setNotice] = useState("");

  const loader = useCallback(() => allPages(adminApi.services), []);
  const { data, loading, refreshing, error, reload } = useAdminData(loader);
  const merged = useMemo(() => (data?.data || []).map((service, index) => ({
    ...service,
    id: service._id,
    number: String(index + 1).padStart(2, "0"),
    icon: SERVICE_CATALOG[categories.indexOf(service.category)]?.icon,
  })), [data]);
  const selected = merged.find((service) => service.id === selectedId) || null;
  const draftFor = (id) => serviceDrafts.find((draft) => draft.id === id);

  function openPreview(service) {
    mutation.reset();
    setSelectedId(service._id);
    setNoteDraft(draftFor(service._id)?.notes || "");
  }

  function togglePublication(service) {
    return change(async () => {
      const response = await adminApi.publishService(service._id, !service.isActive);
      const saved = response.data;
      return { message: `${saved.title} ${saved.isActive ? "published" : "unpublished"}.` };
    });
  }

  function saveDraft() {
    if (!selected) return;
    saveServiceDraft({
      id: selected.id,
      title: selected.title,
      notes: noteDraft.trim(),
      updatedAt: new Date().toISOString(),
    });
    setNotice(`Local notes saved for ${selected.title}.`);
  }

  const liveCount = merged.filter((service) => service.isActive).length;
  const usedCategories = new Set(merged.map((service) => service.category));
  const draftsWithNotes = serviceDrafts.filter((draft) => draft.notes?.trim());

  return (
    <AdminState loading={loading} error={error} onRetry={reload}>
      <PageHeader
        eyebrow="CONTENT"
        title="Services the studio delivers."
        description="Manage services and their visibility on the public website."
        meta={
          <>
            <span>
              {merged.length} service records
            </span>
            <span>{liveCount} of {merged.length} published</span>
            <span>{draftsWithNotes.length} local note{draftsWithNotes.length === 1 ? "" : "s"}</span>
          </>
        }
        actions={
          <>
            {write && <Button onClick={() => { mutation.reset(); setEditing({}); }}>New service</Button>}
            {publish && <Button variant="ghost" icon={BadgeCheck} disabled={mutation.pending || refreshing}
              onClick={() => { mutation.reset(); setChoosingDraft(true); }}>
              Publish service
            </Button>}
            <Button to="/estimator" icon={Sparkles}>
              Scope a project
            </Button>
          </>
        }
      />

      {mutation.error && !editing && !selected && !choosingDraft && <Notice tone="danger">{mutation.error}</Notice>}
      {notice && (
        <div style={{ marginBottom: 14 }}>
          <Notice
            tone="success"
            action={
              <button type="button" className="button button--plain button--sm" onClick={() => setNotice("")}>
                Dismiss
              </button>
            }
          >
            {notice}
          </Notice>
        </div>
      )}

      <div className="kpi-grid" style={{ marginBottom: 16 }}>
        <Kpi label="Catalogue services" value={merged.length} hint="All service records" icon={Briefcase} />
        <Kpi
          label="Published"
          value={liveCount}
          hint="Visible on the public site"
          icon={BadgeCheck}
          tone="emerald"
          to="/services"
        />
        <Kpi label="Categories" value={usedCategories.size} hint="Distinct service lines" icon={Layers} tone="gold" />
        <Kpi
          label="Local notes"
          value={draftsWithNotes.length}
          hint="Draft ideas in this browser"
          icon={Pencil}
          tone="violet"
        />
      </div>

      <Panel
        title="Live service catalogue"
        description="Each card reflects the public service copy. Preview the full content and keep private working notes."
        actions={<LocalBadge label="Notes are local" />}
      >
        <label className="search-field">
          <input type="search" value={search} placeholder="Search services" onChange={(e) => setSearch(e.target.value)} />
        </label>
        {!merged.length && <EmptyState title="No services yet" />}
        <div className="service-grid">
          {merged.filter((item) => [item.title, item.slug, item.category].join(" ").toLowerCase().includes(search.trim().toLowerCase())).map((service) => {
            const Icon = service.icon || Briefcase;
            const draft = draftFor(service.id);
            return (
              <article className="service-card" key={service.id}>
                <div className="service-card-top">
                  <span className="service-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="service-number">{service.number}</span>
                </div>
                <span className="service-kicker">{service.shortTitle}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <ul className="check-list">
                  {(service.details || []).slice(0, 4).map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
                <div className="service-card-foot">
                  <StatusPill
                    status={service.isActive ? "emerald" : "slate"}
                    label={service.isActive ? "Published" : "Draft"}
                  />
                  {publish && (
                    <Button variant="plain" size="sm" disabled={mutation.pending || refreshing}
                      onClick={() => togglePublication(service)}>
                      {service.isActive ? "Unpublish" : "Publish"}
                    </Button>
                  )}
                  <button
                    type="button"
                    className="button button--plain button--sm"
                    onClick={() => openPreview(service)}
                  >
                    Preview
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </button>
                </div>
                {draft?.notes && (
                  <p className="service-draft-note">
                    Local note · {formatRelative(draft.updatedAt)}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </Panel>

      {draftsWithNotes.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Panel
            title="Local working notes"
            description="Private notes attached to services. These are never published and never sent to the API."
            actions={<LocalBadge />}
          >
            <ul className="note-list">
              {draftsWithNotes.map((draft) => (
                <li className="note-item" key={draft.id}>
                  <div className="note-head">
                    <strong>{draft.title || draft.id}</strong>
                    <span>{formatRelative(draft.updatedAt)}</span>
                  </div>
                  <p>{draft.notes}</p>
                  <div className="row" style={{ marginTop: 6 }}>
                    <button
                      type="button"
                      className="button button--plain button--sm"
                      onClick={() => {
                        const service = merged.find((item) => item.id === draft.id);
                        if (service) openPreview(service);
                      }}
                    >
                      Open service
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}

      <div className="local-banner" style={{ marginTop: 16 }}>
        <Briefcase size={16} aria-hidden="true" />
        <span>
          Services are saved as drafts. Publish them to make them visible on the website.
        </span>
      </div>

      <Modal open={publish && choosingDraft} title="Publish service" onClose={() => setChoosingDraft(false)}>
        <div className="stack">
          {mutation.error && <Notice tone="danger">{mutation.error}</Notice>}
          {liveCount === merged.length && <EmptyState title="No drafts to publish" />}
          {merged.filter((service) => !service.isActive).map((service) => (
            <div key={service._id} className="row row--between">
              <span>{service.title}</span>
              <Button size="sm" disabled={mutation.pending || refreshing}
                onClick={() => togglePublication(service)}>Publish</Button>
            </div>
          ))}
        </div>
      </Modal>
      <Drawer open={!!editing} title={editing?._id ? "Edit service" : "New service"} onClose={() => setEditing(null)}>
        {mutation.error && <Notice tone="danger">{mutation.error}</Notice>}
        {editing && <ServiceForm item={editing} pending={mutation.pending}
          onSave={(payload) => editing._id
            ? change(() => adminApi.updateService(editing._id, payload))
            : change(() => adminApi.createService(payload), { creating: true })} />}
      </Drawer>
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.title || "Service"}
        subtitle={selected?.shortTitle || "Service preview"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSelectedId(null)}>
              Close
            </Button>
            {selected && write && (!selected.isActive || publish) && <Button disabled={mutation.pending} onClick={() => {
              mutation.reset(); setEditing(selected); setSelectedId(null);
            }}>Edit</Button>}
            {selected && publish && <Button disabled={mutation.pending || refreshing}
              onClick={() => togglePublication(selected)}>
              {selected.isActive ? "Unpublish" : "Publish"}
            </Button>}
            {selected?.isActive && remove && <Button variant="ghost" disabled={mutation.pending} onClick={() => {
              if (window.confirm("Deactivate this service?")) change(() => adminApi.deactivateService(selected._id));
            }}>Deactivate</Button>}
            <Button to="/portfolio" variant="ghost">
              View portfolio
            </Button>
          </>
        }
      >
        {selected && (
          <>
            {mutation.error && <Notice tone="danger">{mutation.error}</Notice>}
            <div className="service-preview">
              <div className="service-preview-head">
                <span>{selected.shortTitle}</span>
                <h3>{selected.title}</h3>
                <p>{selected.description}</p>
              </div>
              <div className="service-preview-body">
                <h4>Overview</h4>
                <p>{selected.overview}</p>
                <h4 style={{ marginTop: 16 }}>What this covers</h4>
                <ul className="check-list">
                  {(selected.details || []).map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
                <h4 style={{ marginTop: 16 }}>Suitable for</h4>
                <p>{selected.suitableFor?.join(", ")}</p>
              </div>
            </div>

            <div className="divider" style={{ margin: "18px 0" }} />

            <Field
              label="Local working notes"
              hint="Private to this browser. Not published or sent anywhere."
            >
              <textarea
                rows={5}
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
                maxLength={2000}
                placeholder="Draft copy changes, positioning ideas, review comments…"
              />
            </Field>
            <div className="row row--between" style={{ marginTop: 10 }}>
              <span className="subtle">{noteDraft.length}/2000</span>
              <Button size="sm" onClick={saveDraft}>
                Save local note
              </Button>
            </div>

            {selected.updatedAt && (
              <p className="subtle" style={{ marginTop: 12 }}>
                Live record updated {formatRelative(selected.updatedAt)}.
              </p>
            )}
          </>
        )}
      </Drawer>
    </AdminState>
  );
}
