import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  FilterX,
  MessageSquareQuote,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";

import { API_BASE_URL } from "../config/urls";
import { adminApi } from "../api";
import useAdminData from "../hooks/useAdminData";
import useAdminMutation from "../hooks/useAdminMutation";
import useDebouncedValue from "../hooks/useDebouncedValue";
import {
  AdminPagination,
  AdminState,
  Avatar,
  Button,
  Drawer,
  EmptyState,
  Field,
  Kpi,
  Notice,
  PageHeader,
  StatusPill,
} from "../components";
import { formatDate } from "../format";
import { getAdminUser } from "../auth";
import { ADMIN_PERMISSION, hasPermission } from "../permissions";

const PAGE_SIZE = 10;

const EMPTY_FORM = {
  name: "",
  title: "",
  company: "",
  photoUrl: "",
  content: "",
  rating: "",
  order: 0,
};

const STATE_CHIPS = [
  { id: "", label: "All feedback" },
  { id: "published", label: "Published" },
  { id: "hidden", label: "Hidden" },
];

function seedForm(initial) {
  const form = { ...EMPTY_FORM };
  if (!initial) return form;
  Object.keys(EMPTY_FORM).forEach((key) => {
    if (initial[key] !== undefined && initial[key] !== null) {
      form[key] = initial[key];
    }
  });
  if (!initial.ratingConfirmed) form.rating = "";
  return form;
}

function ClientPhoto({ name, url }) {
  const [failed, setFailed] = useState("");
  const src = url?.startsWith("/api/insights/images/") ? API_BASE_URL + url : url;
  if (!src || failed === src || (!url.startsWith("/") && !url.startsWith("https://"))) {
    return <Avatar name={name} />;
  }
  return <img src={src} alt="" width={44} height={44} referrerPolicy="no-referrer"
    style={{ borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} onError={() => setFailed(src)} />;
}

function Stars({ rating, size = 13 }) {
  if (!rating) return <small>No confirmed rating</small>;
  const value = Math.max(0, Math.min(5, Number(rating) || 0));
  return (
    <span className="stars" aria-label={`${value} out of 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={size}
          fill={index < value ? "currentColor" : "none"}
          strokeWidth={index < value ? 0 : 1.4}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function TestimonialForm({ initial, submitLabel, pending, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => seedForm(initial));

  const upload = useAdminMutation();
  async function uploadPhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 5242880) {
      upload.setError("Choose a JPEG, PNG or WebP up to 5 MB.");
      return;
    }
    const response = await upload.run(() => adminApi.uploadInsightImage(file));
    if (response.ok) setForm(current => ({ ...current, photoUrl: response.result.url }));
  }

  function update(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "order" ? Number(value) || 0 : value,
    }));
  }

  function submit(event) {
    event.preventDefault();
    if (upload.pending || pending) return;
    onSubmit({
      name: form.name.trim(),
      title: form.title.trim(),
      company: form.company.trim(),
      photoUrl: form.photoUrl.trim(),
      content: form.content.trim(),
      ...(form.rating || initial?.ratingConfirmed ? { rating: form.rating ? Number(form.rating) : null } : {}),
      order: Number(form.order) || 0,
    });
  }

  return (
    <form id="testimonial-form" className="stack" onSubmit={submit}>
      <div className="form-grid">
        <Field label="Name" required>
          <input name="name" value={form.name} onChange={update} required maxLength={200} />
        </Field>
        <Field label="Role / title">
          <input name="title" value={form.title} onChange={update} maxLength={200} />
        </Field>
        <Field
          label="Company"
          hint="Shown as the card label on the Client reviews page."
        >
          <input name="company" value={form.company} onChange={update} maxLength={200} />
        </Field>
        <Field label="Client rating (optional)" hint={initial?.rating && !initial.ratingConfirmed
          ? "Previously saved " + initial.rating + "/5. Select only if confirmed by the client."
          : "Only select a score provided by the client."}>
          <select name="rating" value={form.rating} onChange={update}>
            <option value="">No public rating</option>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} / 5
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Display order"
          hint="Lower numbers appear first. The first published review is featured."
        >
          <input name="order" type="number" min="0" value={form.order} onChange={update} />
        </Field>
        <Field label="Client photo (optional)" hint="Only upload approved public photos. JPEG, PNG or WebP up to 5 MB.">
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={pending || upload.pending} onChange={uploadPhoto} />
        </Field>
        <div className="field--full">
          {upload.pending && <p role="status">Uploading photo...</p>}
          {upload.error && <Notice tone="danger">{upload.error}</Notice>}
          {!form.photoUrl.startsWith("/api/insights/images/") && (
            <Field label="Or use a public HTTPS photo URL">
              <input name="photoUrl" type="url" pattern="https://.+" value={form.photoUrl} onChange={update}
                disabled={upload.pending} maxLength={2048} />
            </Field>
          )}
          {form.photoUrl && <Button type="button" disabled={upload.pending}
            onClick={() => { upload.reset(); setForm(current => ({ ...current, photoUrl: "" })); }}>
            Remove photo
          </Button>}
        </div>
        <Field label="Quote" required className="field--full">
          <textarea
            name="content"
            rows={6}
            value={form.content}
            onChange={update}
            maxLength={5000}
            required
          />
        </Field>
      </div>

      <div>
        <span className="field-label">Preview</span>
        <figure className="quote-preview" style={{ marginTop: 8 }}>
          <Stars rating={form.rating} />
          <blockquote style={{ marginTop: 10, fontSize: "1.1rem" }}>
            “{form.content.trim() || "The client quote will appear here."}”
          </blockquote>
          <figcaption>
            <ClientPhoto name={form.name || "Client"} url={form.photoUrl} />
            <div>
              <strong>{form.name || "Client name"}</strong>
              <span>{[form.title, form.company].filter(Boolean).join(" · ") || "Role"}</span>
            </div>
          </figcaption>
        </figure>
      </div>
    </form>
  );
}

export default function AdminTestimonialsPage() {
  const admin = getAdminUser();
  const canWrite = hasPermission(getAdminUser(), ADMIN_PERMISSION.contentWrite);
  const canPublish = hasPermission(admin, ADMIN_PERMISSION.contentPublish);
  const canDelete = hasPermission(admin, ADMIN_PERMISSION.contentDelete);
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);
  const mutation = useAdminMutation();

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, state, sort]);

  const loader = useCallback(
    () =>
      adminApi.testimonials({
        page,
        limit: PAGE_SIZE,
        state,
        search: debouncedSearch,
        sort,
      }),
    [page, state, debouncedSearch, sort],
  );

  const { data, loading, refreshing, error, reload } = useAdminData(loader);
  const testimonials = data?.data || [];

  useEffect(() => {
    if (data && page > Math.max(1, data.pages)) setPage(Math.max(1, data.pages));
  }, [data, page]);

  const publishedHere = testimonials.filter((item) => item.isPublished).length;
  const rated = testimonials.filter((item) => item.ratingConfirmed && Number(item.rating) > 0);
  const averageRating = rated.length
    ? (rated.reduce((sum, item) => sum + Number(item.rating), 0) / rated.length).toFixed(1)
    : "—";
  const filtered = Boolean(debouncedSearch || state);

  async function handleCreate(payload) {
    const result = await mutation.run(() => adminApi.createTestimonial(payload), {
      successMessage: "Testimonial created.",
    });
    if (result.ok) {
      setCreating(false);
      setNotice(
        result.result.data.isPublished ? "Testimonial published." : "Testimonial saved for review.",
      );
      await reload();
    }
  }

  async function handleUpdate(payload) {
    if (!editing) return;
    const result = await mutation.run(
      () => adminApi.updateTestimonial(editing._id, payload),
      { successMessage: "Testimonial updated." },
    );
    if (result.ok) {
      setEditing(null);
      setNotice("Testimonial updated.");
      await reload();
    }
  }

  async function handleToggle(testimonial) {
    const result = await mutation.run(
      () => adminApi.toggleTestimonialPublish(testimonial._id),
      { successMessage: testimonial.isPublished ? "Testimonial hidden." : "Testimonial published." },
    );
    if (result.ok) {
      setNotice(testimonial.isPublished ? "Testimonial hidden." : "Testimonial published.");
      await reload();
    }
  }

  async function handleDelete(testimonial) {
    if (!window.confirm(`Delete the testimonial from ${testimonial.name}?`)) return;
    const result = await mutation.run(
      () => adminApi.deleteTestimonial(testimonial._id),
      { successMessage: "Testimonial deleted." },
    );
    if (result.ok) {
      if (editing?._id === testimonial._id) setEditing(null);
      setNotice("Testimonial deleted.");
      await reload();
    }
  }

  return (
    <AdminState loading={loading} error={error} onRetry={reload}>
      <PageHeader
        eyebrow="CONTENT"
        title="Client words, published with care."
        description="Add approved client feedback, edit the wording, reorder the cards and control what appears on the Client reviews page. The first published review (lowest display order) is featured."
        meta={
          <>
            <span>{data?.total ?? 0} total testimonials</span>
            <span>{publishedHere} published in this view</span>
            <span>{averageRating} average rating here</span>
          </>
        }
        actions={canWrite && (
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null);
              mutation.reset();
              setCreating(true);
            }}
          >
            New testimonial
          </Button>
        )}
      />

      {mutation.error && (
        <div style={{ marginBottom: 14 }}>
          <Notice tone="danger">{mutation.error}</Notice>
        </div>
      )}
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
        <Kpi label="Total feedback" value={data?.total ?? 0} hint="All testimonial records" icon={MessageSquareQuote} />
        <Kpi label="Published here" value={publishedHere} hint="Visible on the website" icon={BadgeCheck} tone="emerald" />
        <Kpi label="Hidden here" value={testimonials.length - publishedHere} hint="Awaiting approval or archived" icon={Star} tone="amber" />
        <Kpi label="Average rating" value={averageRating} hint="From records in this view" icon={Star} tone="gold" />
      </div>

      <div className="filter-chips" style={{ marginBottom: 12 }}>
        {STATE_CHIPS.map((chip) => (
          <button
            key={chip.id || "all"}
            type="button"
            className={state === chip.id ? "chip is-active" : "chip"}
            onClick={() => setState(chip.id)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="toolbar" style={{ marginBottom: 14 }}>
        <label className="search-field">
          <span className="visually-hidden">Search testimonials</span>
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, company or quote…"
          />
        </label>
        <label className="select-field">
          <span className="visually-hidden">Sort testimonials</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort testimonials">
            <option value="newest">Newest first</option>
            <option value="rating">Highest rating</option>
            <option value="order">Display order</option>
            <option value="name">Name</option>
          </select>
        </label>
        {filtered && (
          <Button
            variant="ghost"
            size="sm"
            icon={FilterX}
            onClick={() => {
              setSearch("");
              setState("");
            }}
          >
            Clear
          </Button>
        )}
        <span className="toolbar-meta">{testimonials.length} shown</span>
      </div>

      {testimonials.length === 0 ? (
        <EmptyState
          icon={MessageSquareQuote}
          title={filtered ? "No testimonials match this view" : "No testimonials yet"}
          description={
            filtered
              ? "Try another state or clear the search to see all feedback."
              : "Add approved client feedback to start building the Client reviews page."
          }
          action={
            filtered ? (
              <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setState(""); }}>
                Clear filters
              </Button>
            ) : (
              <Button size="sm" icon={Plus} disabled={!canWrite} onClick={() => setCreating(true)}>
                New testimonial
              </Button>
            )
          }
        />
      ) : (
        <div className="grid-2">
          {testimonials.map((testimonial) => (
            <div key={testimonial._id} className="stack" style={{ gap: 8 }}>
              <figure className="quote-preview">
                <Stars rating={testimonial.ratingConfirmed && testimonial.rating} />
                <blockquote style={{ marginTop: 10 }}>“{testimonial.content}”</blockquote>
                <figcaption>
                  <ClientPhoto name={testimonial.name} url={testimonial.photoUrl} />
                  <div style={{ flex: 1 }}>
                    <strong>{testimonial.name}</strong>
                    <span>
                      {[testimonial.title, testimonial.company].filter(Boolean).join(" · ") ||
                        "Client"}
                    </span>
                  </div>
                  <StatusPill
                    status={testimonial.isPublished ? "emerald" : "slate"}
                    label={testimonial.isPublished ? "Published" : "Hidden"}
                  />
                </figcaption>
              </figure>

              <div className="row row--between wrap">
                <span className="subtle">
                  Added {formatDate(testimonial.createdAt)} · Display order{" "}
                  {testimonial.order ?? 0}
                </span>
                <div className="row wrap">
                  <Button
                    disabled={!canWrite || (testimonial.isPublished && !canPublish)}
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCreating(false);
                      mutation.reset();
                      setEditing(testimonial);
                    }}
                  >
                    Edit
                  </Button>
                  {canPublish && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggle(testimonial)}
                      disabled={mutation.pending}
                    >
                      {testimonial.isPublished ? "Hide" : "Publish"}
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      variant="danger"
                      size="sm"
                      icon={Trash2}
                      onClick={() => handleDelete(testimonial)}
                      disabled={mutation.pending}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminPagination
        page={data?.page || page}
        pages={data?.pages || 1}
        total={data?.total || 0}
        onChange={setPage}
        disabled={loading || refreshing}
      />

      <div className="local-banner" style={{ marginTop: 14 }}>
        <BadgeCheck size={16} aria-hidden="true" />
        <span>
          <strong>Consent first.</strong> Only publishers can make reviews public. Confirm the client has
          approved the exact wording before adding one, and use Hide to remove
          a review from public view at any time.
        </span>
      </div>

      <Drawer
        open={creating}
        onClose={() => setCreating(false)}
        title="Add a testimonial"
        subtitle="Saved to the real testimonials collection."
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button type="submit" form="testimonial-form" disabled={mutation.pending}>
              {mutation.pending ? "Saving…" : "Create testimonial"}
            </Button>
          </>
        }
      >
        <TestimonialForm
          initial={null}
          submitLabel="Create testimonial"
          pending={mutation.pending}
          onSubmit={handleCreate}
          onCancel={() => setCreating(false)}
        />
      </Drawer>

      <Drawer
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit testimonial"
        subtitle={editing?.name || ""}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" form="testimonial-form" disabled={mutation.pending}>
              {mutation.pending ? "Saving…" : "Save changes"}
            </Button>
          </>
        }
      >
        {editing && (
          <TestimonialForm
            key={editing._id}
            initial={editing}
            submitLabel="Save changes"
            pending={mutation.pending}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        )}
      </Drawer>
    </AdminState>
  );
}
