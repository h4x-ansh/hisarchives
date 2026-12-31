"use strict";
// HisArchives Studio: log in, then add, edit, hide or delete archives and journal entries.
// It uses the owner's login and the public key. The secret service_role key must never go in here.

const root = document.getElementById("app");
const SETTINGS = "studio.settings";
let db = null;

// ─── Small helpers ────────────────────────────────────────────────────────────

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
    else if (key === "class") el.className = value;
    else if (key === "value") el.value = value;
    else if (key === "style") el.style.cssText = value;
    else el.setAttribute(key, value === true ? "" : value);
  }
  el.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return el;
}

const show = (...nodes) => {
  goBack = null;
  root.replaceChildren(...nodes);
  scrollTo(0, 0);
};

let toastTimer;
function toast(text) {
  const el = document.getElementById("toast");
  el.textContent = text;
  el.dataset.on = "";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => delete el.dataset.on, 2600);
}

function ask(title, text, yes, no) {
  return new Promise((resolve) => {
    // Answers at the click, not at the dialog's own "close" event: that one waits while the window is hidden.
    const answer = (value) => (box.remove(), resolve(value));
    const box = h(
      "dialog",
      { oncancel: () => answer(false) },
      h("h2", {}, title),
      h("p", {}, text),
      h("div", { class: "acts" }, h("button", { class: "btn", type: "button", onclick: () => answer(false) }, no), h("button", { class: "btn quiet", type: "button", onclick: () => answer(true) }, yes))
    );
    document.body.append(box);
    box.showModal();
  });
}

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function niceDate(date) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? "" : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(parsed);
}

function plain(error) {
  const text = error?.message || String(error);
  if (/fetch|network/i.test(text)) return "Could not reach the database. Check your internet and try again.";
  if (/invalid login/i.test(text)) return "Wrong email or password.";
  if (/not confirmed/i.test(text)) return "This login is not confirmed yet. In Supabase, make the user again with Auto Confirm ticked.";
  if (/invalid api key|no api key/i.test(text)) return "Supabase did not accept the key. Check the project settings.";
  if (/row-level security|permission denied/i.test(text)) return "This login is not allowed to change the site.";
  if (/jwt|refresh token/i.test(text)) return "You were logged out. Log in again.";
  return text;
}

// ─── Unsaved changes ──────────────────────────────────────────────────────────

let dirty = false;
addEventListener("beforeunload", (event) => {
  if (dirty) event.preventDefault();
});
async function leave() {
  if (dirty && !(await ask("Leave without saving?", "Your changes here will be lost.", "Leave", "Keep editing"))) return false;
  dirty = false;
  return true;
}

// On the phone, the back button closes a question, then leaves the form, then the app.
let goBack = null;
window.Capacitor?.Plugins?.App?.addListener("backButton", async () => {
  const open = document.querySelector("dialog[open]");
  if (open) open.dispatchEvent(new Event("cancel"));
  else if (goBack) goBack();
  else window.Capacitor.Plugins.App.minimizeApp();
});

// ─── Way in ───────────────────────────────────────────────────────────────────

function readUrl(text) {
  const value = text.trim();
  if (/^[a-z0-9]{20}$/.test(value)) return `https://${value}.supabase.co`;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.hostname === "localhost" ? url.origin : null;
  } catch {
    return null;
  }
}

function isSecretKey(key) {
  if (key.startsWith("sb_secret_")) return true;
  try {
    return JSON.parse(atob(key.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role";
  } catch {
    return false;
  }
}

function gate(title, text, fields, button, submit, extra) {
  const error = h("p", { class: "err", role: "alert" });
  const go = h("button", { class: "btn", type: "submit" }, button);
  const form = h("form", { novalidate: true }, h("p", { class: "logo" }, "hisarchives.xyz"), h("h1", {}, title), h("p", {}, text), fields, error, h("div", { class: "acts" }, go, extra));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    go.disabled = true;
    try {
      await submit();
    } catch (problem) {
      error.textContent = plain(problem);
    }
    go.disabled = false;
  });
  show(h("div", { class: "gate" }, form));
  form.querySelector("input")?.focus();
}

function field(label, input, hint) {
  return h("label", { class: "f" }, label, input, hint && h("small", {}, hint));
}

function setupScreen() {
  const url = h("input", { type: "text", spellcheck: "false", placeholder: "https://....supabase.co" });
  const key = h("input", { type: "text", spellcheck: "false", placeholder: "sb_publishable_..." });
  gate("Connect your site", "You only do this once.", [field("Project URL", url), field("Publishable key", key, "Never the secret or service_role key.")], "Connect", async () => {
    const cleanUrl = readUrl(url.value);
    const cleanKey = key.value.trim();
    if (!cleanUrl) throw new Error("That does not look like a project URL. It starts with https:// and ends with .supabase.co");
    if (!cleanKey) throw new Error("Paste the publishable key too.");
    if (isSecretKey(cleanKey)) {
      key.value = "";
      throw new Error("That is the secret key. It must never go into an app. Use the publishable (anon) key.");
    }
    localStorage.setItem(SETTINGS, JSON.stringify({ url: cleanUrl, key: cleanKey }));
    connect();
    loginScreen();
  });
}

function loginScreen() {
  const email = h("input", { type: "email", autocomplete: "username" });
  const password = h("input", { type: "password", autocomplete: "current-password" });
  gate(
    "Log in",
    "Use the login you made in Supabase.",
    [field("Email", email), field("Password", password)],
    "Log in",
    async () => {
      const { error } = await db.auth.signInWithPassword({ email: email.value.trim(), password: password.value });
      if (error) throw error;
      await enter();
    },
    h("button", { class: "link", type: "button", onclick: setupScreen }, "Project settings")
  );
}

async function logOut() {
  if (!(await leave())) return;
  await db.auth.signOut({ scope: "local" });
  loginScreen();
}

async function enter() {
  const { data, error } = await db.rpc("is_owner");
  if (error && !/is_owner/.test(error.message)) throw error;
  if (!data) {
    await db.auth.signOut({ scope: "local" });
    throw new Error("This login is not set as the owner yet. Run the owner step in Supabase, then log in again.");
  }
  await list("archives");
}

function connect() {
  const { url, key } = JSON.parse(localStorage.getItem(SETTINGS));
  db = window.supabase.createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
}

// ─── Lists ────────────────────────────────────────────────────────────────────

// Same colours as components/archive-page.tsx.
const LOOKS = {
  "discord-automation": ["#7a2136", "#ffd9a8"],
  "tournament-platform": ["#2f6048", "#f6dfa6"],
  hisarchives: ["#174652", "#fff2dd"],
  "jee-2027": ["#3a5570", "#f3b48c"],
  fitness: ["#3d0e1d", "#e5423f"],
  memories: ["#a4524c", "#f8cfb2"],
  notes: ["#8a5a1f", "#f7e3b4"],
};
const NEW_LOOK = ["#205a57", "#f3b48c"];

const KINDS = {
  archives: { table: "archive_records", bucket: "archive-covers", date: "archive_date", picture: "cover_image_url", title: "Archives", add: "New archive", form: archiveForm, live: (row) => row.status === "Published", color: (row) => (LOOKS[row.slug] ?? NEW_LOOK)[0], note: (row) => row.category, page: "/archives" },
  journal: { table: "journal_entries", bucket: "journal-photos", date: "entry_date", picture: "photo_url", title: "Journal", add: "New entry", form: journalForm, live: (row) => row.published, color: () => "#c8452f", note: (row) => `Feeling ${row.mood.toLowerCase()}`, page: "/journal" },
};

function bar(current) {
  const tab = (kind) => h("button", { type: "button", "aria-current": kind === current ? "page" : null, onclick: async () => (await leave()) && list(kind) }, KINDS[kind].title);
  return h("header", { class: "bar" }, h("span", { class: "logo" }, "hisarchives.xyz"), h("nav", {}, tab("archives"), tab("journal")), h("button", { class: "link", type: "button", onclick: logOut }, "Log out"));
}

let turn = 0;
async function list(kind) {
  const k = KINDS[kind];
  const mine = ++turn;
  const body = h("main", {}, h("p", { class: "empty" }, "Loading..."));
  show(bar(kind), body);
  const { data: rows, error } = await db.from(k.table).select("*").order(k.date, { ascending: false }).order("created_at", { ascending: false });
  if (mine !== turn) return;
  if (error) {
    body.replaceChildren(h("p", { class: "err" }, plain(error)), h("div", { class: "acts" }, h("button", { class: "btn", type: "button", onclick: () => list(kind) }, "Try again")));
    return;
  }
  const edit = (row) => (turn++, k.form(row, rows));
  body.replaceChildren(
    h("div", { class: "head" }, h("h1", {}, k.title), h("button", { class: "btn", type: "button", onclick: () => edit(null) }, k.add)),
    rows.length
      ? h("ul", { class: "list" }, rows.map((row) =>
          h("li", {}, h("button", { class: "row", type: "button", onclick: () => edit(row) },
            h("i", { style: `background:${k.color(row)}` }),
            h("span", {}, h("strong", {}, row.title), k.note(row)),
            h("span", { class: "state" }, k.live(row) ? niceDate(row[k.date]) : h("span", { class: "draft" }, "Draft"))
          ))
        ))
      : h("p", { class: "empty" }, "Nothing here yet.")
  );
}

// ─── Pictures ─────────────────────────────────────────────────────────────────

// Makes the picture smaller and drops hidden photo data, such as where it was taken.
async function shrink(file, max) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This picture could not be opened. Use a JPG, PNG or WebP.");
  }
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = h("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("This picture could not be saved."))), "image/webp", 0.85));
}

function pictureField(label, url, changed) {
  const state = { url: url || "", blob: null, preview: url || "", ready: Promise.resolve() };
  const input = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/avif,image/gif", hidden: true });
  const error = h("p", { class: "err", role: "alert" });
  const pick = h("button", { class: "btn quiet", type: "button", onclick: () => input.click() });
  const drop = h("button", { class: "link", type: "button", onclick: () => set(null, "") }, "Remove picture");
  function draw() {
    pick.textContent = state.preview ? "Change picture" : "Choose picture";
    drop.hidden = !state.preview;
  }
  function set(blob, preview) {
    if (state.blob) URL.revokeObjectURL(state.preview);
    state.blob = blob;
    state.preview = preview;
    if (!blob) state.url = "";
    draw();
    changed();
  }
  async function take(file) {
    error.textContent = "";
    pick.textContent = "Getting it ready...";
    pick.disabled = true;
    try {
      const blob = await shrink(file, 1600);
      set(blob, URL.createObjectURL(blob));
    } catch (problem) {
      error.textContent = plain(problem);
      draw();
    }
    pick.disabled = false;
  }
  input.addEventListener("change", () => {
    const file = input.files[0];
    if (file) state.ready = take(file); // saving waits for this
    input.value = "";
  });
  draw();
  return { state, el: h("div", { class: "f" }, h("strong", {}, label), h("div", { class: "pic" }, pick, drop, input), error) };
}

const storedPath = (bucket, url) => url?.split(`/storage/v1/object/public/${bucket}/`)[1]?.split("?")[0];

async function dropPicture(bucket, url) {
  const path = storedPath(bucket, url);
  // A left-over picture does no harm, so a failure here is not shown.
  if (path) await db.storage.from(bucket).remove([decodeURIComponent(path)]).catch(() => {});
}

// ─── Saving ───────────────────────────────────────────────────────────────────

function editor({ kind, row, rows, fields, picture, preview, read }) {
  const k = KINDS[kind];
  const error = h("p", { class: "err", role: "alert" });
  const isLive = row && k.live(row);
  const buttons = [];

  async function busy(work) {
    error.textContent = "";
    buttons.forEach((b) => (b.disabled = true));
    try {
      await work();
    } catch (problem) {
      error.textContent = plain(problem);
      error.scrollIntoView({ block: "nearest" });
    }
    buttons.forEach((b) => (b.disabled = false));
  }

  const save = (live, done) =>
    busy(async () => {
      const values = read(live);
      await picture.state.ready;
      let uploaded = "";
      if (picture.state.blob) {
        const path = `${crypto.randomUUID()}.webp`;
        const { error: failed } = await db.storage.from(k.bucket).upload(path, picture.state.blob, { contentType: "image/webp", cacheControl: "31536000" });
        if (failed) throw failed;
        uploaded = db.storage.from(k.bucket).getPublicUrl(path).data.publicUrl;
      }
      values[k.picture] = uploaded || picture.state.url || null;
      const { error: failed } = await (row ? db.from(k.table).update(values).eq("id", row.id) : db.from(k.table).insert(values)).select("id").single();
      if (failed) {
        if (uploaded) await dropPicture(k.bucket, uploaded);
        throw failed.code === "PGRST116" ? new Error("This entry is gone, or this login may not change it.") : failed;
      }
      if (row?.[k.picture] && row[k.picture] !== values[k.picture]) await dropPicture(k.bucket, row[k.picture]);
      dirty = false;
      toast(done);
      list(kind);
    });

  const remove = async () => {
    const last = rows.length === 1 ? " It is the last one, and the site fills an empty page with its example entries." : "";
    if (!(await ask(`Delete "${row.title}"?`, `This cannot be undone. To only take it off the site, use Hide.${last}`, "Delete", "Keep it"))) return;
    await busy(async () => {
      const { data, error: failed } = await db.from(k.table).delete().eq("id", row.id).select("id");
      if (failed) throw failed;
      if (!data.length) throw new Error("This entry is gone already, or this login may not delete it.");
      await dropPicture(k.bucket, row[k.picture]);
      dirty = false;
      toast("Deleted");
      list(kind);
    });
  };

  const action = (cls, text, run) => {
    const b = h("button", { class: cls, type: "button", onclick: run }, text);
    buttons.push(b);
    return b;
  };
  const form = h(
    "div",
    { class: "fields" },
    fields,
    error,
    h(
      "div",
      { class: "acts" },
      isLive ? action("btn", "Save", () => save(true, "Saved, it is on the site")) : action("btn", "Put on the site", () => save(true, "It is on the site")),
      isLive ? action("btn quiet", "Hide from the site", () => save(false, "Hidden, kept as a draft")) : action("btn quiet", "Save as draft", () => save(false, "Draft saved")),
      row && action("link danger", "Delete", remove)
    )
  );
  const side = h("div");
  const draw = () => side.replaceChildren(preview());
  const changed = () => ((dirty = true), (error.textContent = ""), draw());
  form.addEventListener("input", changed);
  editor.changed = changed;
  const back = async () => (await leave()) && list(kind);
  dirty = false;
  draw();
  show(
    bar(kind),
    h(
      "main",
      {},
      h("div", { class: "head" }, h("h1", {}, row ? "Edit" : k.add), h("button", { class: "link", type: "button", onclick: back }, "Back to the list")),
      h("div", { class: "edit" }, form, h("aside", { class: "look", "aria-label": "Preview" }, side, h("p", { class: "hint" }, "Roughly how it looks on the site.")))
    )
  );
  goBack = back;
}

const need = (value, message) => {
  const text = value.trim();
  if (!text) throw new Error(message);
  return text;
};
const needDate = (value) => {
  if (!value) throw new Error("Pick a date.");
  return value;
};

// ─── Archives ─────────────────────────────────────────────────────────────────

function slugFor(title, rows) {
  const base = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "archive";
  const taken = new Set(rows.map((r) => r.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

function readLink(value) {
  const text = need(value, "Add the link for the button, or untick it.");
  const full = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(full);
    if (/^https?:$/.test(url.protocol) && url.hostname.includes(".") && !/\s/.test(text)) return url.href;
  } catch {}
  throw new Error("That link does not look right. It should start with https://");
}

function archiveForm(row, rows) {
  const title = h("input", { type: "text", maxlength: 80, value: row?.title ?? "" });
  const text = h("textarea", { maxlength: 220, value: row?.short_summary ?? "" });
  const category = h("input", { type: "text", maxlength: 60, list: "categories", value: row?.category ?? "" });
  const date = h("input", { type: "date", value: row?.archive_date ?? today() });
  const wants = h("input", { type: "checkbox" });
  wants.checked = Boolean(row?.link_url);
  const link = h("input", { type: "text", spellcheck: "false", placeholder: "https://", value: row?.link_url ?? "" });
  const label = h("input", { type: "text", maxlength: 24, placeholder: "Open", value: row?.link_label ?? "" });
  const linkFields = h("div", { class: "two" }, field("Link", link), field("Words on the button", label, "Empty means “Open”."));
  linkFields.hidden = !wants.checked;
  wants.addEventListener("change", () => {
    linkFields.hidden = !wants.checked;
    if (wants.checked) link.focus();
  });
  const picture = pictureField("Picture", row?.cover_image_url, () => editor.changed());

  editor({
    kind: "archives",
    row,
    rows,
    picture,
    fields: [
      field("Title", title),
      field("Short text", text, "One or two sentences."),
      h("div", { class: "two" }, field("Category", category, "Like Coding / Systems"), field("Date", date)),
      h("datalist", { id: "categories" }, [...new Set(rows.map((r) => r.category))].map((value) => h("option", { value }))),
      picture.el,
      h("label", { class: "check" }, wants, "Want a button?"),
      linkFields,
    ],
    preview: () => {
      const [bg, disc] = LOOKS[row?.slug] ?? NEW_LOOK;
      return h(
        "div",
        { class: "book", style: `--bg:${bg};--disc:${disc}` },
        h("div", { class: "disc" }, picture.state.preview ? h("img", { src: picture.state.preview, alt: "" }) : LOOKS[row?.slug] ? "The site's own drawing" : "No picture"),
        h("b", {}, title.value || "Title"),
        h("p", {}, text.value || "Short text"),
        h("p", { class: "meta" }, category.value || "Category", h("br"), niceDate(date.value)),
        wants.checked && h("span", { class: "go" }, label.value.trim() || "Open")
      );
    },
    read: (live) => {
      const name = need(title.value, "Give it a title.");
      const summary = need(text.value, "Write a short text.");
      const values = {
        title: name,
        short_summary: summary,
        category: need(category.value, "Add a category."),
        archive_date: needDate(date.value),
        link_url: wants.checked ? readLink(link.value) : null,
        link_label: wants.checked ? label.value.trim() || null : null,
        status: live ? "Published" : "Draft",
      };
      // The site never shows full_description, but the database wants one.
      if (!row) Object.assign(values, { slug: slugFor(name, rows), full_description: summary });
      return values;
    },
  });
}

// ─── Journal ──────────────────────────────────────────────────────────────────

const MOODS = ["Reflective", "Focused", "Calm", "Grateful"]; // each has its own painting on the site

function journalForm(row, rows) {
  const title = h("input", { type: "text", maxlength: 90, value: row?.title ?? "" });
  const content = h("textarea", { class: "long", value: row?.content ?? "" });
  const date = h("input", { type: "date", value: row?.entry_date ?? today() });
  const tags = h("input", { type: "text", placeholder: "JEE 2027, Evening", value: (row?.tags ?? []).join(", ") });
  const caption = h("input", { type: "text", maxlength: 90, value: row?.photo_caption ?? "" });
  let mood = row?.mood ?? MOODS[0];
  const moods = h("div", { class: "moods", role: "group", "aria-label": "Mood" }, [...new Set([...MOODS, mood])].map((name) =>
    h("button", { type: "button", "aria-pressed": String(name === mood), onclick: (event) => {
      mood = name;
      for (const b of moods.children) b.setAttribute("aria-pressed", String(b === event.currentTarget));
      editor.changed();
    } }, name)
  ));
  const picture = pictureField("Photo", row?.photo_url, () => editor.changed());

  editor({
    kind: "journal",
    row,
    rows,
    picture,
    fields: [
      field("Title", title),
      field("What happened", content, "Leave an empty line to start a new paragraph."),
      h("div", { class: "two" }, field("Date", date), field("Tags", tags, "Put a comma between them.")),
      h("div", { class: "f" }, h("strong", {}, "Mood"), moods),
      picture.el,
      field("Words under the photo", caption),
    ],
    preview: () =>
      h(
        "div",
        { class: "page" },
        h("p", {}, niceDate(date.value)),
        h("div", { class: "shot" }, picture.state.preview ? h("img", { src: picture.state.preview, alt: "" }) : h("div", {}, "The site paints a small picture for the mood"), caption.value),
        h("p", {}, `Feeling ${mood.toLowerCase()}`),
        h("h2", {}, title.value || "Title"),
        h("p", { class: "txt" }, content.value || "What happened")
      ),
    read: (live) => ({
      title: need(title.value, "Give it a title."),
      content: need(content.value, "Write something first.").replace(/\r\n/g, "\n").replace(/\n[ \t]*\n\s*/g, "\n\n"),
      entry_date: needDate(date.value),
      tags: [...new Set(tags.value.split(",").map((tag) => tag.trim()).filter(Boolean))],
      mood,
      photo_caption: caption.value.trim() || null,
      published: live,
    }),
  });
}

// ─── Start ────────────────────────────────────────────────────────────────────

(async () => {
  if (!localStorage.getItem(SETTINGS)) return setupScreen();
  connect();
  const { data } = await db.auth.getSession();
  if (!data.session) return loginScreen();
  try {
    await enter();
  } catch (problem) {
    loginScreen();
    root.querySelector(".err").textContent = plain(problem);
  }
})();
