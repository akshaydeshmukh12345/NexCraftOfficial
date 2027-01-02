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

// Editor-only starting copy. Nothing is persisted until an authorised save.
const TERMS_DRAFT = {
  ...EMPTY_FORM,
  title: "Terms & Conditions",
  intro: "These terms describe how to use the NexCraft website and how we plan digital projects with clients. Please review your written proposal for the details of your engagement.",
  sections: [
    { heading: "Using this website", body: "You may browse our services, articles and portfolio to evaluate our work. Please use the forms for genuine enquiries and avoid activities that disrupt the website or interfere with other visitors." },
    { heading: "Enquiries and proposals", body: "An enquiry starts a conversation. Before work begins, we agree on the scope, budget, delivery schedule and the person responsible for approvals. Please flag any difference between your brief and the proposal before accepting it." },
    { heading: "Deliverables and responsibilities", body: "The project proposal identifies what we will deliver and which materials or access we need from you. Please provide accurate information and make sure you have permission to share any copy, logos, footage or other assets." },
    { heading: "Fees and third-party costs", body: "Refer to the accepted quote for fees, payment dates and included expenses. Check whether your budget includes domain names, hosting, paid media, stock assets and software subscriptions. Ask us to clarify any additional costs before approving them." },
    { heading: "Schedules and feedback", body: "We plan delivery around the agreed milestones. Delays in access, content or approvals can affect those dates. Please consolidate feedback through your nominated contact so that we can review changes together." },
    { heading: "Revisions and additional work", body: "Your proposal sets out the review rounds and tasks included. If you request a new feature or a change in direction, we will discuss the impact on cost and delivery before proceeding." },
    { heading: "Ownership and licences", body: "Check the project agreement for rights to final deliverables, working files and reusable components. Third-party fonts, images, music and software may have their own licence terms. Please ask before reusing portfolio material." },
    { heading: "Changes, cancellations and refunds", body: "Send requests to pause or cancel a project in writing with your project reference. We will review completed work, outstanding commitments and any applicable refund arrangements with you under the agreed project terms." },
    { heading: "Handover and ongoing support", body: "The agreed handover plan identifies final files, credentials and documentation. Please check your proposal for any maintenance, hosting, support periods or updates after delivery." },
    { heading: "Privacy and access", body: "Our Privacy Policy describes how we handle personal information. Please keep passwords and sensitive customer information out of public forms and agree on a secure way to share access with our team." },
  ],
  contactTitle: "Questions about these terms?",
  contactBody: "Send us your question and include a project or proposal reference where available.",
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

export default function PrivacyPolicyPage({ terms = false }) {
  const endpoint = terms ? "terms" : "privacy-policy";
  const publicPath = terms ? "/terms" : "/privacy";
  const label = terms ? TERMS_DRAFT.title : EMPTY_FORM.title;
  const admin = getAdminUser();
  const canPublish = hasPermission(admin, ADMIN_PERMISSION.contentPublish);
  const mutation = useAdminMutation();
  const [form, setForm] = useState(() => formFromRecord());
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const loader = useCallback(() => adminApi.legalPage(endpoint), [endpoint]);
  const { data, loading, refreshing, error, reload } = useAdminData(loader);
  const record = data?.data;
  const canWrite = hasPermission(admin, ADMIN_PERMISSION.contentWrite) && (!record?.isPublished || canPublish);

  useEffect(() => {
    if (record) {
      setForm(formFromRecord(terms && !record.exists ? TERMS_DRAFT : record));
    }
  }, [record, terms]);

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
    if (!canWrite || mutation.pending || refreshing) return;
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
      () => adminApi.updateLegalPage(endpoint, payload),
      {
        successMessage: payload.isPublished
          ? label + " published to the public website."
          : label + " saved as an unpublished draft.",
      },
    );

    if (result.ok) {
      const saved = result.result?.data;
      if (saved) setForm(formFromRecord(saved));
      setNotice(result.result?.message || label + " saved.");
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
        title={label}
        description={terms ? "Review the draft against your business practices and obtain legal approval before publishing. Until then, visitors see a general project guide." : "Edit the privacy policy shown on the public website."}
        meta={
          <>
            <span>{record?.isPublished ? "Published" : "Unpublished"}</span>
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
              href={PUBLIC_SITE + publicPath}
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
            description="The label, title and introduction appear above the numbered sections."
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
                  placeholder={label}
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
                hint="Unchecking this and saving removes the published text from the website."
              >
                <span className="check privacy-editor-check">
                  <input
                    type="checkbox"
                    name="isPublished"
                    checked={form.isPublished}
                    onChange={updateField}
                    disabled={!canWrite || !canPublish}
                  />
                  <span>Publish this page on the public website</span>
                </span>
              </Field>
              <Field
                label="Intro / summary"
                className="field--full"
                hint="Use a new line for each paragraph and start bullet points with a dash."
              >
                <textarea
                  name="intro"
                  rows={4}
                  value={form.intro}
                  onChange={updateField}
                  maxLength={8000}
                  disabled={!canWrite}
                  placeholder="Summarise what this page covers."
                />
              </Field>
            </div>
          </Panel>

          <Panel
            title={terms ? "Terms sections" : "Policy sections"}
            description="Each section becomes a numbered part of the page. Use the move arrows to reorder sections."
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
                  <strong>No sections yet.</strong>
                  <p>
                    Add a section for each part of the page, then publish when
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
                          placeholder={terms ? "Scope of work" : "Information we collect"}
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
                          placeholder={"Write the section here.\n\nUse blank lines for new paragraphs and “- ” for bullet points."}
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
            description="Optional closing block for questions about this page."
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
                  placeholder="Tell visitors how to contact you."
                />
              </Field>
            </div>
          </Panel>
        </div>

        {terms && (
          <details className="panel" style={{ padding: 18, overflowWrap: "anywhere" }}>
            <summary style={{ cursor: "pointer" }}>Preview current terms</summary>
            <small>{payloadPreview.kicker}</small>
            <h2>{payloadPreview.title}</h2>
            <small>{payloadPreview.lastUpdated}</small>
            <p style={{ whiteSpace: "pre-line" }}>{payloadPreview.intro}</p>
            {payloadPreview.sections.map((section, index) => (
              <section key={index}>
                <h3>{index + 1}. {section.heading}</h3>
                <p style={{ whiteSpace: "pre-line" }}>{section.body}</p>
              </section>
            ))}
            <h3>{payloadPreview.contactTitle}</h3>
            <p>{payloadPreview.contactEmail}</p>
            <p style={{ whiteSpace: "pre-line" }}>{payloadPreview.contactBody}</p>
          </details>
        )}

        <div className="privacy-editor-savebar">
          <div>
            <strong>{form.isPublished ? "Published changes go live on save." : "Draft mode"}</strong>
            <span>
              {form.isPublished
                ? "Saving publishes this content on " + publicPath + "."
                : "Saving leaves this page unpublished."}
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
