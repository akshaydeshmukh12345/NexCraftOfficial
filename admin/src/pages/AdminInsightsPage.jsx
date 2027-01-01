import { useCallback, useRef, useState } from "react";
import { Bold, ImagePlus, Italic, Link2, List, ListOrdered, Plus, RemoveFormatting, Search, Send, Underline, Unlink, Upload } from "lucide-react";
import { API_BASE_URL } from "../config/urls";
import { adminApi } from "../api";
import { getAdminUser } from "../auth";
import { ADMIN_PERMISSION, hasPermission } from "../permissions";
import useAdminData from "../hooks/useAdminData";
import useAdminMutation from "../hooks/useAdminMutation";
import useDebouncedValue from "../hooks/useDebouncedValue";
import {
  AdminPagination, AdminState, Button, Drawer, Field, Notice, PageHeader, StatusPill,
} from "../components";

const tools = [
  ["Paragraph", "formatBlock", "p"], ["H2", "formatBlock", "h2"], ["H3", "formatBlock", "h3"],
  ["Bold", "bold", Bold], ["Italic", "italic", Italic], ["Underline", "underline", Underline],
  ["Numbered list", "insertOrderedList", ListOrdered], ["Bullet list", "insertUnorderedList", List],
  ["Add or edit link", "createLink", Link2], ["Remove link", "unlink", Unlink],
  ["Insert image", "insertImage", ImagePlus], ["Clear formatting", "removeFormat", RemoveFormatting],
];

function slugify(title) {
  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function webUrl(value) {
  return /^https?:\/\//i.test(value) && URL.canParse(value);
}

// Treat clipboard HTML as text. Only emit formatting the article API preserves.
function inlineMarkdown(source) {
  const text = source.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const tokens = [];
  const open = [];
  let cursor = 0;
  for (const match of text.matchAll(/\\[*_\\]|\*+|_+/g)) {
    const marker = match[0];
    const index = match.index;
    tokens.push(text.slice(cursor, index));
    cursor = index + marker.length;
    if (marker.startsWith("\\")) {
      tokens.push(marker.slice(1));
      continue;
    }
    const before = text[index - 1] || "";
    const after = text[cursor] || "";
    if (marker.length > 3 || (marker[0] === "_" && /\w/.test(before) && /\w/.test(after))) {
      tokens.push(marker);
      continue;
    }

    // A run of three stars can close italic and bold together.
    let count = marker.length;
    while (count && /\S/.test(before) && open.length) {
      const last = open.at(-1);
      if (last.char !== marker[0] || last.size > count) break;
      open.pop();
      tokens[last.index] = "<" + last.tag + ">";
      tokens.push("</" + last.tag + ">");
      count -= last.size;
    }
    while (count && /\S/.test(after)) {
      const size = count >= 2 ? 2 : 1;
      open.push({ char: marker[0], size, tag: size === 2 ? "strong" : "em", index: tokens.length });
      tokens.push(marker.slice(0, size));
      count -= size;
    }
    tokens.push(marker.slice(0, count));
  }
  return tokens.join("") + text.slice(cursor);
}

function markdownBlocks(source) {
  const blocks = [];
  let group = null;
  for (const line of source.replace(/\r\n?/g, "\n").split("\n")) {
    if (!line.trim()) {
      group = null;
      continue;
    }
    const heading = line.match(/^\s*(#{1,3})[ \t]+(.+)$/);
    if (heading) {
      const tag = "h" + heading[1].length;
      blocks.push({ tag, lines: [heading[2].trim().replace(/\s+#+$/, "")] });
      group = null;
      continue;
    }

    // Only an explicit marker followed by whitespace starts a list item.
    const item = line.match(/^\s*([-+*]|\d{1,9}[.)])[ \t]+(\S.*)$/);
    const tag = !item ? "p" : /^\d/.test(item[1]) ? "ol" : "ul";
    if (group?.tag !== tag) {
      group = { tag, lines: [] };
      blocks.push(group);
    }
    group.lines.push(item ? item[2].trim() : line.trim());
  }
  return blocks.map(({ tag, lines }) => {
    const body = tag === "ul" || tag === "ol"
      ? lines.map(line => "<li>" + inlineMarkdown(line) + "</li>").join("")
      : inlineMarkdown(lines.join("\n")).replaceAll("\n", "<br>");
    return "<" + tag + ">" + body + "</" + tag + ">";
  });
}

function pasteArticle(event) {
  event.preventDefault();
  const editor = event.currentTarget;
  const source = event.clipboardData.getData("text/markdown") || event.clipboardData.getData("text/plain");
  const blocks = markdownBlocks(source);
  if (!blocks.length) return;

  const selection = window.getSelection();
  if (!selection.rangeCount || !editor.contains(selection.getRangeAt(0).commonAncestorContainer)) return;
  const range = selection.getRangeAt(0);
  const empty = !editor.textContent.trim() && !editor.querySelector("img");
  if (!empty && blocks.length === 1 && blocks[0].startsWith("<p>") && !/[\r\n]/.test(source.trim())) {
    // Keep a short inline paste inside the current paragraph or toolbar-created list item.
    document.execCommand("insertHTML", false, inlineMarkdown(source));
    return;
  }

  // Insert whole blocks at the editor root, outside any active list or heading.
  if (empty) range.selectNodeContents(editor);
  range.deleteContents();
  let block = range.startContainer;
  while (block !== editor && block.parentNode !== editor) block = block.parentNode;
  if (block !== editor && block.nodeType === Node.ELEMENT_NODE) {
    const tail = range.cloneRange();
    tail.setEndAfter(block);
    const right = tail.extractContents();
    range.setStartAfter(block);
    range.collapse(true);
    if (right.textContent.trim() || right.querySelector("img")) range.insertNode(right);
    if (!block.textContent.trim() && !block.querySelector("img")) block.remove();
  }
  const fragment = range.createContextualFragment(blocks.join(""));
  const last = fragment.lastChild;
  range.insertNode(fragment);
  const end = last.lastElementChild?.tagName === "LI" ? last.lastElementChild : last;
  selection.collapse(end, end.childNodes.length);
}

function InsightForm({ article, categories, canPublish, onClose, onSaved, mutation }) {
  const editor = useRef(null);
  const fileInput = useRef(null);
  const savedId = useRef(article._id);
  const saving = useRef(false);
  const [title, setTitle] = useState(article.title || "");
  const [slug, setSlug] = useState(article.slug ?? null);
  const [excerpt, setExcerpt] = useState(article.excerpt || "");
  const [image, setImage] = useState(article.image || "");
  const [failedPreview, setFailedPreview] = useState("");
  const [insert, setInsert] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const upload = useAdminMutation();
  const busy = upload.pending || mutation.pending;
  const cover = image.trim();
  const preview = /^\/api\/insights\/images\/[a-f0-9]{24}$/.test(cover)
    ? API_BASE_URL + cover : webUrl(cover) ? cover : "";

  const attachEditor = useCallback((node) => {
    editor.current = node;
    if (node) node.innerHTML = article.content || "<p><br></p>";
  }, [article.content]);

  function format(command, value) {
    const selection = window.getSelection();
    editor.current.focus();
    if (!selection.rangeCount || !editor.current.contains(selection.anchorNode)) return;
    const range = selection.getRangeAt(0).cloneRange();
    const start = range.startContainer;
    const anchor = (start.nodeType === 1 ? start : start.parentElement).closest("a");
    if (anchor && (range.collapsed || anchor.contains(range.endContainer))) {
      if (command === "unlink" || command === "createLink") range.selectNodeContents(anchor);
    }
    if (command === "createLink" || command === "insertImage") {
      setInsert({ command, range, url: command === "createLink" ? anchor?.getAttribute("href") || "" : "" });
      return;
    }
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand(command, false, value);
  }

  function finishInsert(apply) {
    const { range, command, url } = insert;
    editor.current.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    if (apply) {
      if (command === "createLink" && range.collapsed) {
        const text = document.createTextNode(url.trim());
        range.insertNode(text);
        range.selectNodeContents(text);
      }
      document.execCommand(command, false, url.trim());
    }
    setInsert(null);
  }

  async function uploadCover(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file || busy) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      upload.setError("Choose a JPEG, PNG or WebP image up to 5 MB.");
      return;
    }
    const response = await upload.run(() => adminApi.uploadInsightImage(file));
    if (response.ok) {
      setFailedPreview("");
      setImage(response.result.url);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || saving.current || insert) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const publish = canPublish && !article.isPublished && event.nativeEvent.submitter?.value === "publish";
    const cleanSlug = slugify(slug || title);
    if (!title.trim() || !fields.category.trim() || !excerpt.trim()) {
      return mutation.setError("Enter a title, category and excerpt.");
    }
    if (!cleanSlug) return mutation.setError("Use letters A–Z or numbers in the slug.");
    if (cover && !preview) return mutation.setError("Enter an HTTP or HTTPS cover image URL or upload an image.");
    if (!editor.current.textContent.trim() && !editor.current.querySelector("img[src]")) {
      editor.current.focus();
      return mutation.setError("Write some article content before saving.");
    }
    const payload = {
      ...fields, title, slug: cleanSlug, excerpt, image: cover, content: editor.current.innerHTML,
      tags: fields.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      readTime: Number(fields.readTime), featured: fields.featured === "on",
    };
    saving.current = true;
    setPublishing(publish);
    const response = await mutation.run(async () => {
      const saved = savedId.current
        ? await adminApi.updateInsight(savedId.current, payload)
        : await adminApi.createInsight(payload);
      savedId.current = saved.data._id;
      if (publish) {
        try {
          await adminApi.publishInsight(savedId.current, true);
        } catch (error) {
          throw new Error("Article saved. Publication could not be confirmed. " + error.message);
        }
      }
    });
    saving.current = false;
    setPublishing(false);
    if (response.ok) onSaved(publish ? "Article published." : article.isPublished ? "Changes saved." : "Draft saved.");
  }

  return (
    <Drawer open width="insight" title={article._id ? "Edit article" : "New article"}
      subtitle={article.isPublished ? "Published · Changes will be visible on the website" : "Draft · Private until published"}
      onClose={() => { if (!busy) onClose(savedId.current); }}
      footer={<div className="insight-actions">
        {mutation.error && <Notice tone="danger">{mutation.error}</Notice>}
        <div className="row">
          <Button type="submit" form="insight-form" disabled={busy || !!insert}
            variant={canPublish && !article.isPublished ? "ghost" : "primary"}>
            {upload.pending ? "Uploading…" : mutation.pending && !publishing ? "Saving…" : article.isPublished ? "Save changes" : "Save draft"}
          </Button>
          {canPublish && !article.isPublished &&
            <Button type="submit" form="insight-form" value="publish" icon={Send} disabled={busy || !!insert}>
              {publishing ? "Publishing…" : "Publish"}
            </Button>}
        </div>
      </div>}>
      <form id="insight-form" className="insight-form" onSubmit={submit} aria-busy={busy}>
        <fieldset disabled={mutation.pending}>
          <legend>Basic Information</legend>
          <div className="form-grid">
            <Field label="Article title" required className="field--full">
              <input className="insight-title" required maxLength={200} value={title}
                placeholder="Give your article a title" onChange={e => setTitle(e.target.value)} />
            </Field>
            <Field label="Slug" hint="Generated from the title. Clear to regenerate.">
              <input value={slug ?? slugify(title)} maxLength={200} placeholder="article-title"
                onChange={e => setSlug(e.target.value)} onBlur={() => setSlug(slugify(slug || "") || null)} />
            </Field>
            <Field label="Category" required>
              <input name="category" list="insight-categories" required defaultValue={article.category} placeholder="Choose or enter a category" />
              <datalist id="insight-categories">
                {categories.map(name => <option key={name} value={name} />)}
              </datalist>
            </Field>
            <Field label="Author"><input name="author" maxLength={120} defaultValue={article.author || "NexCraft"} /></Field>
            <Field label="Reading time (minutes)" required>
              <input name="readTime" type="number" min="1" max="120" required defaultValue={article.readTime || 1} />
            </Field>
            <Field label="Tags" hint="Separate tags with commas.">
              <input name="tags" placeholder="Design, Strategy" defaultValue={article.tags?.join(", ")} />
            </Field>
            <label className="insight-toggle">
              <input type="checkbox" role="switch" name="featured" defaultChecked={article.featured} /> Featured article
            </label>
          </div>
        </fieldset>
        <fieldset disabled={busy}>
          <legend>Cover Image</legend>
          <div className="insight-cover">
            <div className="insight-preview">
              {preview && preview !== failedPreview
                ? <img key={preview} src={preview} alt="Article cover preview" referrerPolicy="no-referrer" onError={() => setFailedPreview(preview)} />
                : <ImagePlus size={26} aria-hidden="true" />}
            </div>
            <div className="stack">
              <Field label="Cover image URL" hint="Use a direct image URL or upload a JPEG, PNG or WebP up to 5 MB.">
                <input value={image} maxLength={2048} placeholder="https://" onChange={e => {
                  setImage(e.target.value); setFailedPreview(""); upload.reset();
                }} />
              </Field>
              <input hidden type="file" ref={fileInput} accept="image/jpeg,image/png,image/webp" onChange={uploadCover} />
              <div className="row">
                <Button variant="ghost" size="sm" icon={Upload} onClick={() => fileInput.current.click()}>
                  {upload.pending ? "Uploading…" : cover ? "Replace image" : "Upload image"}
                </Button>
                {cover && <Button variant="plain" size="sm" onClick={() => { setImage(""); upload.reset(); }}>Remove</Button>}
              </div>
              {cover && (!preview || preview === failedPreview) && <span role="status">Preview unavailable. Check the image URL.</span>}
              {upload.error && <Notice tone="danger">{upload.error}</Notice>}
            </div>
          </div>
        </fieldset>
        <fieldset disabled={mutation.pending}>
          <legend>Article Summary</legend>
          <Field label="Excerpt" required hint={excerpt.length + " / 500 characters"}>
            <textarea rows={5} required maxLength={500} value={excerpt} placeholder="What will readers learn?"
              onChange={e => setExcerpt(e.target.value)} />
          </Field>
        </fieldset>
        <fieldset disabled={mutation.pending} className="insight-writing">
          <legend>Article Content</legend>
          <div className="insight-editor">
            <div className="insight-toolbar">
              <div role="group" aria-label="Text formatting">
                {tools.map(([label, command, Icon]) => (
                  <button key={label} type="button" aria-label={label} title={label} disabled={!!insert}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => format(command, typeof Icon === "string" ? Icon : undefined)}>
                    {typeof Icon === "string" ? label : <Icon size={16} aria-hidden="true" />}
                  </button>
                ))}
              </div>
              {insert && <div className="insight-insert" onKeyDown={event => {
                if (event.key === "Enter" && event.target.tagName !== "INPUT") return;
                if (event.key === "Enter" || event.key === "Escape") {
                  event.preventDefault();
                  event.stopPropagation();
                  if (event.key === "Escape") finishInsert(false);
                  else if (webUrl(insert.url.trim())) finishInsert(true);
                }
              }}>
                <input className="input" type="url" autoFocus aria-label={insert.command === "createLink" ? "Link URL" : "Image URL"}
                  value={insert.url} placeholder={insert.command === "createLink" ? "https://example.com" : "https://example.com/image.jpg"}
                  onChange={e => setInsert({ ...insert, url: e.target.value })} />
                <Button size="sm" disabled={!webUrl(insert.url.trim())} onClick={() => finishInsert(true)}>Apply</Button>
                <Button size="sm" variant="ghost" onClick={() => finishInsert(false)}>Cancel</Button>
                {insert.url && !webUrl(insert.url.trim()) && <small role="status">Enter an HTTP or HTTPS URL.</small>}
              </div>}
            </div>
            <div className="insight-copy" ref={attachEditor} contentEditable={!mutation.pending && !insert}
              role="textbox" aria-label="Article content" aria-required="true" aria-multiline="true"
              onDrop={e => e.preventDefault()} onPaste={pasteArticle} />
          </div>
        </fieldset>
      </form>
    </Drawer>
  );
}

export default function AdminInsightsPage() {
  const user = getAdminUser();
  const write = hasPermission(user, ADMIN_PERMISSION.contentWrite);
  const publish = hasPermission(user, ADMIN_PERMISSION.contentPublish);
  const remove = hasPermission(user, ADMIN_PERMISSION.contentDelete);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [viewing, setViewing] = useState(null);
  const [filters, setFilters] = useState({ state: "", category: "", search: "" });
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(filters.search, 300);
  const { state, category } = filters;
  const loader = useCallback(() => adminApi.insights({ state, category, search, page, limit: 10 }),
    [state, category, search, page]);
  const { data, loading, refreshing, error, reload } = useAdminData(loader);
  const mutation = useAdminMutation();
  const categories = data?.categories || [];

  function filter(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
    setPage(1);
  }

  function edit(article) {
    setNotice("");
    mutation.reset();
    setEditing(article);
  }

  async function change(task) {
    setNotice("");
    const response = await mutation.run(task);
    if (response.ok) {
      setEditing(null);
      setPage(1);
      reload();
    }
  }

  return (
    <AdminState loading={loading} error={error} onRetry={reload}>
      <PageHeader title="Insights" description="Draft, review and publish articles."
        actions={write && <Button icon={Plus} disabled={mutation.pending} onClick={() => edit({})}>New article</Button>} />
      {notice && <Notice tone="success">{notice}</Notice>}
      {!editing && mutation.error && <Notice tone="danger">{mutation.error}</Notice>}
      <div className="toolbar">
        <label className="search-field">
          <Search size={15} />
          <input type="search" name="search" aria-label="Search insights" placeholder="Search insights"
            value={filters.search} onChange={filter} />
        </label>
        <label className="select-field">
          <select name="state" aria-label="Publication state" value={state} onChange={filter}>
            <option value="">All articles</option><option value="draft">Drafts</option>
            <option value="published">Published</option>
          </select>
        </label>
        <label className="select-field">
          <select name="category" aria-label="Category" value={category} onChange={filter}>
            <option value="">All categories</option>
            {categories.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Article</th><th>Category</th><th>State</th><th>Actions</th></tr></thead>
          <tbody>
            {!data?.data.length && <tr><td className="table-empty" colSpan={4}>No articles found</td></tr>}
            {data?.data.map((item) => (
              <tr key={item._id}>
                <td><span className="cell-title">{item.title}</span>
                  <span className="cell-sub">/{item.slug}{item.featured && " · Featured"}</span></td>
                <td>{item.category}</td>
                <td><StatusPill status={item.isPublished ? "emerald" : "slate"}
                  label={item.isPublished ? "Published" : "Draft"} /></td>
                <td className="cell-actions">
                  <Button size="sm" variant="ghost" onClick={() => setViewing(item)}>View</Button>
                  {write && (!item.isPublished || publish) &&
                    <Button size="sm" variant="ghost" onClick={() => edit(item)}>Edit</Button>}
                  {publish && <Button size="sm" variant="ghost" disabled={mutation.pending || refreshing}
                    onClick={() => change(() => adminApi.publishInsight(item._id, !item.isPublished))}>
                    {item.isPublished ? "Unpublish" : "Publish"}
                  </Button>}
                  {remove && <Button size="sm" variant="ghost" disabled={mutation.pending || refreshing}
                    onClick={() => {
                      if (window.confirm("Delete “" + item.title + "”?")) change(() => adminApi.deleteInsight(item._id));
                    }}>Delete</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdminPagination page={page} pages={data?.pages || 1} total={data?.total || 0}
        onChange={setPage} disabled={refreshing} />
      {editing && <InsightForm article={editing} categories={categories} mutation={mutation} canPublish={publish}
        onClose={id => { edit(null); if (id) reload(); }}
        onSaved={message => { edit(null); setNotice(message); setPage(1); reload(); }} />}
      <Drawer open={!!viewing} title={viewing?.title} onClose={() => setViewing(null)}>
        {viewing && <article>
          <p>{viewing.category} · {viewing.author} · {viewing.readTime} min read</p>
          {viewing.image && <img className="case-thumb" alt={viewing.title}
            src={viewing.image.startsWith("/api/") ? API_BASE_URL + viewing.image : viewing.image} />}
          <p>{viewing.excerpt}</p>
          <p>{viewing.tags.join(", ")}</p>
          <div dangerouslySetInnerHTML={{ __html: viewing.content }} />
        </article>}
      </Drawer>
    </AdminState>
  );
}
