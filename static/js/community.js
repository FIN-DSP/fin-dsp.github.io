/* FIN-DSP Community — the UI layer over GitHub conversations.
 * Sign-in lives in the shared module static/js/findsp-auth.js (the
 * header sign-in on every page). This file uses it — same token, same
 * sign-in — and owns only the groups / conversations views.
 *
 * Static only. Every call goes from this browser straight to GitHub:
 *   - sign-in: GitHub device flow (code login, no server, no secret)
 *   - conversations: GitHub GraphQL API, with the signed-in user's token
 *
 * The sign-in token lives in sessionStorage only. It is never written to
 * a file, never put in a URL, and never sent anywhere except api.github.com
 * and github.com/login. Closing the tab forgets it.
 *
 * Plain language on purpose: the people using this are tracker musicians,
 * not GitHub users. GitHub words (repo, category, discussion, PR) never
 * appear in anything the user reads. The one GitHub touchpoint is the
 * "Sign in with GitHub" button.
 *
 * Reading needs a sign-in. GitHub's conversation API requires a token
 * even for public conversations, so signed-out visitors see the groups
 * and a sign-in prompt — not the conversations themselves.
 */
(function () {
  "use strict";

  var CFG = window.FIN_DSP_COMMUNITY_CONFIG || {};
  var AUTH = window.FIN_DSP_AUTH;

  var app = document.getElementById("communityApp");
  if (!app) return;
  var authBox = document.getElementById("commAuth");
  var viewBox = document.getElementById("commView");
  var noticeBox = document.getElementById("commNotice");

  /* ---------------- state ---------------- */
  var state = {
    rooms: {},             /* groupId -> { repoId, categories, failed } — each group has its own discussions repo */
    view: "groups",        /* groups | sections | list | thread | new */
    group: null,           /* active group object from config */
    section: null,         /* active section object from group.sections */
    forumTab: "categories",/* categories | latest | top (forum view) */
    discussionNumber: 0,
    thread: null,
    threadBack: "list",    /* where a thread's back link returns to */
    justPosted: false,     /* set after a successful post: the thread shows a "your conversation is live" banner */
    listItems: [],
    listCursor: null,
    listHasMore: false,
    listCat: null          /* { id, name, label } — category the list shows */
  };
  var deepLinked = false;  /* ?group= deep link handled once per load */

  /* Sign-in state lives in the shared auth module. */
  function signedIn() { return AUTH && AUTH.signedIn(); }
  function currentUser() { return AUTH ? AUTH.getUser() : null; }

  /* ---------------- small helpers ---------------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function link(href, text, blank) {
    var a = el("a", null, text);
    a.href = href;
    if (blank) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }
  /* Group logos (window.FIN_DSP_GROUP_LOGOS, static/js/group-logos.js).
     A group with no logo renders text-only. The community composer has
     no group picker — the group is fixed by the forum you're in — so
     the logo goes beside the composer's heading and on the group cards
     instead. */
  function groupLogoChip(id, name) {
    var L = window.FIN_DSP_GROUP_LOGOS;
    return L ? L.chip(id, name) : null;
  }
  /* Section head: two square chips in a row before the heading — the
     app's logo (whose category it is) and the section's concept icon
     (what the section is about, static/js/section-icons.js). Similar
     categories carry the same concept glyph in every app; only the
     app logo changes. */
  function sectionHead(group, section, heading, cls) {
    var head = el("div", cls);
    var appChip = groupLogoChip(group.id, group.name);
    if (appChip) head.appendChild(appChip);
    var icons = window.FIN_DSP_SECTION_ICONS;
    if (icons) head.appendChild(icons.chip(section));
    head.appendChild(heading);
    return head;
  }
  /* The opened-section page header carries the same two chips; a
     section-less group keeps the plain heading. */
  function listHead(group) {
    if (!state.section) return el("h2", "comm-h", "Conversations in " + group.name);
    return sectionHead(group, state.section,
      el("h2", "comm-h", state.section.label || state.section.name), "comm-list-head");
  }
  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    } catch (e) { return ""; }
  }
  function notice(msg) {
    noticeBox.textContent = "";
    if (!msg) return;
    noticeBox.appendChild(el("p", null, msg));
  }
  function clear() { viewBox.textContent = ""; }

  /* ---------------- GitHub calls (shared auth module) ---------------- */
  function gql(query, variables) {
    /* The auth module sends the token and signs the user out in place
       on a 401, so this page never holds a stale token. */
    return AUTH.gql(query, variables);
  }

  var BOOTSTRAP_QUERY = [
    "query($owner: String!, $name: String!) {",
    "  repository(owner: $owner, name: $name) {",
    "    id",
    "    discussionCategories(first: 50) { nodes { id name slug } }",
    "  }",
    "}"
  ].join("\n");

  /* Each group has its own discussions repo — GitHub caps a repo at
     25 discussion categories, so one shared repo cannot hold every
     app's sections. A group's categories are looked up in its own
     repo and cached per group; every query below names the active
     group's repo. */
  function roomFor(group) {
    return (group && state.rooms[group.id]) || null;
  }

  function bootstrapGroup(group) {
    var room = roomFor(group);
    if (room && (room.categories || room.failed)) return Promise.resolve(room);
    if (room && room.loading) return room.loading;
    room = state.rooms[group.id] = { repoId: null, categories: null, failed: false, loading: null };
    room.loading = gql(BOOTSTRAP_QUERY, { owner: CFG.org, name: group.discussionsRepo }).then(function (data) {
      var repo = data && data.repository;
      if (!repo) throw new Error("The conversation home could not be found. Try again later.");
      room.repoId = repo.id;
      room.categories = {};
      (repo.discussionCategories.nodes || []).forEach(function (c) {
        room.categories[c.name.toLowerCase()] = c;
      });
      room.loading = null;
      return room;
    }).catch(function (err) {
      room.loading = null;
      room.failed = true;
      throw err;
    });
    return room.loading;
  }

  /* The hub needs every group's open/not-open state, so look each
     group's room up. One group failing must not blank the hub — its
     card says it couldn't be checked. An expired sign-in still
     surfaces, so the user is told to sign in again. */
  function bootstrapAll() {
    return Promise.all((CFG.groups || []).map(function (g) {
      return bootstrapGroup(g).catch(function (err) {
        if (err && err.expired) throw err;
        return roomFor(g);
      });
    }));
  }

  /* Look a category up by its exact name in the group's own repo.
     Sections are looked up this way — the config name must match the
     repo's category name exactly, or the section reads as not open. */
  function categoryByName(group, name) {
    var room = roomFor(group);
    if (!room || !room.categories || !name) return null;
    return room.categories[name.toLowerCase()] || null;
  }

  /* A group without sections posts to the category named after it in
     its own repo. Groups with sections are defined by them. */
  function categoryFor(group) {
    return categoryByName(group, group.name);
  }

  /* A group is open when any of its sections exists in its repo (or,
     for a section-less group, its own category does). */
  function groupIsOpen(group) {
    var room = roomFor(group);
    if (!room || !room.categories) return false;
    if (categoryFor(group)) return true;
    return (group.sections || []).some(function (s) { return categoryByName(group, s.name); });
  }

  /* Short display name for a category name from the repo — the label
     from config when it is one of the group's sections, else the name
     itself. */
  function sectionLabelFor(group, categoryName) {
    var secs = (group && group.sections) || [];
    for (var i = 0; i < secs.length; i++) {
      if (secs[i].name.toLowerCase() === (categoryName || "").toLowerCase()) return secs[i].label || secs[i].name;
    }
    return categoryName;
  }

  /* One GraphQL query with an alias per section: counts for the
     Categories view, or merged lists for Latest / Top. One call
     instead of sixteen. */
  function aliasedQuery(group, sections, orderField, first) {
    var fields = [];
    sections.forEach(function (s, i) {
      var cat = categoryByName(group, s.name);
      if (!cat) return;
      var args = "categoryId: " + JSON.stringify(cat.id) + ", first: " + first;
      if (orderField) args += ", orderBy: { field: " + orderField + ", direction: DESC }";
      var body = first === 1
        ? "totalCount"
        : "nodes { number title createdAt updatedAt author { login avatarUrl } comments { totalCount } category { name } }";
      fields.push("  s" + i + ": discussions(" + args + ") { " + body + " }");
    });
    if (!fields.length) return null;
    return [
      "query($owner: String!, $name: String!) {",
      "  repository(owner: $owner, name: $name) {",
      fields.join("\n"),
      "  }",
      "}"
    ].join("\n");
  }

  var LIST_QUERY = [
    "query($owner: String!, $name: String!, $categoryId: ID!, $first: Int!, $after: String) {",
    "  repository(owner: $owner, name: $name) {",
    "    discussions(first: $first, after: $after, categoryId: $categoryId,",
    "      orderBy: { field: UPDATED_AT, direction: DESC }) {",
    "      nodes { number title createdAt updatedAt",
    "        author { login avatarUrl }",
    "        comments { totalCount } }",
    "      pageInfo { hasNextPage endCursor }",
    "    }",
    "  }",
    "}"
  ].join("\n");

  var THREAD_QUERY = [
    "query($owner: String!, $name: String!, $number: Int!) {",
    "  repository(owner: $owner, name: $name) {",
    "    discussion(number: $number) {",
    "      id number title bodyHTML url createdAt",
    "      author { login avatarUrl }",
    "      category { name }",
    "      comments(first: 50) {",
    "        nodes { id bodyHTML createdAt author { login avatarUrl } }",
    "        pageInfo { hasNextPage endCursor }",
    "      }",
    "    }",
    "  }",
    "}"
  ].join("\n");

  var REPLY_MUTATION = [
    "mutation($discussionId: ID!, $body: String!) {",
    "  addDiscussionComment(input: { discussionId: $discussionId, body: $body }) {",
    "    comment { id bodyHTML createdAt author { login avatarUrl } }",
    "  }",
    "}"
  ].join("\n");

  var NEW_MUTATION = [
    "mutation($repoId: ID!, $categoryId: ID!, $title: String!, $body: String!) {",
    "  createDiscussion(input: { repositoryId: $repoId, categoryId: $categoryId,",
    "    title: $title, body: $body }) {",
    "    discussion { number title }",
    "  }",
    "}"
  ].join("\n");

  /* ---------------- file attachments (offsite only) ---------------- */
  /* Attached files NEVER go to the site repo or the discussions repo:
   * they go to the picked group's offsite attachments repo (Renoise ->
   * fin-dsp-attachments-renoise, anything general ->
   * fin-dsp-attachments-general), and the post carries only the link.
   * The upload uses the same signed-in token as the composer. */
  var ATTACH_MAX_BYTES = 25 * 1024 * 1024; /* 25 MB — keeps uploads quick on slow connections */
  var ATTACH_API = "https://api.github.com";

  function fmtSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  /* Keep the name readable but safe for a URL path: no slashes, no
     spaces, no odd characters. The original name is kept as the link
     text in the post. */
  function sanitizeFilename(name) {
    var base = String(name || "file").split(/[\\/]/).pop();
    base = base.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^\.+/, "");
    if (!base || base === "." || base === "..") base = "file";
    return base;
  }

  function uploadStamp(d) {
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes());
  }

  function attachmentRepoFor(group) {
    if (group && group.attachmentsRepo) return group.attachmentsRepo;
    return CFG.generalAttachmentsRepo || null;
  }

  /* Uploads one file to the group's offsite attachments repo and
     resolves with { name, url } — the original filename and the file's
     public link. Rejects with a plain-language error. */
  function uploadAttachment(group, file) {
    var repo = attachmentRepoFor(group);
    var me = currentUser();
    if (!repo) return Promise.reject(new Error("There is nowhere to put attached files for this group yet."));
    if (!me || !me.login) return Promise.reject(new Error("Sign in again and it will work."));
    if (file.size > ATTACH_MAX_BYTES) {
      return Promise.reject(new Error("That file is " + fmtSize(file.size) + " — the limit is 25 MB. Pick a smaller file."));
    }
    var safe = sanitizeFilename(file.name);
    var path = "uploads/" + me.login + "/" + uploadStamp(new Date()) + "-" + safe;
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("That file could not be read. Try again.")); };
      reader.onload = function () {
        var dataUrl = String(reader.result || "");
        var b64 = dataUrl.indexOf(",") >= 0 ? dataUrl.split(",")[1] : "";
        if (!b64) { reject(new Error("That file could not be read. Try again.")); return; }
        AUTH.authFetch(ATTACH_API + "/repos/" + CFG.org + "/" + repo + "/contents/" + path, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: "Upload " + file.name + " (attached in FIN-DSP)", content: b64 })
        }).then(function (resp) {
          return resp.json().then(function (body) {
            if (!resp.ok) {
              var err = new Error("Check your connection and try again.");
              if (resp.status === 403) err.message = "GitHub is busy right now — wait a minute and try again.";
              if (resp.status === 404) err.message = "The file store for this group could not be found. Try again later.";
              throw err;
            }
            var url = body && body.content && body.content.download_url;
            if (!url) url = "https://raw.githubusercontent.com/" + CFG.org + "/" + repo + "/main/" + path;
            resolve({ name: file.name, url: url });
          });
        }).catch(function (e) { reject(e); });
      };
      reader.readAsDataURL(file);
    });
  }

  /* Markdown link text: the original filename, with brackets escaped
     so the link still reads. */
  function mdLinkText(name) {
    return String(name || "file").replace(/\[/g, "\\[").replace(/\]/g, "\\]");
  }

  /* ---------------- sign-in: shared module ---------------- */
  /* Device flow, token, header states and sign-out all live in
     findsp-auth.js. This page only reacts when the sign-in state
     changes (for example, the token expiring mid-session). */
  function handleAuthLoss() {
    state.rooms = {};
    state.view = "groups";
    state.group = null;
    notice("Your sign-in expired. Sign in again and it will work.");
    renderAll();
  }

  /* ---------------- views ---------------- */
  /* The sign-in box here is only a pointer at the header flow — the
     code panel and the sign-out button live in the header, top right,
     on every page. There is one sign-in flow, not two. */
  function renderAuth() {
    authBox.textContent = "";
    if (signedIn()) {
      var me = el("div", "comm-me");
      var u = currentUser();
      if (u && u.avatarUrl) {
        var img = el("img", "comm-avatar");
        img.src = u.avatarUrl;
        img.alt = "";
        me.appendChild(img);
      }
      me.appendChild(el("span", null, "Signed in as " + (u ? u.login : "")));
      me.appendChild(document.createTextNode(" — "));
      me.appendChild(link("/wall/", "My Wall"));
      me.appendChild(document.createTextNode(" is one click away, top right."));
      authBox.appendChild(me);
      return;
    }
    var intro = el("div", "comm-signin");
    intro.appendChild(el("p", null, "Sign in to read what's happening and join in. Signing in connects your GitHub account — FIN-DSP never sees your password, GitHub handles the sign-in."));
    var btn = el("button", "btn btn-primary", "Sign in with GitHub");
    btn.type = "button";
    btn.setAttribute("data-action", "login");
    btn.addEventListener("click", function () { AUTH.startLogin(); });
    intro.appendChild(btn);
    authBox.appendChild(intro);
  }

  function groupStatus(group) {
    /* Order matters: signed-out visitors have not looked the categories
       up yet (that lookup needs a sign-in), so never call a group
       "not open yet" before knowing. */
    if (!signedIn()) return { open: false, line: "Sign in to read what's happening here and join in." };
    var room = roomFor(group);
    if (!room || !room.categories) return { open: false, line: "Couldn't check this space right now — try signing out and back in." };
    if (!groupIsOpen(group)) return { open: false, line: "Not open yet — this space is ready here, but the conversation room behind it hasn't been set up yet. Check back soon." };
    return { open: true, line: "" };
  }

  function renderGroups() {
    clear();
    state.view = "groups";
    viewBox.appendChild(el("h2", "comm-h", "Pick a group"));
    viewBox.appendChild(el("p", "comm-lede", "Each app has its own space. Open one to see what's being talked about."));
    (CFG.groups || []).forEach(function (group) {
      var card = el("section", "comm-group");
      /* Logo on the left, group name right beside it, same row — the
         cards are this page's group picker, and the card head is a
         real link to the group's own page: /community/<id>/ */
      var gHead = link("/community/" + group.id + "/", null);
      gHead.className = "comm-group-head";
      gHead.style.textDecoration = "none";
      var cardChip = groupLogoChip(group.id, group.name);
      if (cardChip) gHead.appendChild(cardChip);
      gHead.appendChild(el("h3", "comm-group-name", group.name));
      card.appendChild(gHead);
      if (group.tagline) card.appendChild(el("p", "comm-group-tag", group.tagline));
      var links = el("p", "comm-group-links");
      if (group.portal) links.appendChild(link(group.portal, "Open the " + group.name + " portal"));
      card.appendChild(links);
      var st = groupStatus(group);
      var statusLine = el("p", "comm-status", st.line);
      card.appendChild(statusLine);
      if (st.open) {
        /* A real site link to the group's own page: /community/<id>/ */
        var open = link("/community/" + group.id + "/", "Open the " + group.name + " group");
        open.className = "btn";
        card.appendChild(open);
      }
      viewBox.appendChild(card);
    });
    if (!(CFG.groups || []).length) {
      viewBox.appendChild(el("p", null, "No groups yet — the first one opens soon."));
    }
  }

  /* ---------------- forum: sections + Categories / Latest / Top ---------------- */
  /* A group with sections opens the forum — its sections, not one flat
     list. A group without sections keeps the old flat list. */
  function showGroup(group) {
    state.group = group;
    state.section = null;
    state.listCat = null;
    if (group.sections && group.sections.length) {
      renderSections(state.forumTab || "categories");
    } else {
      showList(group);
    }
  }

  function forumTabs() {
    var row = el("div", "comm-tabs");
    [["categories", "Categories"], ["latest", "Latest"], ["top", "Top"]].forEach(function (pair) {
      var t = el("button", "comm-tab" + (state.forumTab === pair[0] ? " active" : ""), pair[1]);
      t.type = "button";
      t.addEventListener("click", function () { renderSections(pair[0]); });
      row.appendChild(t);
    });
    return row;
  }

  function renderSections(tab) {
    clear();
    var group = state.group;
    state.view = "sections";
    state.forumTab = tab || "categories";
    state.section = null;
    var back = el("p", null);
    var backLink = link("/community/", "← All groups");
    back.appendChild(backLink);
    viewBox.appendChild(back);
    viewBox.appendChild(el("h2", "comm-h", group.name + " forum"));
    if (group.tagline) viewBox.appendChild(el("p", "comm-lede", group.tagline));
    viewBox.appendChild(forumTabs());
    if (state.forumTab === "categories") {
      renderSectionRows(group);
    } else {
      renderMerged(group, state.forumTab);
    }
  }

  function renderSectionRows(group) {
    var sections = group.sections || [];
    if (!sections.length) {
      viewBox.appendChild(el("p", null, "No sections yet — check back soon."));
      return;
    }
    sections.forEach(function (s, i) {
      var cat = categoryByName(group, s.name);
      var card = el("section", "comm-section");
      card.appendChild(sectionHead(group, s,
        el("h3", "comm-section-name", s.label || s.name), "comm-section-head"));
      if (s.desc) card.appendChild(el("p", "comm-section-desc", s.desc));
      var meta = el("p", "comm-section-meta");
      if (!cat) {
        meta.appendChild(el("span", null, "Not open yet."));
      } else {
        var count = el("span", null, "…");
        count.id = "comm-sec-count-" + i;
        meta.appendChild(count);
      }
      card.appendChild(meta);
      if (cat) {
        var open = el("button", "btn", "Open");
        open.type = "button";
        open.addEventListener("click", function () { showSection(group, s); });
        card.appendChild(open);
      }
      viewBox.appendChild(card);
    });
    loadSectionCounts(group, sections);
  }

  /* One aliased query fills in every section's conversation count. A
     failed count leaves the row without a number — the section still
     opens. */
  function loadSectionCounts(group, sections) {
    var q = aliasedQuery(group, sections, null, 1);
    if (!q) return;
    gql(q, { owner: CFG.org, name: group.discussionsRepo }).then(function (data) {
      var repo = data && data.repository;
      if (!repo) return;
      sections.forEach(function (s, i) {
        var span = document.getElementById("comm-sec-count-" + i);
        var node = repo["s" + i];
        if (span && node && typeof node.totalCount === "number") {
          span.textContent = node.totalCount + (node.totalCount === 1 ? " conversation" : " conversations");
        } else if (span) {
          span.textContent = "";
        }
      });
    }).catch(function () { /* counts stay blank; sections still work */ });
  }

  /* Latest and Top: one aliased query pulls the newest / most-replied
     conversations from every section, then merges and sorts them in
     the browser — the same shape as forum.renoise.com's views. */
  function renderMerged(group, tab) {
    var sections = group.sections || [];
    var field = tab === "top" ? "COMMENTS" : "UPDATED_AT";
    viewBox.appendChild(el("p", null, "Loading…"));
    var q = aliasedQuery(group, sections, field, 5);
    if (!q) {
      viewBox.appendChild(el("p", null, "Nothing here yet."));
      return;
    }
    gql(q, { owner: CFG.org, name: group.discussionsRepo }).then(function (data) {
      var repo = data && data.repository;
      var items = [];
      if (repo) {
        sections.forEach(function (s, i) {
          var node = repo["s" + i];
          (node && node.nodes || []).forEach(function (d) { items.push(d); });
        });
      }
      if (tab === "top") {
        items.sort(function (a, b) {
          var ca = (a.comments && a.comments.totalCount) || 0;
          var cb = (b.comments && b.comments.totalCount) || 0;
          if (cb !== ca) return cb - ca;
          return new Date(b.updatedAt) - new Date(a.updatedAt);
        });
      } else {
        items.sort(function (a, b) { return new Date(b.updatedAt) - new Date(a.updatedAt); });
      }
      items = items.slice(0, 20);
      clear();
      var back = el("p", null);
      var backLink = link("/community/", "← All groups");
      back.appendChild(backLink);
      viewBox.appendChild(back);
      viewBox.appendChild(el("h2", "comm-h", group.name + " forum"));
      if (group.tagline) viewBox.appendChild(el("p", "comm-lede", group.tagline));
      viewBox.appendChild(forumTabs());
      if (!items.length) {
        viewBox.appendChild(el("p", null, "No conversations yet — start the first one."));
        return;
      }
      var list = el("ul", "comm-list");
      items.forEach(function (item) {
        var li = el("li", "comm-item");
        var a = link("#", item.title);
        a.addEventListener("click", function (ev) { ev.preventDefault(); showThread(group, item.number, "sections"); });
        li.appendChild(a);
        var meta = el("p", "comm-meta",
          sectionLabelFor(group, item.category && item.category.name) + " · " +
          (item.author ? item.author.login : "Someone") + " · " + fmtDate(item.createdAt) +
          " · " + (item.comments ? item.comments.totalCount : 0) + " " +
          ((item.comments && item.comments.totalCount === 1) ? "reply" : "replies"));
        li.appendChild(meta);
        list.appendChild(li);
      });
      viewBox.appendChild(list);
    }).catch(function (err) {
      if (err && err.expired) { handleAuthLoss(); return; }
      notice(err.message || "The conversations did not load. Try again.");
    });
  }

  function showSection(group, section) {
    state.group = group;
    state.section = section;
    var cat = categoryByName(group, section.name);
    state.listCat = cat ? { id: cat.id, name: cat.name, label: section.label || section.name } : null;
    state.view = "list";
    state.listItems = [];
    state.listCursor = null;
    state.listHasMore = false;
    renderList(true);
  }

  function showList(group) {
    state.group = group;
    state.section = null;
    var cat = categoryFor(group);
    state.listCat = cat ? { id: cat.id, name: cat.name, label: group.name } : null;
    state.view = "list";
    state.listItems = [];
    state.listCursor = null;
    state.listHasMore = false;
    renderList(true);
  }

  function renderList(loading) {
    clear();
    var group = state.group;
    var back = el("p", null);
    var backLink = link("#", state.section ? "← " + group.name + " forum" : "← All groups");
    backLink.addEventListener("click", function (ev) {
      ev.preventDefault();
      if (state.section) renderSections(state.forumTab);
      else renderGroups();
    });
    back.appendChild(backLink);
    viewBox.appendChild(back);
    viewBox.appendChild(listHead(group));
    if (loading) viewBox.appendChild(el("p", null, "Loading…"));
    var cat = state.listCat;
    if (!cat) {
      viewBox.appendChild(el("p", null, "This space isn't open yet. Check back soon."));
      return;
    }
    gql(LIST_QUERY, {
      owner: CFG.org, name: group.discussionsRepo, categoryId: cat.id,
      first: 20, after: state.listCursor
    }).then(function (data) {
      var d = data.repository.discussions;
      state.listItems = state.listItems.concat(d.nodes || []);
      state.listHasMore = d.pageInfo.hasNextPage;
      state.listCursor = d.pageInfo.endCursor;
      drawList();
    }).catch(function (err) {
      if (err && err.expired) { handleAuthLoss(); return; }
      notice(err.message || "The conversations did not load. Try again.");
      drawList();
    });
  }

  function drawList() {
    clear();
    var group = state.group;
    var back = el("p", null);
    var backLink = link("#", state.section ? "← " + group.name + " forum" : "← All groups");
    backLink.addEventListener("click", function (ev) {
      ev.preventDefault();
      if (state.section) renderSections(state.forumTab);
      else renderGroups();
    });
    back.appendChild(backLink);
    viewBox.appendChild(back);
    viewBox.appendChild(listHead(group));
    var start = el("button", "btn btn-primary", "Start a conversation");
    start.type = "button";
    start.addEventListener("click", function () { showNew(group, state.section); });
    viewBox.appendChild(start);
    if (!state.listItems.length) {
      viewBox.appendChild(el("p", null, "No conversations yet — start the first one."));
      return;
    }
    var list = el("ul", "comm-list");
    state.listItems.forEach(function (item) {
      var li = el("li", "comm-item");
      var a = link("#", item.title);
      a.addEventListener("click", function (ev) { ev.preventDefault(); showThread(group, item.number, "list"); });
      li.appendChild(a);
      var meta = el("p", "comm-meta",
        (item.author ? item.author.login : "Someone") + " · " + fmtDate(item.createdAt) +
        " · " + (item.comments ? item.comments.totalCount : 0) + " " +
        ((item.comments && item.comments.totalCount === 1) ? "reply" : "replies"));
      li.appendChild(meta);
      list.appendChild(li);
    });
    viewBox.appendChild(list);
    if (state.listHasMore) {
      var more = el("button", "btn", "Show more");
      more.type = "button";
      more.addEventListener("click", function () { renderList(false); });
      viewBox.appendChild(more);
    }
  }

  function showThread(group, number, back) {
    state.group = group;
    state.discussionNumber = number;
    state.view = "thread";
    state.threadBack = back || "list";
    state.thread = null;
    clear();
    viewBox.appendChild(el("p", null, "Loading…"));
    gql(THREAD_QUERY, { owner: CFG.org, name: group.discussionsRepo, number: number })
      .then(function (data) {
        state.thread = data.repository.discussion;
        if (!state.thread) throw new Error("That conversation could not be found. It may have been removed.");
        drawThread();
      })
      .catch(function (err) {
        if (err && err.expired) { handleAuthLoss(); return; }
        notice(err.message || "That conversation did not load. Try again.");
        state.justPosted = false;
        /* No list to fall back to (e.g. a direct link to one
           conversation) — go back to the forum, not a dead list. */
        if (state.listCat) { state.view = "list"; drawList(); }
        else if (state.group && state.group.sections && state.group.sections.length) { renderSections(state.forumTab); }
        else { renderGroups(); }
      });
  }

  function drawThread() {
    clear();
    var group = state.group;
    var t = state.thread;
    var back = el("p", null);
    var backLink = link("#", state.threadBack === "sections"
      ? "← " + group.name + " forum"
      : "← All conversations in " + (state.section ? state.section.label || state.section.name : group.name));
    backLink.addEventListener("click", function (ev) {
      ev.preventDefault();
      if (state.threadBack === "sections") { renderSections(state.forumTab); return; }
      state.view = "list";
      renderList(false);
    });
    back.appendChild(backLink);
    viewBox.appendChild(back);
    /* Just posted: say so plainly, on the post itself, with links
       onwards — the post must visibly land somewhere, not vanish.
       "View your post" is the post's own on-site address (good for
       copying and sharing); the section link goes back to the fresh
       list; the GitHub copy is a small secondary link only. */
    if (state.justPosted) {
      state.justPosted = false;
      var secLabel = sectionLabelFor(group, t.category && t.category.name);
      var banner = el("div", "comm-group");
      banner.appendChild(el("p", null,
        "Your conversation is live in " + secLabel + " — here it is."));
      var viewLink = link("/community/" + group.id + "/?discussion=" + t.number,
        "View your post");
      banner.appendChild(viewLink);
      banner.appendChild(document.createTextNode(" · "));
      var secLink = link("#", "See all conversations in " + secLabel);
      secLink.addEventListener("click", function (ev) {
        ev.preventDefault();
        /* The thread's own category names the section — that works
           even when the user landed here from a link (wall composer,
           shared address) and no section was picked in this session. */
        var sec = state.section;
        if (!sec && group.sections) {
          var catName = t.category && t.category.name;
          for (var i = 0; i < group.sections.length; i++) {
            if (group.sections[i].name === catName) { sec = group.sections[i]; break; }
          }
        }
        if (sec) showSection(group, sec);
        else renderSections(state.forumTab);
      });
      banner.appendChild(secLink);
      if (t.url) {
        banner.appendChild(document.createTextNode(" · "));
        var gh = link(t.url, "Open on GitHub", true);
        gh.className = "comm-note";
        banner.appendChild(gh);
      }
      viewBox.appendChild(banner);
    }
    viewBox.appendChild(el("h2", "comm-h", t.title));
    viewBox.appendChild(el("p", "comm-meta",
      "Started by " + (t.author ? t.author.login : "Someone") + " · " + fmtDate(t.createdAt)));
    var body = el("div", "comm-body");
    body.innerHTML = t.bodyHTML || "";
    viewBox.appendChild(body);
    var comments = (t.comments && t.comments.nodes) || [];
    viewBox.appendChild(el("h3", "comm-h", "Replies (" + comments.length + ")"));
    if (!comments.length) viewBox.appendChild(el("p", null, "No replies yet — yours could be the first."));
    comments.forEach(function (c) {
      var item = el("article", "comm-reply");
      item.appendChild(el("p", "comm-meta",
        (c.author ? c.author.login : "Someone") + " · " + fmtDate(c.createdAt)));
      var b = el("div", "comm-body");
      b.innerHTML = c.bodyHTML || "";
      item.appendChild(b);
      viewBox.appendChild(item);
    });
    if (t.comments && t.comments.pageInfo && t.comments.pageInfo.hasNextPage) {
      viewBox.appendChild(el("p", "comm-note", "Showing the first 50 replies."));
    }
    var form = el("div", "comm-replybox");
    var label = el("label", null, "Write a reply");
    label.setAttribute("for", "commReplyText");
    form.appendChild(label);
    var ta = el("textarea", "comm-textarea");
    ta.id = "commReplyText";
    ta.rows = 5;
    ta.placeholder = "Write a reply…";
    form.appendChild(ta);
    var post = el("button", "btn btn-primary", "Post reply");
    post.type = "button";
    post.addEventListener("click", function () {
      var text = ta.value.trim();
      if (!text) { notice("Write something first — the reply box is empty."); return; }
      post.disabled = true;
      notice("");
      gql(REPLY_MUTATION, { discussionId: t.id, body: text })
        .then(function () { showThread(group, t.number); })
        .catch(function (err) {
          post.disabled = false;
          notice(err.message || "Your reply did not post. Try again.");
        });
    });
    form.appendChild(post);
    viewBox.appendChild(form);
  }

  function showNew(group, section) {
    state.group = group;
    state.view = "new";
    /* The composer posts into a section, not the group's old single
       category. Default to the section the user came from, else the
       group's first section. Groups without sections post to their
       single category, as before. */
    var sections = group.sections || [];
    var picked = section || state.section || sections[0] || null;
    if (picked) {
      state.section = picked;
      var pc = categoryByName(group, picked.name);
      state.listCat = pc ? { id: pc.id, name: pc.name, label: picked.label || picked.name } : null;
    }
    clear();
    var back = el("p", null);
    var backLink = link("#", "← All conversations in " + (picked ? picked.label || picked.name : group.name));
    backLink.addEventListener("click", function (ev) {
      ev.preventDefault();
      if (state.listCat) { state.view = "list"; renderList(false); }
      else { showGroup(group); }
    });
    back.appendChild(backLink);
    viewBox.appendChild(back);
    /* Logo on the left, heading text right beside it, same row — the
       community composer has no group picker (the group is fixed by
       the forum you're in), so this is where the group's logo shows. */
    var newHead = el("div", "comm-new-head");
    var headChip = groupLogoChip(group.id, group.name);
    if (headChip) newHead.appendChild(headChip);
    newHead.appendChild(el("h2", "comm-h", "Start a conversation in " + group.name));
    viewBox.appendChild(newHead);
    var form = el("div", "comm-new");
    var sectionSel = null;
    if (sections.length) {
      var sLabel = el("label", null, "Which section?");
      sLabel.setAttribute("for", "commNewSection");
      form.appendChild(sLabel);
      sectionSel = el("select", "comm-input");
      sectionSel.id = "commNewSection";
      sections.forEach(function (s) {
        var o = el("option", null, s.label || s.name);
        o.value = s.name;
        if (picked && s.name === picked.name) o.selected = true;
        sectionSel.appendChild(o);
      });
      form.appendChild(sectionSel);
    }
    var tLabel = el("label", null, "Title");
    tLabel.setAttribute("for", "commNewTitle");
    form.appendChild(tLabel);
    var title = el("input", "comm-input");
    title.id = "commNewTitle";
    title.type = "text";
    title.placeholder = "What is this about?";
    form.appendChild(title);
    var bLabel = el("label", null, "What do you want to talk about?");
    bLabel.setAttribute("for", "commNewBody");
    form.appendChild(bLabel);
    var body = el("textarea", "comm-textarea");
    body.id = "commNewBody";
    body.rows = 8;
    body.placeholder = "Say it in your own words…";
    form.appendChild(body);
    /* Attach a file — optional, one file per conversation. The file
       uploads first to the group's offsite attachments repo; the post
       then carries only the link. */
    var fileState = { file: null };
    var attachNote = el("p", "comm-note", "");
    var attachBtn = el("button", "btn", "Attach a file");
    attachBtn.type = "button";
    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.style.display = "none";
    fileInput.setAttribute("aria-label", "Choose a file to attach");
    var fileRemove = el("button", "btn", "Remove");
    fileRemove.type = "button";
    fileRemove.style.display = "none";
    function clearFile() {
      fileState.file = null;
      fileInput.value = "";
      attachNote.textContent = "";
      fileRemove.style.display = "none";
    }
    function setAttachNote(msg) { attachNote.textContent = msg || ""; }
    attachBtn.addEventListener("click", function () { fileInput.click(); });
    fileInput.addEventListener("change", function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) { clearFile(); return; }
      if (f.size > ATTACH_MAX_BYTES) {
        clearFile();
        setAttachNote("That file is " + fmtSize(f.size) + " — the limit is 25 MB. Pick a smaller file.");
        return;
      }
      fileState.file = f;
      setAttachNote("Attached: " + f.name + " (" + fmtSize(f.size) + ")");
      fileRemove.style.display = "";
    });
    fileRemove.addEventListener("click", function () { clearFile(); postWithout.style.display = "none"; });
    form.appendChild(attachBtn);
    form.appendChild(fileRemove);
    form.appendChild(attachNote);
    form.appendChild(fileInput);
    var post = el("button", "btn btn-primary", "Post it");
    post.type = "button";
    /* Shown only after an upload fails: post the same conversation
       without the file, the user's choice — never a silent link-less
       post. */
    var postWithout = el("button", "btn", "Post without the file");
    postWithout.type = "button";
    postWithout.style.display = "none";
    function doPost(withFile) {
      var t = title.value.trim();
      var b = body.value.trim();
      if (!t) { notice("Give your conversation a title first."); return; }
      if (!b) { notice("Write a few words about it first."); return; }
      /* The section picker decides the category. No picker means the
         group's single category, as before. */
      var cat = null;
      if (sectionSel) {
        cat = categoryByName(group, sectionSel.value);
        if (cat) state.listCat = { id: cat.id, name: cat.name, label: sectionLabelFor(group, cat.name) };
      } else {
        cat = categoryFor(group);
      }
      var room = roomFor(group);
      if (!cat || !room || !room.repoId) { notice("This space isn't open yet. Check back soon."); return; }
      post.disabled = true;
      postWithout.style.display = "none";
      notice("");
      var bodyPromise = Promise.resolve(b);
      if (withFile && fileState.file) {
        setAttachNote("Uploading " + fileState.file.name + "…");
        bodyPromise = uploadAttachment(group, fileState.file).then(function (att) {
          setAttachNote("");
          return b + "\n\n[" + mdLinkText(att.name) + "](" + att.url + ")";
        }).catch(function (err) {
          if (err && err.expired) throw err;
          setAttachNote("");
          postWithout.style.display = "";
          throw new Error("Your file did not upload. " + (err.message || "Try again, or post without it."));
        });
      }
      bodyPromise.then(function (fullBody) {
        return gql(NEW_MUTATION, { repoId: room.repoId, categoryId: cat.id, title: t, body: fullBody });
      }).then(function (data) {
        var num = data.createDiscussion.discussion.number;
        /* Land on the post, with the confirmation banner — it must
           visibly go somewhere, not vanish after posting. */
        state.justPosted = true;
        showThread(group, num);
      }).catch(function (err) {
        post.disabled = false;
        if (err && err.expired) { notice("Your sign-in expired. Sign in again and it will work."); return; }
        notice(err.message || "Your conversation did not post. Try again.");
      });
    }
    post.addEventListener("click", function () { doPost(true); });
    postWithout.addEventListener("click", function () { doPost(false); });
    form.appendChild(post);
    form.appendChild(postWithout);
    viewBox.appendChild(form);
  }

  /* ---------------- boot ---------------- */
  function renderAll() {
    renderAuth();
    if (!signedIn()) {
      renderGroups();
      return;
    }
    bootstrapAll().then(function () {
      if (state.view === "sections" && state.group) renderSections(state.forumTab);
      else if (state.view === "list" && state.group) renderList(true);
      else if (state.view === "thread" && state.group) showThread(state.group, state.discussionNumber, state.threadBack);
      else if (state.view === "new" && state.group) showNew(state.group, state.section);
      else if (!deepLinked) {
        deepLinked = true;
        var g = deepLinkGroup();
        var grp = g ? (CFG.groups || []).filter(function (x) { return x.id === g; })[0] : null;
        if (grp && groupIsOpen(grp)) {
          /* A direct link to one conversation — the clean
             /community/renoise/?discussion=42 or the older
             /community/?group=renoise&discussion=42. &posted=1 adds
             the "your conversation is live" banner on it. */
          var num = deepLinkDiscussion();
          if (num) {
            if (deepLinkPosted()) state.justPosted = true;
            showThread(grp, num, "sections");
          } else {
            showGroup(grp);
          }
        }
        else renderGroups();
      }
      else renderGroups();
    }).catch(function (err) {
      notice(err.message || "The groups did not load. Try again.");
      renderGroups();
    });
  }

  /* The group's clean site link is /community/renoise/ — one-word
     lowercase id in the path. The older /community/?group=renoise
     deep link keeps working too. */
  function deepLinkGroup() {
    try {
      var m = window.location.search.match(/[?&]group=([^&]+)/);
      if (m) return decodeURIComponent(m[1]);
      var p = window.location.pathname.match(/^\/community\/([^\/]+)\/?$/);
      return p ? decodeURIComponent(p[1]) : null;
    } catch (e) { return null; }
  }

  /* ?discussion=42 — a direct link to one conversation (on the clean
     group link or the older ?group= form), and &posted=1 marks it as
     just posted (the banner). */
  function deepLinkDiscussion() {
    try {
      var m = window.location.search.match(/[?&]discussion=(\d+)/);
      return m ? parseInt(m[1], 10) : 0;
    } catch (e) { return 0; }
  }
  function deepLinkPosted() {
    try { return /[?&]posted=1(&|$)/.test(window.location.search); }
    catch (e) { return false; }
  }

  if (AUTH) AUTH.onAuthChange(function () {
    state.rooms = {};
    renderAll();
  });
  renderAll();
})();
