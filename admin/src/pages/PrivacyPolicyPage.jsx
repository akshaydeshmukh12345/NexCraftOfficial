import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { adminApi } from "../api";
import { getAdminUser } from "../auth";
import useAdminData from "../hooks/useAdminData";
import useAdminMutation from "../hooks/useAdminMutation";
import {
  AdminState,
  Button,
  Field,
  Notice,
  PageHeader,
  Panel,
  StatusPill,
} from "../components";
import { formatDateTime } from "../format";
import { ADMIN_PERMISSION, hasPermission } from "../permissions";

import { PUBLIC_SITE_URL as PUBLIC_SITE } from "../config/urls";

const EMPTY_FORM = {
  kicker: "NEXCRAFT STUDIO / LEGAL",
  title: "Privacy Policy",
  intro: "",
  lastUpdated: "",
  contactTitle: "Contact us",
  contactBody: "",
  contactEmail: "supportnexcraft@gmail.com",
  isPublished: false,
  sections: [],
};

let sectionKeySeed = 0;
function makeSection(seed = {}) {
  sectionKeySeed += 1;
  return {
    _key: `privacy-section-${sectionKeySeed}`,
    heading: seed.heading || "",
    body: seed.body || "",
  };
}

function formFromRecord(record = {}) {
  return {
    kicker: record.kicker || EMPTY_FORM.kicker,
    title: record.title || EMPTY_FORM.title,
    intro: record.intro || "",
    lastUpdated: record.lastUpdated || "",
    contactTitle: record.contactTitle || "",
    contactBody: record.contactBody || "",
    contactEmail: record.contactEmail || "",
    isPublished: Boolean(record.isPublished),
    sections: (record.sections || []).map((section) => makeSection(section)),
  };
}

function payloadFromForm(form) {
  return {
    kicker: form.kicker.trim(),
    title: form.title.trim(),
    intro: form.intro.trim(),
    lastUpdated: form.lastUpdated.trim(),
    contactTitle: form.contactTitle.trim(),
    contactBody: form.contactBody.trim(),
    contactEmail: form.contactEmail.trim(),
    isPublished: Boolean(form.isPublished),
    sections: form.sections
      .map((section) => ({
        heading: section.heading.trim(),
        body: section.body.trim(),
      }))
      .filter((section) => section.heading || section.body),
  };
}

function validateForm(payload) {
  if (!payload.title) return "Add a page title.";
  if (payload.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.contactEmail)) {
    return "The contact email must be a valid email address.";
  }
  const incomplete = payload.sections.findIndex(
    (section) => !section.heading || !section.body,
  );
  if (incomplete !== -1) {
    return `Section ${incomplete + 1} needs both a heading and body copy.`;
  }
  if (payload.isPublished && payload.sections.length === 0) {
    return "Add at least one section before publishing the page.";
  }
  return "";
}

export default function PrivacyPolicyPage() {
  const admin = getAdminUser();
  const canPublish = hasPermission(admin, ADMIN_PERMISSION.contentPublish);
  const mutation = useAdminMutation();
  const [form, setForm] = useState(() => formFromRecord());
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const loader = useCallback(() => adminApi.privacyPolicy(), []);
  const { data, loading, refreshing, error, reload } = useAdminData(loader);
  const record = data?.data;
  const canWrite = hasPermission(admin, ADMIN_PERMISSION.contentWrite) && (!record?.isPublished || canPublish);

  useEffect(() => {
    if (record) {
      setForm(formFromRecord(record));
    }
  }, [record]);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function updateSection(index, field, value) {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, sectionIndex) =>
        sectionIndex === index ? { ...section, [field]: value } : section,
      ),
    }));
  }

  function addSection() {
    setForm((current) => ({
      ...current,
      sections: [...current.sections, makeSection()],
    }));
  }

  function removeSection(index) {
    setForm((current) => ({
      ...current,
      sections: current.sections.filter((_, sectionIndex) => sectionIndex !== index),
    }));
  }

  function moveSection(index, direction) {
    const nextIndex = index + direction;
    setForm((current) => {
      if (nextIndex < 0 || nextIndex >= current.sections.length) return current;
      const sections = [...current.sections];
      const [item] = sections.splice(index, 1);
      sections.splice(nextIndex, 0, item);
      return { ...current, sections };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canWrite) return;
    setNotice("");
    setFormError("");
    mutation.reset();

    const payload = payloadFromForm(form);
    const validationError = validateForm(payload);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const result = await mutation.run(
      () => adminApi.updatePrivacyPolicy(payload),
      {
        successMessage: payload.isPublished
          ? "Privacy Policy published to the public website."
          : "Privacy Policy draft saved. The public page keeps the unpublished reference state.",
      },
    );

    if (result.ok) {
      const saved = result.result?.data;
      if (saved) setForm(formFromRecord(saved));
      setNotice(result.result?.message || "Privacy Policy saved.");
      reload();
    }
  }

  const payloadPreview = payloadFromForm(form);
  const wordCount = payloadPreview.sections
    .map((section) => `${section.heading} ${section.body}`)
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <AdminState loading={loading} error={error} onRetry={reload}>
      <PageHeader
        eyebrow="CONTENT · LEGAL"
        title="Privacy Policy page."
        description="Edit the privacy policy shown on the public website. Until it is published, visitors see the unpublished reference state."
        meta={
          <>
            <span>{record?.isPublished ? "Published" : "Unpublished reference state"}</span>
            <span>{payloadPreview.sections.length} section{payloadPreview.sections.length === 1 ? "" : "s"}</span>
            <span>{wordCount} words</span>
            {record?.updatedAt && <span>Last saved {formatDateTime(record.updatedAt)}</span>}
          </>
        }
        actions={
          <>
            <Button
              variant="ghost"
              icon={ExternalLink}
              href={`${PUBLIC_SITE}/privacy`}
              target="_blank"
              rel="noreferrer"
            >
              View public page
            </Button>
            <StatusPill
              status={form.isPublished ? "emerald" : "slate"}
              label={form.isPublished ? "Published" : "Draft / unpublished"}
            />
          </>
        }
      />

      {!canWrite && (
        <div style={{ marginBottom: 14 }}>
          <Notice tone="info">
            Your account can view this page but does not have permission to edit
            content.
          </Notice>
        </div>
      )}

      {formError && (
        <div style={{ marginBottom: 14 }}>
          <Notice tone="danger">{formError}</Notice>
        </div>
      )}

      {mutation.error && (
        <div style={{ marginBottom: 14 }}>
          <Notice tone="danger">{mutation.error}</Notice>
        </div>
      )}

      {(mutation.success || notice) && (
        <div style={{ marginBottom: 14 }}>
          <Notice
            tone="success"
            action={
              <button
                type="button"
                className="button button--plain button--sm"
                onClick={() => {
                  setNotice("");
                  mutation.reset();
                }}
              >
                Dismiss
              </button>
            }
          >
            {mutation.success || notice}
          </Notice>
        </div>
      )}

      <form className="privacy-editor" onSubmit={handleSubmit}>
        <div className="stack">
          <Panel
            title="Page heading"
            description="The kicker and title sit above the policy content on the dark green legal artboard."
          >
            <div className="form-grid">
              <Field label="Kicker" hint="Small uppercase label above the title.">
                <input
                  name="kicker"
                  value={form.kicker}
                  onChange={updateField}
                  maxLength={80}
                  disabled={!canWrite}
                  placeholder="NEXCRAFT STUDIO / LEGAL"
                />
              </Field>
              <Field label="Title" required>
                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  maxLength={160}
                  required
                  disabled={!canWrite}
                  placeholder="Privacy Policy"
                />
              </Field>
              <Field
                label="Last updated label"
                hint="Optional. Shown beside the title, e.g. “Last updated 20 December 2026”."
              >
                <input
                  name="lastUpdated"
                  value={form.lastUpdated}
                  onChange={updateField}
                  maxLength={80}
                  disabled={!canWrite}
                  placeholder="Last updated 20 December 2026"
                />
              </Field>
              <Field
                label="Publishing state"
                hint="Only published policies replace the reference placeholder on the public page."
              >
                <span className="check privacy-editor-check">
                  <input
                    type="checkbox"
                    name="isPublished"
                    checked={form.isPublished}
                    onChange={updateField}
                    disabled={!canWrite || !canPublish}
                  />
                  <span>Publish this policy on the public website</span>
                </span>
              </Field>
              <Field
                label="Intro / summary"
                className="field--full"
                hint="Supports blank-line paragraphs, bullet or numbered lists, **bold**, *italic*, links and ## subheadings."
              >
                <textarea
                  name="intro"
                  rows={4}
                  value={form.intro}
                  onChange={updateField}
                  maxLength={8000}
                  disabled={!canWrite}
                  placeholder="A short plain-language summary of how NexCraft handles personal information."
                />
              </Field>
            </div>
          </Panel>

          <Panel
            title="Policy sections"
            description="Each section becomes a numbered part of the policy. Use the move arrows to reorder sections."
            actions={
              <Button
                size="sm"
                variant="ghost"
                icon={Plus}
                onClick={addSection}
                disabled={!canWrite || form.sections.length >= 30}
              >
                Add section
              </Button>
            }
          >
            {form.sections.length === 0 ? (
              <div className="privacy-editor-empty">
                <ShieldCheck size={22} aria-hidden="true" />
                <div>
                  <strong>No policy sections yet.</strong>
                  <p>
                    Add a section for each part of the policy, then publish when
                    the copy is approved.
                  </p>
                </div>
              </div>
            ) : (
              <div className="stack">
                {form.sections.map((section, index) => (
                  <section className="privacy-editor-section" key={section._key}>
                    <header className="privacy-editor-section__head">
                      <span className="privacy-editor-section__number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <strong>{section.heading.trim() || "Untitled section"}</strong>
                      <div className="privacy-editor-section__actions">
                        <button
                          type="button"
                          className="button button--plain button--sm button--icon"
                          onClick={() => moveSection(index, -1)}
                          disabled={!canWrite || index === 0}
                          aria-label={`Move section ${index + 1} up`}
                          title="Move up"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          className="button button--plain button--sm button--icon"
                          onClick={() => moveSection(index, 1)}
                          disabled={!canWrite || index === form.sections.length - 1}
                          aria-label={`Move section ${index + 1} down`}
                          title="Move down"
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          className="button button--plain button--sm button--icon"
                          onClick={() => removeSection(index)}
                          disabled={!canWrite}
                          aria-label={`Remove section ${index + 1}`}
                          title="Remove section"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </header>
                    <div className="form-grid">
                      <Field label="Section heading" required className="field--full">
                        <input
                          value={section.heading}
                          onChange={(event) =>
                            updateSection(index, "heading", event.target.value)
                          }
                          maxLength={180}
                          disabled={!canWrite}
                          placeholder="Information we collect"
                        />
                      </Field>
                      <Field
                        label="Section body"
                        required
                        className="field--full"
                        hint="Text is rendered safely on the public page; HTML is shown as plain text."
                      >
                        <textarea
                          rows={7}
                          value={section.body}
                          onChange={(event) =>
                            updateSection(index, "body", event.target.value)
                          }
                          maxLength={20000}
                          disabled={!canWrite}
                          placeholder={"Write the policy copy here.\n\nUse blank lines for new paragraphs and “- ” for bullet points."}
                        />
                      </Field>
                    </div>
                  </section>
                ))}
              </div>
            )}
          </Panel>

          <Panel
            title="Contact block"
            description="Optional closing block for privacy questions or data requests."
          >
            <div className="form-grid">
              <Field label="Contact heading">
                <input
                  name="contactTitle"
                  value={form.contactTitle}
                  onChange={updateField}
                  maxLength={160}
                  disabled={!canWrite}
                  placeholder="Contact us"
                />
              </Field>
              <Field label="Contact email" hint="Shown as a mailto link when provided.">
                <input
                  name="contactEmail"
                  type="email"
                  value={form.contactEmail}
                  onChange={updateField}
                  maxLength={200}
                  disabled={!canWrite}
                  placeholder="supportnexcraft@gmail.com"
                />
              </Field>
              <Field
                label="Contact instructions"
                className="field--full"
                hint="Supports the same simple formatting as policy sections."
              >
                <textarea
                  name="contactBody"
                  rows={4}
                  value={form.contactBody}
                  onChange={updateField}
                  maxLength={8000}
                  disabled={!canWrite}
                  placeholder="Questions about this policy or your personal data can be sent to us by email."
                />
              </Field>
            </div>
          </Panel>
        </div>

        <div className="privacy-editor-savebar">
          <div>
            <strong>{form.isPublished ? "Published changes go live on save." : "Draft mode"}</strong>
            <span>
              {form.isPublished
                ? "Visitors will see this content on /privacy as soon as you save."
                : "Saving keeps the unpublished reference state on /privacy."}
            </span>
          </div>
          <Button
            type="submit"
            icon={Save}
            disabled={!canWrite || mutation.pending || refreshing}
          >
            {mutation.pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </AdminState>
  );
}
