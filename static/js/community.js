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
 * Reading the forums is open — like forum.renoise.com, anyone can
 * read the portals signed out. GitHub's GraphQL API requires a
 * token even for public conversations, so signed-out reading goes
 * through the public REST API (no token, the visitor's own rate
 * limit); signed-in reading and all posting use GraphQL with the
 * user's token. Posting, replying and liking need a sign-in. The
 * member layer (walls, profiles, people lists) is gated in
 * wall.js — that is the inside; the forums are the public face.
 */
(function () {
  "use strict";

  var CFG = window.FIN_DSP_COMMUNITY_CONFIG || {};

  /* Group families, kept separate wherever groups are listed:
     Trackers / Composition / DAWs (config `families`). A group with
     no family counts as a tracker, so old configs still render. */
  /* Owner order everywhere groups are listed: Composition, DAWs,
     Trackers — same as the wall My Groups module and group picker. */
  var FAMILY_ORDER = ["composition", "daws", "trackers"];
  var FAMILIES = (CFG.families || [{ id: "trackers", label: "Trackers", kick: "Tracker Portals" }])
    .slice().sort(function (a, b) {
      var ia = FAMILY_ORDER.indexOf(a.id), ib = FAMILY_ORDER.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  function familyOf(group) { return (group && group.family) || "trackers"; }
  function familyMeta(group) {
    var id = familyOf(group);
    return FAMILIES.filter(function (f) { return f.id === id; })[0] || FAMILIES[0];
  }
  function groupsInFamily(id) {
    return (CFG.groups || []).filter(function (g) { return familyOf(g) === id; });
  }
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
    listCat: null,         /* { id, name, label } — category the list shows */
    portalCounts: {},      /* groupId -> { bySection, total } */
    portalPools: {},       /* groupId -> { latest: [...], top: [...] } */
    portalLoading: {}      /* groupId -> in-flight count/pool fetches */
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

  /* ---------------- public reading (signed out) ----------------
     The forums are public-readable, like forum.renoise.com: hero,
     sections, conversations and threads all read without a
     sign-in. GraphQL needs a token even for public conversations,
     so signed-out reading uses GitHub's public REST API — no
     token, the visitor's own rate limit (60 calls an hour is
     plenty for reading: a portal load is two calls). Posting,
     replying and liking still need a sign-in. REST answers are
     normalized into the same shapes the GraphQL paths produce, so
     every renderer below works unchanged either way. */
  var PUBLIC_API = "https://api.github.com";
  function publicFetch(path) {
    return fetch(PUBLIC_API + path, {
      headers: { "Accept": "application/vnd.github.html+json" }
    }).then(function (resp) {
      if (!resp.ok) {
        var err = new Error((resp.status === 403 || resp.status === 429)
          ? "GitHub is busy right now — sign in and reading keeps working, or wait a minute and try again."
          : "The conversations did not load. Try again.");
        err.publicFailed = true;
        throw err;
      }
      return resp.json();
    });
  }
  function normalizePublic(d) {
    return {
      number: d.number,
      title: d.title,
      bodyText: (d.body || "").replace(/[#>*`_~\[\]()!-]/g, " "),
      bodyHTML: d.body_html || "",
      url: d.html_url,
      createdAt: d.created_at,
      updatedAt: d.updated_at,
      author: d.user ? { login: d.user.login, avatarUrl: d.user.avatar_url } : null,
      comments: { totalCount: d.comments || 0 },
      category: d.category ? { name: d.category.name } : null
    };
  }
  /* One signed-out bootstrap per group: its categories (so sections
     know they are open) and its newest conversations (counts,
     Latest and Top all derive from that one list). */
  function bootstrapPublic(group) {
    var room = roomFor(group);
    if (room && (room.categories || room.failed)) return Promise.resolve(room);
    if (room && room.loading) return room.loading;
    room = state.rooms[group.id] = {
      repoId: null, categories: null, failed: false, loading: null,
      publicRead: true, publicItems: null
    };
    var base = "/repos/" + CFG.org + "/" + group.discussionsRepo;
    room.loading = Promise.all([
      publicFetch(base + "/discussions/categories?per_page=100"),
      publicFetch(base + "/discussions?per_page=100&sort=updated&direction=desc")
    ]).then(function (res) {
      room.categories = {};
      (res[0] || []).forEach(function (c) {
        room.categories[c.name.toLowerCase()] = { id: c.id, name: c.name, slug: c.slug };
      });
      room.publicItems = (res[1] || []).map(normalizePublic);
      room.loading = null;
      return room;
    }).catch(function (err) {
      room.loading = null;
      room.failed = true;
      throw err;
    });
    return room.loading;
  }
  function bootstrapPublicAll() {
    return Promise.all((CFG.groups || []).map(function (g) {
      return bootstrapPublic(g).catch(function () { return roomFor(g); });
    }));
  }
  /* Public items scoped to the group's own sections, like the
     signed-in pools — default categories never leak in. */
  function publicSectionItems(group) {
    var room = roomFor(group);
    if (!room || !room.publicItems) return null;
    var names = {};
    (group.sections || []).forEach(function (s) { names[s.name.toLowerCase()] = true; });
    if (!Object.keys(names).length) return room.publicItems.slice();
    return room.publicItems.filter(function (d) {
      return d.category && names[d.category.name.toLowerCase()];
    });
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
        : "nodes { number title bodyText createdAt updatedAt author { login avatarUrl } comments { totalCount } category { name } }";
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
    "      nodes { number title bodyText createdAt updatedAt",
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
    state.portalCounts = {};
    state.portalPools = {};
    state.portalLoading = {};
    state.view = "groups";
    state.group = null;
    notice("Your sign-in expired. Sign in again and it will work.");
    renderAll();
  }

  /* ---------------- group portal ---------------- */
  /* A clean group link (/community/<id>/) gets the portal UI below
     the FIN-DSP masthead — hero, left navigation, right blocks —
     rendered into the containers the template provides. The hub
     (/community/, including ?group= deep links) keeps the light hub
     chrome; the forum centre (welcome, pills, section cards, thread
     rows, post cards, composer) is shared between the two. */
  var portalHero = document.getElementById("portalHero");
  var portalLeft = document.getElementById("portalLeft");
  var portalRight = document.getElementById("portalRight");
  function portalGroupFromPath() {
    try {
      var m = window.location.pathname.match(/^\/community\/([^\/]+)\/?$/);
      if (!m) return null;
      var id = decodeURIComponent(m[1]);
      return (CFG.groups || []).filter(function (g) { return g.id === id; })[0] || null;
    } catch (e) { return null; }
  }
  var portalGroup = portalHero ? portalGroupFromPath() : null;

  function relTime(iso) {
    var t = new Date(iso).getTime();
    if (!t) return "";
    var mins = Math.floor((Date.now() - t) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return mins + " min ago";
    var hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + (hrs === 1 ? " hr ago" : " hrs ago");
    var days = Math.floor(hrs / 24);
    if (days < 30) return days + (days === 1 ? " day ago" : " days ago");
    return fmtDate(iso);
  }

  function avatarEl(author) {
    if (author && author.avatarUrl) {
      var img = el("img", "pt-avatar");
      img.src = author.avatarUrl;
      img.alt = "";
      img.loading = "lazy";
      return img;
    }
    var login = (author && author.login) || "?";
    return el("span", "pt-avatar", login.slice(0, 2).toUpperCase());
  }

  /* Section counts and Latest/Top pools, cached per group so the
     left nav, the welcome chips, the right rail and the centre tabs
     share one fetch each instead of asking GitHub four times. */
  function fetchCounts(group) {
    if (state.portalCounts[group.id]) return Promise.resolve(state.portalCounts[group.id]);
    if (!signedIn()) {
      /* Signed out: counts derive from the public bootstrap list. */
      var items = publicSectionItems(group);
      if (!items) return Promise.resolve(null);
      var bySection = {}, total = 0;
      (group.sections || []).forEach(function (s) { bySection[s.name] = 0; });
      items.forEach(function (d) {
        var name = d.category && d.category.name;
        (group.sections || []).forEach(function (s) {
          if (name && s.name.toLowerCase() === name.toLowerCase()) {
            bySection[s.name] += 1;
            total += 1;
          }
        });
      });
      state.portalCounts[group.id] = { bySection: bySection, total: total };
      return Promise.resolve(state.portalCounts[group.id]);
    }
    var loading = state.portalLoading[group.id] || (state.portalLoading[group.id] = {});
    if (loading.counts) return loading.counts;
    var sections = group.sections || [];
    var q = aliasedQuery(group, sections, null, 1);
    if (!q) return Promise.resolve(null); /* categories not known yet — do not cache zeros */
    loading.counts = gql(q, { owner: CFG.org, name: group.discussionsRepo }).then(function (data) {
      var repo = data && data.repository;
      var bySection = {}, total = 0;
      sections.forEach(function (s, i) {
        var node = repo && repo["s" + i];
        if (node && typeof node.totalCount === "number") {
          bySection[s.name] = node.totalCount;
          total += node.totalCount;
        }
      });
      state.portalCounts[group.id] = { bySection: bySection, total: total };
      loading.counts = null;
      return state.portalCounts[group.id];
    }).catch(function () { loading.counts = null; return null; });
    return loading.counts;
  }

  function fetchPool(group, tab) {
    var pools = state.portalPools[group.id] || (state.portalPools[group.id] = {});
    if (pools[tab]) return Promise.resolve(pools[tab]);
    if (!signedIn()) {
      /* Signed out: Latest / Top derive from the public list. */
      var items = publicSectionItems(group);
      if (!items) return Promise.resolve([]);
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
      pools[tab] = items;
      return Promise.resolve(items);
    }
    var loading = state.portalLoading[group.id] || (state.portalLoading[group.id] = {});
    if (loading[tab]) return loading[tab];
    var sections = group.sections || [];
    var field = tab === "top" ? "COMMENTS" : "UPDATED_AT";
    var q = aliasedQuery(group, sections, field, 5);
    if (!q) return Promise.resolve([]);
    loading[tab] = gql(q, { owner: CFG.org, name: group.discussionsRepo }).then(function (data) {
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
      pools[tab] = items;
      loading[tab] = null;
      return items;
    }).catch(function (err) { loading[tab] = null; throw err; });
    return loading[tab];
  }

  /* Fill every count on the page from the one cached fetch: left nav,
     section cards, welcome chip, About numbers. A failed count
     leaves the spots blank — the sections still open. */
  function fillCounts(group) {
    return fetchCounts(group).then(function (c) {
      if (!c) return;
      (group.sections || []).forEach(function (s, i) {
        var n = c.bySection[s.name];
        if (typeof n !== "number") return;
        var nav = document.getElementById("pt-sec-count-" + i);
        if (nav) nav.textContent = n.toLocaleString("en-US");
        var card = document.getElementById("comm-sec-count-" + i);
        if (card) card.textContent = n.toLocaleString("en-US") + (n === 1 ? " conversation" : " conversations");
      });
      var tot = document.getElementById("pt-sec-count-total");
      if (tot) tot.textContent = c.total.toLocaleString("en-US");
      var chip = document.getElementById("pt-chip-convs");
      if (chip) chip.textContent = c.total.toLocaleString("en-US");
      var stat = document.getElementById("pt-stat-convs");
      if (stat) stat.textContent = c.total.toLocaleString("en-US");
    });
  }

  function fillTrendList(id, group, items, kind) {
    var body = document.getElementById(id);
    if (!body) return;
    body.textContent = "";
    if (!items.length) {
      body.className = "pt-mod-b";
      body.appendChild(el("p", "pt-signin-note",
        kind === "top"
          ? "Nothing trending yet — replies put conversations here."
          : "No conversations yet — start the first one."));
      return;
    }
    body.className = "pt-mod-b flush";
    items.forEach(function (d) {
      var row = el("button", "pt-trend");
      row.type = "button";
      row.appendChild(el("div", "pt-tt", d.title));
      var meta = kind === "top"
        ? (d.comments.totalCount + (d.comments.totalCount === 1 ? " reply" : " replies") +
           " · " + sectionLabelFor(group, d.category && d.category.name))
        : (sectionLabelFor(group, d.category && d.category.name) + " · " +
           (d.author ? d.author.login : "Someone") + " · " + relTime(d.updatedAt));
      row.appendChild(el("div", "pt-tm", meta));
      row.addEventListener("click", function () { showThread(group, d.number, "sections"); });
      body.appendChild(row);
    });
  }

  function fillPortalData(group) {
    fillCounts(group);
    fetchPool(group, "latest").then(function (items) {
      fillTrendList("ptLatestBody", group, items.slice(0, 5), "latest");
    }).catch(function () {
      var b = document.getElementById("ptLatestBody");
      if (b) b.textContent = "Couldn't load right now.";
    });
    fetchPool(group, "top").then(function (items) {
      var withReplies = items.filter(function (d) {
        return d.comments && d.comments.totalCount > 0;
      });
      fillTrendList("ptTrendBody", group, withReplies.slice(0, 5), "top");
    }).catch(function () {
      var b = document.getElementById("ptTrendBody");
      if (b) b.textContent = "Couldn't load right now.";
    });
  }

  function portalModule(title, count, altCls) {
    var mod = el("section", "pt-mod");
    var h = el("div", "pt-mod-h" + (altCls ? " " + altCls : ""));
    h.appendChild(document.createTextNode(title));
    if (count !== null && count !== undefined) {
      h.appendChild(el("span", "pt-count", String(count)));
    }
    mod.appendChild(h);
    return mod;
  }

  /* Portal hero artwork: the real asset per app — Renoise looks
     like Renoise, OpenMPT and MilkyTracker each have their own —
     graded to every site theme and served from the media repo
     (config portalHeroBase, <group id>-<theme>.webp). The variant
     swaps the instant the theme switches; only the current theme's
     variant ever loads. Cover-crop, never letterboxed.

     PRESERVED ALTERNATE (owner, Dec 13, 2026: "don't delete those
     assets — those look cool too"): heroArtSvgGrid below is the
     theme-driven SVG pattern-grid artwork the portals shipped
     with first. It stays in the codebase, flagged off, so it can
     be brought back; an archive copy with its CSS lives in
     ~/workspace/fin-dsp-community/portal-heroes/. */
  var HERO_ART_SVG_GRID = false;

  function heroTheme() {
    return document.documentElement.getAttribute("data-theme") || "midnight";
  }
  function heroUrl(group) {
    var base = CFG.portalHeroBase || "";
    return base + group.id + "-" + heroTheme() + ".webp";
  }
  var heroImg = null;
  var heroGroup = null;
  function heroArt(group) {
    /* A group with heroArt: "grid" in config (no graded asset yet,
       e.g. SunVox) uses the pattern grid; the graded-asset portals
       are untouched. */
    if (HERO_ART_SVG_GRID || group.heroArt === "grid") {
      heroImg = null;
      heroGroup = null;
      return heroArtSvgGrid(group);
    }
    heroGroup = group;
    var img = el("img", "pt-hero-art");
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.decoding = "async";
    img.src = heroUrl(group);
    img.addEventListener("error", function () {
      /* A variant that fails to load falls back to the default
         theme's variant once, then hides — the hero band and title
         stand on their own. */
      var fallback = (CFG.portalHeroBase || "") + group.id + "-midnight.webp";
      if (img.src !== fallback) img.src = fallback;
      else img.style.display = "none";
    });
    heroImg = img;
    return img;
  }
  /* Theme switch -> swap the hero variant. Preload first so the
     band never flashes empty; the old variant stays until the new
     one is ready. Registered once — community.js re-runs after
     pjax swaps, and heroImg always points at the live hero. */
  if (!window.__findspHeroThemeHook) {
    window.__findspHeroThemeHook = true;
    new MutationObserver(function () {
      if (!heroImg || !heroGroup || HERO_ART_SVG_GRID) return;
      var url = heroUrl(heroGroup);
      if (heroImg.src === url) return;
      var pre = new Image();
      pre.onload = function () { if (heroImg) heroImg.src = url; };
      pre.src = url;
    }).observe(document.documentElement,
      { attributes: true, attributeFilter: ["data-theme"] });
  }

  /* Pattern-editor grid artwork, theme-driven: inline SVG cells
     colored from the theme variables, so the hero recolors the
     instant the theme switches — all 72 themes, zero image weight.
     Seeded per app so each portal's pattern is its own.
     (Preserved alternate — see HERO_ART_SVG_GRID above.) */
  function heroArtSvgGrid(group) {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "pt-hero-art");
    svg.setAttribute("viewBox", "0 0 754 188");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.setAttribute("aria-hidden", "true");
    var seed = 7;
    String(group.id || "").split("").forEach(function (ch) {
      seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
    });
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var palette = ["var(--blue)", "var(--heading)", "var(--line)", "var(--blue-mid)"];
    var cols = 26, rows = 12, cw = 24, chh = 12, gx = 5, gy = 4;
    for (var c = 0; c < cols; c++) {
      for (var r = 0; r < rows; r++) {
        var wave = 0.5 + 0.5 * Math.sin(c * 0.52 + r * 0.34 + seed % 6);
        var v = wave * 0.72 + rnd() * 0.38;
        if (v < 0.16) continue;
        var rect = document.createElementNS(NS, "rect");
        rect.setAttribute("x", String(c * (cw + gx)));
        rect.setAttribute("y", String(r * (chh + gy)));
        rect.setAttribute("width", String(cw));
        rect.setAttribute("height", String(chh));
        rect.setAttribute("rx", "2");
        rect.setAttribute("fill", palette[(c + r * 2) % palette.length]);
        rect.setAttribute("fill-opacity", String(Math.min(0.95, 0.1 + v * 0.85).toFixed(2)));
        svg.appendChild(rect);
      }
    }
    return svg;
  }

  function renderPortalHero(group) {
    portalHero.textContent = "";
    var hero = el("section", "pt-hero");
    hero.appendChild(heroArt(group));
    var inner = el("div", "pt-hero-in");
    inner.appendChild(el("div", "pt-kick", "FIN-DSP " + (familyMeta(group).kick || "Portals")));
    var h1 = el("h1");
    var L = window.FIN_DSP_GROUP_LOGOS;
    var url = L && L.url(group.id);
    if (url) {
      var tile = el("span", "pt-hero-logo");
      var img = el("img");
      img.src = url;
      img.alt = group.name + " logo";
      img.addEventListener("error", function () { tile.remove(); });
      tile.appendChild(img);
      h1.appendChild(tile);
    }
    h1.appendChild(document.createTextNode("The " + group.name + " Portal"));
    inner.appendChild(h1);
    if (group.tagline) inner.appendChild(el("p", null, group.tagline));
    hero.appendChild(inner);
    portalHero.appendChild(hero);
    var crumbs = el("nav", "pt-crumbs");
    crumbs.setAttribute("aria-label", "Breadcrumb");
    crumbs.appendChild(link("/", "FIN-DSP"));
    crumbs.appendChild(el("span", "pt-sep", "›"));
    crumbs.appendChild(link("/community/", "Community"));
    crumbs.appendChild(el("span", "pt-sep", "›"));
    crumbs.appendChild(el("b", null, group.name));
    portalHero.appendChild(crumbs);
  }

  function renderPortalLeft(group) {
    portalLeft.textContent = "";
    /* Tracker Portals: every app, square logo then name, this app
       highlighted. Real links to each group's own page. */
    var portals = portalModule("FIN-DSP Portals", (CFG.groups || []).length, "pt-alt2");
    var pBody = el("div", "pt-mod-b flush");
    FAMILIES.forEach(function (fam) {
      var famGroups = groupsInFamily(fam.id);
      if (!famGroups.length) return;
      pBody.appendChild(el("div", "pt-family-head", fam.label));
      famGroups.forEach(function (g) {
      var row = link("/community/" + g.id + "/", null);
      row.className = "pt-portal-row" + (g.id === group.id ? " active" : "");
      var chip = groupLogoChip(g.id, g.name);
      if (chip) row.appendChild(chip);
      var txt = el("span");
      txt.appendChild(el("span", "pt-pname", g.name));
      var sub = (g.tagline || "").split("·")[0].trim();
      if (sub) {
        txt.appendChild(el("br"));
        txt.appendChild(el("span", "pt-psub", sub));
      }
      row.appendChild(txt);
      if (signedIn() && groupIsOpen(g)) {
        row.appendChild(el("span", "pt-tag live", "Live"));
      }
      pBody.appendChild(row);
      });
    });
    portals.appendChild(pBody);
    portalLeft.appendChild(portals);

    /* This app's sections, concept icon then name, counts on the
       right. Clicking opens the section in the centre. */
    var secs = group.sections || [];
    if (secs.length) {
      var mod = portalModule(group.name + " Sections", secs.length);
      var body = el("div", "pt-mod-b flush");
      var ul = el("ul", "pt-navlist");
      var allLi = el("li");
      allLi.setAttribute("data-pt-nav", "all");
      var allBtn = el("button", null);
      allBtn.type = "button";
      allBtn.appendChild(el("span", "pt-dot"));
      allBtn.appendChild(document.createTextNode("All conversations"));
      var allN = el("span", "pt-n", "");
      allN.id = "pt-sec-count-total";
      allBtn.appendChild(allN);
      allBtn.addEventListener("click", function () {
        renderSections("categories");
      });
      allLi.appendChild(allBtn);
      ul.appendChild(allLi);
      secs.forEach(function (s, i) {
        var li = el("li");
        li.setAttribute("data-pt-nav", s.name);
        var b = el("button", null);
        b.type = "button";
        var icons = window.FIN_DSP_SECTION_ICONS;
        if (icons) b.appendChild(icons.chip(s));
        else b.appendChild(el("span", "pt-dot"));
        b.appendChild(document.createTextNode(s.label || s.name));
        var n = el("span", "pt-n", "");
        n.id = "pt-sec-count-" + i;
        b.appendChild(n);
        b.addEventListener("click", function () {
          showSection(group, s);
        });
        li.appendChild(b);
        ul.appendChild(li);
      });
      body.appendChild(ul);
      mod.appendChild(body);
      portalLeft.appendChild(mod);
    }

    var how = portalModule("How This Portal Works", null, "pt-alt");
    var howBody = el("div", "pt-mod-b");
    var steps = el("ol", "pt-steps");
    [
      "Every post lives in GitHub Discussions — GitHub is the engine and the database.",
      "This page is just a friendlier face on it. Nothing to install, no second account.",
      "Reading is open to everyone. Sign in with GitHub to post — no new account, no new password, and your posts carry your name.",
      "The same face fits every app — Trackers, Composition and DAWs each keep their own portals, kept separate."
    ].forEach(function (t) {
      var li = el("li");
      li.appendChild(el("span", null, t));
      steps.appendChild(li);
    });
    howBody.appendChild(steps);
    how.appendChild(howBody);
    portalLeft.appendChild(how);
  }

  function renderPortalRight(group) {
    /* About module is server-rendered with the page text; name it for
       this app and add the real numbers + portal link once. */
    var head = document.getElementById("portalAboutHead");
    if (head) head.textContent = "About " + group.name;
    var aboutBody = document.getElementById("portalAboutBody");
    if (aboutBody && !aboutBody.getAttribute("data-pt-done")) {
      aboutBody.setAttribute("data-pt-done", "1");
      var stats = el("div", "pt-statgrid pt-about-stats");
      var s1 = el("div", "pt-stat");
      var convs = el("b", null, "–");
      convs.id = "pt-stat-convs";
      s1.appendChild(convs);
      s1.appendChild(el("span", null, "Conversations"));
      stats.appendChild(s1);
      var s2 = el("div", "pt-stat");
      s2.appendChild(el("b", null, String((group.sections || []).length)));
      s2.appendChild(el("span", null, "Sections"));
      stats.appendChild(s2);
      aboutBody.appendChild(stats);
      if (group.portal) {
        var p = el("p", "pt-about-link");
        var a = link(group.portal, "Open the " + group.name + " portal");
        a.className = "btn";
        p.appendChild(a);
        aboutBody.appendChild(p);
      }
    }

    portalRight.textContent = "";
    var latest = portalModule("Latest Activity", null, "pt-alt");
    var latestBody = el("div", "pt-mod-b");
    latestBody.id = "ptLatestBody";
    latestBody.appendChild(el("p", "pt-signin-note", "Loading…"));
    latest.appendChild(latestBody);
    portalRight.appendChild(latest);

    var trend = portalModule("Trending in " + group.name, null, "pt-alt2");
    var trendBody = el("div", "pt-mod-b");
    trendBody.id = "ptTrendBody";
    trendBody.appendChild(el("p", "pt-signin-note", "Loading…"));
    trend.appendChild(trendBody);
    portalRight.appendChild(trend);

    var more = portalModule("More on FIN-DSP", null);
    var moreBody = el("div", "pt-mod-b flush");
    var ul = el("ul", "pt-navlist");
    [
      ["/community/", "Community hub"],
      ["/wall/", "My Wall"],
      ["/trackers/", "Trackers"],
      ["/mod-player.html", "Mod Player"],
      ["/discovery.html", "GitHub Discovery"]
    ].forEach(function (pair) {
      var li = el("li");
      var a = link(pair[0], null);
      a.appendChild(el("span", "pt-dot"));
      a.appendChild(document.createTextNode(pair[1]));
      li.appendChild(a);
      ul.appendChild(li);
    });
    moreBody.appendChild(ul);
    more.appendChild(moreBody);
    portalRight.appendChild(more);
  }

  function updatePortalNav() {
    if (!portalGroup || !portalLeft) return;
    var active = null;
    if (state.view === "sections") active = "all";
    else if (state.section) active = state.section.name;
    else if (state.view === "thread" && state.thread && state.thread.category) {
      var secs = portalGroup.sections || [];
      for (var i = 0; i < secs.length; i++) {
        if (secs[i].name === state.thread.category.name) { active = secs[i].name; break; }
      }
    }
    var lis = portalLeft.querySelectorAll("[data-pt-nav]");
    Array.prototype.forEach.call(lis, function (li) {
      li.classList.toggle("on", li.getAttribute("data-pt-nav") === active);
    });
  }

  /* The portal frame: hero, left navigation, right blocks. Rendered
     from config alone so it is up before GitHub answers; counts and
     activity fill in after the bootstrap (withData). */
  function renderPortalFrame(group, withData) {
    if (!portalGroup) return;
    /* Per-app identity: the wrap carries the app's brand accents
       (hero kick, module squares, active markers) so each portal
       reads as its own place inside the shared layout. */
    var wrap = document.querySelector(".portal-wrap");
    if (wrap) wrap.classList.add("pt-app-" + group.id);
    renderPortalHero(group);
    renderPortalLeft(group);
    renderPortalRight(group);
    updatePortalNav();
    if (withData) fillPortalData(group);
  }

  /* Fallback centre when public reading could not load (GitHub
     busy / rate limit): the welcome, why, and the way in — signing
     in reads through the user's own token instead. */
  function renderPortalSignedOut(group) {
    clear();
    state.view = "sections";
    state.forumTab = "categories";
    state.group = group;
    state.section = null;
    viewBox.appendChild(welcomeCard(group));
    var card = el("section", "pt-welcome");
    var txt = el("div");
    txt.appendChild(el("h2", null, "Sign in to join in"));
    txt.appendChild(el("p", null,
      "Reading " + group.name + " is open to everyone, but GitHub is busy right now. " +
      "Sign in and reading keeps working — and you can post. " +
      "Signing in connects your GitHub account — FIN-DSP never sees your password, GitHub handles the sign-in."));
    card.appendChild(txt);
    var actions = el("div", "pt-actions");
    var btn = el("button", "btn btn-primary", "Sign in with GitHub");
    btn.type = "button";
    btn.setAttribute("data-action", "login");
    btn.addEventListener("click", function () { AUTH.startLogin(); });
    actions.appendChild(btn);
    card.appendChild(actions);
    viewBox.appendChild(card);
    updatePortalNav();
  }

  /* Centre welcome card, from the preview: headline, one line, the
     new-conversation button, and honest chips (real counts only). */
  function welcomeCard(group) {
    var card = el("section", "pt-welcome");
    var txt = el("div");
    txt.appendChild(el("h2", null, "Talk " + group.name + " like it's a forum, not a repo."));
    txt.appendChild(el("p", null,
      "Pick a section, or jump straight into a conversation. You read and post right here on FIN-DSP."));
    card.appendChild(txt);
    var actions = el("div", "pt-actions");
    var btn = el("button", "btn btn-primary", "+ New conversation");
    btn.type = "button";
    btn.addEventListener("click", function () {
      if (signedIn()) showNew(group, state.section);
      else AUTH.startLogin();
    });
    actions.appendChild(btn);
    card.appendChild(actions);
    var chips = el("div", "pt-chips");
    var c1 = el("span", "pt-chip");
    var b1 = el("b", null, "–");
    b1.id = "pt-chip-convs";
    c1.appendChild(b1);
    c1.appendChild(document.createTextNode(" conversations"));
    chips.appendChild(c1);
    var c2 = el("span", "pt-chip");
    c2.appendChild(el("b", null, String((group.sections || []).length)));
    c2.appendChild(document.createTextNode(" sections"));
    chips.appendChild(c2);
    var c3 = el("span", "pt-chip");
    c3.appendChild(document.createTextNode("Engine: "));
    c3.appendChild(el("b", null, "GitHub Discussions"));
    chips.appendChild(c3);
    card.appendChild(chips);
    return card;
  }

  /* One conversation row, preview treatment: avatar, title, excerpt,
     meta with the section chip, replies count on the right. */
  function threadRow(group, item, back, showCat) {
    var row = el("button", "pt-thread");
    row.type = "button";
    row.appendChild(avatarEl(item.author));
    var body = el("span", "pt-tbody");
    body.appendChild(el("h3", null, item.title));
    var excerpt = (item.bodyText || "").replace(/\s+/g, " ").trim();
    if (excerpt) body.appendChild(el("span", "pt-excerpt", excerpt.slice(0, 180)));
    var meta = el("span", "pt-meta");
    if (showCat) {
      meta.appendChild(el("span", "pt-cat",
        sectionLabelFor(group, item.category && item.category.name)));
    }
    meta.appendChild(el("span", null,
      (item.author ? item.author.login : "Someone") + " · " + relTime(item.createdAt)));
    body.appendChild(meta);
    row.appendChild(body);
    var replies = item.comments ? item.comments.totalCount : 0;
    var nums = el("span", "pt-nums");
    nums.appendChild(el("b", null, String(replies)));
    nums.appendChild(el("span", null, replies === 1 ? "reply" : "replies"));
    nums.appendChild(el("span", "pt-last", relTime(item.updatedAt)));
    row.appendChild(nums);
    row.addEventListener("click", function () { showThread(group, item.number, back); });
    return row;
  }

  function backPill(text, onClick) {
    var b = el("button", "btn pt-back", text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  /* ---------------- views ---------------- */
  /* The sign-in box here is only a pointer at the header flow — the
     code panel and the sign-out button live in the header, top right,
     on every page. There is one sign-in flow, not two. */
  function renderAuth() {
    authBox.textContent = "";
    if (portalGroup) { renderPortalAuth(); return; }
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
    intro.appendChild(el("p", null, "The Community hub is private — sign in to enter. Signing in connects your GitHub account — FIN-DSP never sees your password, GitHub handles the sign-in."));
    var btn = el("button", "btn btn-primary", "Sign in with GitHub");
    btn.type = "button";
    btn.setAttribute("data-action", "login");
    btn.addEventListener("click", function () { AUTH.startLogin(); });
    intro.appendChild(btn);
    authBox.appendChild(intro);
  }

  /* Portal sign-in module (right rail, preview position). The one
     sign-in flow still lives in the header; this is its portal face. */
  function renderPortalAuth() {
    var mod = portalModule(signedIn() ? "Signed In" : "Sign In — No Password", null, "pt-alt");
    var body = el("div", "pt-mod-b");
    if (signedIn()) {
      var u = currentUser();
      var who = el("div", "pt-who");
      who.appendChild(avatarEl(u));
      var txt = el("div");
      txt.appendChild(el("b", null, u ? u.login : ""));
      txt.appendChild(el("span", null, "Signed in with GitHub"));
      who.appendChild(txt);
      body.appendChild(who);
      body.appendChild(el("p", "pt-signin-note",
        "You can post and reply across every FIN-DSP portal with this one sign-in."));
      var wall = link("/wall/", "My Wall");
      wall.className = "btn";
      body.appendChild(wall);
    } else {
      body.appendChild(el("p", "pt-signin-note",
        "One GitHub account works here and on every FIN-DSP portal. No new account, no new password."));
      var steps = el("ol", "pt-steps");
      [
        "Tap the button and GitHub asks you to confirm it's you.",
        "GitHub sends you straight back here, signed in.",
        "Your posts carry your GitHub name — nothing else to set up."
      ].forEach(function (t) {
        var li = el("li");
        li.appendChild(el("span", null, t));
        steps.appendChild(li);
      });
      body.appendChild(steps);
      var btn = el("button", "btn btn-primary", "Sign in with GitHub");
      btn.type = "button";
      btn.setAttribute("data-action", "login");
      btn.style.width = "100%";
      btn.style.marginTop = "10px";
      btn.addEventListener("click", function () { AUTH.startLogin(); });
      body.appendChild(btn);
    }
    mod.appendChild(body);
    authBox.appendChild(mod);
  }

  function groupStatus(group) {
    /* The forums are public-readable: signed-out visitors get the
       real state from the public bootstrap, and the group opens
       either way. Sign-in is for posting and the member layer. */
    var room = roomFor(group);
    if (!room || !room.categories) {
      return { open: true, line: "Open to read — sign in to post and join in." };
    }
    if (!groupIsOpen(group)) return { open: false, line: "Not open yet — this space is ready here, but the conversation room behind it hasn't been set up yet. Check back soon." };
    if (!signedIn() && room.publicItems) {
      var items = publicSectionItems(group) || [];
      var n = items.length;
      return { open: true, line: n + (n === 1 ? " conversation" : " conversations") +
        " · open to read — sign in to post." };
    }
    return { open: true, line: signedIn() ? "" : "Open to read — sign in to post and join in." };
  }

  /* Private hub gate: the hub lists every group, so it sits
     behind sign-in like the wall and profiles. Content is
     preserved — signed-in members get renderGroups() as before. */
  function renderHubPrivate() {
    clear();
    state.view = "hub-private";
    var box = el("div", "comm-signin");
    box.appendChild(el("h2", "comm-h", "Members Only"));
    box.appendChild(el("p", null,
      "The FIN-DSP Community hub is private. Sign in with GitHub to enter — no new account, no new password."));
    var btn = el("button", "btn btn-primary", "Sign in with GitHub");
    btn.type = "button";
    btn.setAttribute("data-action", "login");
    btn.addEventListener("click", function () { AUTH.startLogin(); });
    box.appendChild(btn);
    viewBox.appendChild(box);
  }

  function renderGroups() {
    clear();
    state.view = "groups";
    viewBox.appendChild(el("h2", "comm-h", "Pick a group"));
    viewBox.appendChild(el("p", "comm-lede", "Trackers, Composition environments and DAWs — kept separate. Each app has its own space; open one to see what's being talked about."));
    FAMILIES.forEach(function (fam) {
      var famGroups = groupsInFamily(fam.id);
      if (!famGroups.length) return;
      viewBox.appendChild(el("h2", "comm-h comm-family-head", fam.label));
      if (fam.desc) viewBox.appendChild(el("p", "comm-lede", fam.desc));
      famGroups.forEach(function (group) {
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
    var row = el("div", "pt-toolbar");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Forum views");
    [["categories", "Categories"], ["latest", "Latest"], ["top", "Top"]].forEach(function (pair) {
      var on = state.forumTab === pair[0];
      var t = el("button", "pt-pill comm-tab" + (on ? " on active" : ""), pair[1]);
      t.type = "button";
      t.setAttribute("aria-pressed", on ? "true" : "false");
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
    if (!portalGroup) {
      var back = el("p", null);
      back.appendChild(link("/community/", "← All groups"));
      viewBox.appendChild(back);
      viewBox.appendChild(el("h2", "comm-h", group.name + " forum"));
      if (group.tagline) viewBox.appendChild(el("p", "comm-lede", group.tagline));
    }
    viewBox.appendChild(welcomeCard(group));
    viewBox.appendChild(forumTabs());
    var body = el("div", "pt-forum-body");
    viewBox.appendChild(body);
    if (state.forumTab === "categories") {
      renderSectionRows(group, body);
    } else {
      renderMerged(group, state.forumTab, body);
    }
    updatePortalNav();
    if (portalGroup) fillPortalData(group);
    else fillCounts(group);
  }

  function renderSectionRows(group, container) {
    var sections = group.sections || [];
    if (!sections.length) {
      container.appendChild(el("p", null, "No sections yet — check back soon."));
      return;
    }
    var list = el("div", "pt-section-list");
    sections.forEach(function (s, i) {
      var cat = categoryByName(group, s.name);
      var card = el("section", "comm-section");
      var head = sectionHead(group, s,
        el("h3", "comm-section-name", s.label || s.name), "comm-section-head");
      card.appendChild(head);
      if (s.desc) card.appendChild(el("p", "comm-section-desc", s.desc));
      var foot = el("div", "pt-section-foot");
      var meta = el("p", "comm-section-meta");
      if (!cat) {
        meta.appendChild(el("span", null, "Not open yet."));
      } else {
        var count = el("span", null, "…");
        count.id = "comm-sec-count-" + i;
        meta.appendChild(count);
      }
      foot.appendChild(meta);
      if (cat) {
        var open = el("button", "btn", "Open");
        open.type = "button";
        open.addEventListener("click", function () { showSection(group, s); });
        foot.appendChild(open);
        var nameEl = head.querySelector(".comm-section-name");
        if (nameEl) {
          nameEl.style.cursor = "pointer";
          nameEl.addEventListener("click", function () { showSection(group, s); });
        }
      }
      card.appendChild(foot);
      list.appendChild(card);
    });
    container.appendChild(list);
  }

  /* Latest and Top: the newest / most-replied conversations from
     every section, merged and sorted in the browser — the same
     shape as forum.renoise.com's views. The pool is cached and
     shared with the right rail. */
  function renderMerged(group, tab, container) {
    container.appendChild(el("p", null, "Loading…"));
    fetchPool(group, tab).then(function (pool) {
      var items = pool.slice(0, 20);
      container.textContent = "";
      var list = el("section", "pt-threadlist");
      list.setAttribute("aria-label", "Conversations");
      if (!items.length) {
        list.appendChild(el("div", "pt-empty", "No conversations yet — start the first one."));
      } else {
        items.forEach(function (item) {
          list.appendChild(threadRow(group, item, "sections", true));
        });
      }
      container.appendChild(list);
    }).catch(function (err) {
      if (err && err.expired) { handleAuthLoss(); return; }
      container.textContent = "";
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

  function listHeader(group) {
    var frag = document.createDocumentFragment();
    frag.appendChild(backPill(
      state.section ? "← " + group.name + " forum" : "← All groups",
      function () {
        if (state.section) renderSections(state.forumTab);
        else if (portalGroup && group.sections && group.sections.length) renderSections("categories");
        else renderGroups();
      }));
    frag.appendChild(listHead(group));
    if (state.section && state.section.desc) {
      frag.appendChild(el("p", "comm-lede", state.section.desc));
    }
    return frag;
  }

  function renderList(loading) {
    clear();
    var group = state.group;
    viewBox.appendChild(listHeader(group));
    if (loading) viewBox.appendChild(el("p", null, "Loading…"));
    updatePortalNav();
    var cat = state.listCat;
    if (!cat) {
      viewBox.appendChild(el("p", null, "This space isn't open yet. Check back soon."));
      return;
    }
    if (!signedIn()) {
      /* Public read: the section's conversations over REST. */
      publicFetch("/repos/" + CFG.org + "/" + group.discussionsRepo +
        "/discussions?category_id=" + cat.id +
        "&per_page=30&sort=updated&direction=desc")
        .then(function (items) {
          state.listItems = (items || []).map(normalizePublic);
          state.listHasMore = false;
          state.listCursor = null;
          drawList();
        }).catch(function (err) {
          notice(err.message || "The conversations did not load. Try again.");
          drawList();
        });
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
    viewBox.appendChild(listHeader(group));
    var toolbar = el("div", "pt-toolbar");
    var start = el("button", "btn btn-primary", "+ Start a conversation");
    start.type = "button";
    start.addEventListener("click", function () {
      if (signedIn()) showNew(group, state.section);
      else AUTH.startLogin();
    });
    toolbar.appendChild(start);
    if (!signedIn()) {
      toolbar.appendChild(el("span", "pt-signin-note",
        "Reading is open — sign in to post."));
    }
    viewBox.appendChild(toolbar);
    var list = el("section", "pt-threadlist");
    list.setAttribute("aria-label", "Conversations");
    if (!state.listItems.length) {
      list.appendChild(el("div", "pt-empty", "No conversations yet — start the first one."));
    } else {
      state.listItems.forEach(function (item) {
        list.appendChild(threadRow(group, item, "list", false));
      });
    }
    viewBox.appendChild(list);
    if (state.listHasMore) {
      var more = el("button", "btn", "Show more");
      more.type = "button";
      more.addEventListener("click", function () { renderList(false); });
      viewBox.appendChild(more);
    }
    updatePortalNav();
  }

  function showThread(group, number, back) {
    state.group = group;
    state.discussionNumber = number;
    state.view = "thread";
    state.threadBack = back || "list";
    state.thread = null;
    clear();
    viewBox.appendChild(el("p", null, "Loading…"));
    if (!signedIn()) {
      /* Public read: the conversation and its replies over REST. */
      var base = "/repos/" + CFG.org + "/" + group.discussionsRepo +
        "/discussions/" + number;
      Promise.all([
        publicFetch(base),
        publicFetch(base + "/comments?per_page=50")
      ]).then(function (res) {
        var t = normalizePublic(res[0]);
        var comments = (res[1] || []).map(function (c) {
          return {
            id: c.id,
            bodyHTML: c.body_html || "",
            createdAt: c.created_at,
            author: c.user ? { login: c.user.login, avatarUrl: c.user.avatar_url } : null
          };
        });
        t.id = null;
        t.comments = {
          nodes: comments,
          pageInfo: { hasNextPage: comments.length >= 50, endCursor: null }
        };
        state.thread = t;
        drawThread();
      }).catch(function (err) {
        notice(err.message || "That conversation did not load. Try again.");
        state.justPosted = false;
        if (state.listCat) { state.view = "list"; drawList(); }
        else if (state.group && state.group.sections && state.group.sections.length) { renderSections(state.forumTab); }
        else { renderGroups(); }
      });
      return;
    }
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

  function postCard(author, createdAt, bodyHTML, badge, isReply) {
    var card = el("article", "pt-post" + (isReply ? " pt-reply-post" : ""));
    var h = el("div", "pt-post-h");
    h.appendChild(avatarEl(author));
    h.appendChild(el("b", null, author ? author.login : "Someone"));
    var when = el("span", "pt-when", relTime(createdAt));
    when.title = fmtDate(createdAt);
    h.appendChild(when);
    if (badge) h.appendChild(el("span", "pt-badge", badge));
    card.appendChild(h);
    var b = el("div", "comm-body");
    b.innerHTML = bodyHTML || "";
    card.appendChild(b);
    return card;
  }

  function drawThread() {
    clear();
    var group = state.group;
    var t = state.thread;
    viewBox.appendChild(backPill(
      state.threadBack === "sections"
        ? "← " + group.name + " forum"
        : "← All conversations in " + (state.section ? state.section.label || state.section.name : group.name),
      function () {
        if (state.threadBack === "sections") { renderSections(state.forumTab); return; }
        state.view = "list";
        renderList(false);
      }));
    /* Just posted: say so plainly, on the post itself, with links
       onwards — the post must visibly land somewhere, not vanish.
       "View your post" is the post's own on-site address (good for
       copying and sharing); the section link goes back to the fresh
       list; the GitHub copy is a small secondary link only. */
    if (state.justPosted) {
      state.justPosted = false;
      var secLabel = sectionLabelFor(group, t.category && t.category.name);
      var banner = el("div", "pt-banner");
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
    var comments = (t.comments && t.comments.nodes) || [];
    viewBox.appendChild(el("h2", "pt-tv-title", t.title));
    viewBox.appendChild(el("p", "comm-meta",
      "Started by " + (t.author ? t.author.login : "Someone") + " · " + fmtDate(t.createdAt) +
      " · " + comments.length + (comments.length === 1 ? " reply" : " replies")));
    viewBox.appendChild(postCard(t.author, t.createdAt, t.bodyHTML,
      sectionLabelFor(group, t.category && t.category.name), false));
    if (!comments.length) {
      viewBox.appendChild(el("p", "comm-note", "No replies yet — yours could be the first."));
    }
    comments.forEach(function (c) {
      viewBox.appendChild(postCard(c.author, c.createdAt, c.bodyHTML, null, true));
    });
    if (t.comments && t.comments.pageInfo && t.comments.pageInfo.hasNextPage) {
      viewBox.appendChild(el("p", "comm-note", "Showing the first 50 replies."));
    }
    var card = el("section", "pt-composer");
    if (!signedIn()) {
      /* Reading is open; replying needs a sign-in. The button
         brings the user back to this conversation after sign-in. */
      card.appendChild(el("h4", null, "Write a reply"));
      card.appendChild(el("p", "pt-signin-note",
        "Sign in to reply — reading stays open to everyone."));
      var joinBtn = el("button", "btn btn-primary", "Sign in with GitHub");
      joinBtn.type = "button";
      joinBtn.setAttribute("data-action", "login");
      joinBtn.addEventListener("click", function () { AUTH.startLogin(); });
      card.appendChild(joinBtn);
      viewBox.appendChild(card);
      updatePortalNav();
      return;
    }
    card.appendChild(el("h4", null, "Write a reply"));
    var form = el("div", "comm-replybox");
    var label = el("label", null, "Write a reply");
    label.setAttribute("for", "commReplyText");
    label.style.display = "none";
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
    card.appendChild(form);
    viewBox.appendChild(card);
    updatePortalNav();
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
    viewBox.appendChild(backPill(
      "← All conversations in " + (picked ? picked.label || picked.name : group.name),
      function () {
        if (state.listCat) { state.view = "list"; renderList(false); }
        else { showGroup(group); }
      }));
    /* Logo on the left, heading text right beside it, same row — the
       community composer has no group picker (the group is fixed by
       the forum you're in), so this is where the group's logo shows. */
    var card = el("section", "pt-composer");
    var newHead = el("div", "comm-new-head");
    var headChip = groupLogoChip(group.id, group.name);
    if (headChip) newHead.appendChild(headChip);
    newHead.appendChild(el("h2", "comm-h", "Start a conversation in " + group.name));
    card.appendChild(newHead);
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
    var attachRow = el("div", "pt-attach-row");
    attachRow.appendChild(attachBtn);
    attachRow.appendChild(fileRemove);
    attachRow.appendChild(attachNote);
    form.appendChild(attachRow);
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
    var postRow = el("div", "pt-attach-row");
    postRow.appendChild(post);
    postRow.appendChild(postWithout);
    form.appendChild(postRow);
    card.appendChild(form);
    viewBox.appendChild(card);
    updatePortalNav();
  }

  /* ---------------- boot ---------------- */
  function renderAll() {
    renderAuth();
    if (portalGroup) renderPortalFrame(portalGroup, false);
    if (!signedIn()) {
      /* Forums are public-readable; the member layer is gated
         (wall.js). Signed out, a portal reads over the public
         API and the hub lists the portals with real counts. */
      if (portalGroup) {
        bootstrapPublic(portalGroup).then(function () {
          renderPortalFrame(portalGroup, true);
          var num = deepLinkDiscussion();
          if (num) showThread(portalGroup, num, "sections");
          else showGroup(portalGroup);
        }).catch(function (err) {
          notice(err.message || "The conversations did not load. Try again.");
          renderPortalSignedOut(portalGroup);
        });
      } else {
        /* An old ?group= deep link on the hub goes to the group's
           own portal page, conversation link preserved. */
        var g = deepLinkGroup();
        var grp = g ? (CFG.groups || []).filter(function (x) { return x.id === g; })[0] : null;
        if (grp) {
          var num2 = deepLinkDiscussion();
          var dest = "/community/" + grp.id + "/" +
            (num2 ? "?discussion=" + num2 : "");
          if (window.__findspPjax && window.__findspPjax.navigate) {
            window.__findspPjax.navigate(dest, false, true);
          } else {
            window.location.href = dest;
          }
          return;
        }
        /* The hub page is private (Dec 27 2026): signed-out
           visitors get the sign-in gate only — no group list,
           no counts. Individual portals stay public-readable. */
        renderHubPrivate();
      }
      return;
    }
    bootstrapAll().then(function () {
      /* Rooms are known now — refresh the frame so Live tags,
         counts and activity fill in. */
      if (portalGroup) renderPortalFrame(portalGroup, true);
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
        else if (portalGroup) showGroup(portalGroup);
        else renderGroups();
      }
      else if (portalGroup) showGroup(portalGroup);
      else renderGroups();
    }).catch(function (err) {
      notice(err.message || "The groups did not load. Try again.");
      if (portalGroup) {
        clear();
        viewBox.appendChild(welcomeCard(portalGroup));
        viewBox.appendChild(el("p", null,
          "Couldn't check this space right now — try signing out and back in."));
      } else {
        renderGroups();
      }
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
    state.portalCounts = {};
    state.portalPools = {};
    state.portalLoading = {};
    renderAll();
  });
  renderAll();
})();
