/* FIN-DSP Wall — your own wall, drawn from public GitHub data.
 *
 * Static only. The browser asks GitHub's API for the data and draws
 * the wall: profile, recent activity, work, conversations, and the
 * year in blocks. GitHub holds the data — FIN-DSP makes it feel like
 * a social network. No server of ours, nothing stored here.
 *
 * Own wall: /wall/ (signed in) — with a "Write something" box.
 * Someone else's wall: /wall/?u=<username> — public blocks only.
 * Signed-out visitors see the public blocks and a sign-in prompt
 * where a sign-in is needed (conversations and the year in blocks
 * both need a token to read).
 *
 * No listening data exists on GitHub, so the wall never invents a
 * "now playing" block. Empty blocks say so plainly.
 *
 * Plain language on purpose: GitHub words (repo, category, discussion,
 * PR, fork, commit) never appear in anything the user reads. The one
 * GitHub touchpoint is "Sign in with GitHub" in the header.
 */
(function () {
  "use strict";

  var CFG = window.FIN_DSP_COMMUNITY_CONFIG || {};
  var AUTH = window.FIN_DSP_AUTH;
  var API = "https://api.github.com";

  var app = document.getElementById("wallApp");
  if (!app) return;
  var noticeBox = document.getElementById("wallNotice");

  /* ---------------- state ---------------- */
  var state = {
    username: null,   /* whose wall this is */
    own: false,       /* signed-in user looking at their own wall */
    profile: null,
    events: null,
    repos: null,
    calendar: null,   /* { total, weeks } */
    conversations: null,
    rooms: {},        /* groupId -> { repoId, categories, failed } — each group has its own discussions repo */
    filter: "all"     /* all | activity | conversations | work */
  };

  function params() {
    var q = {};
    try {
      var s = window.location.search.replace(/^\?/, "");
      s.split("&").forEach(function (pair) {
        var kv = pair.split("=");
        if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
      });
    } catch (e) { /* ignore */ }
    return q;
  }

  function resolveUsername() {
    var q = params();
    var me = AUTH && AUTH.getUser();
    if (q.u) {
      state.username = q.u;
      state.own = !!(me && me.login && me.login.toLowerCase() === q.u.toLowerCase());
    } else if (me) {
      state.username = me.login;
      state.own = true;
    } else {
      state.username = null;
      state.own = false;
    }
  }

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
  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    } catch (e) { return ""; }
  }
  function relTime(iso) {
    var t = new Date(iso).getTime();
    if (isNaN(t)) return "";
    var s = Math.max(0, Math.floor((Date.now() - t) / 1000));
    if (s < 60) return "just now";
    var m = Math.floor(s / 60);
    if (m < 60) return m + (m === 1 ? " minute ago" : " minutes ago");
    var h = Math.floor(m / 60);
    if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago");
    var d = Math.floor(h / 24);
    if (d < 30) return d + (d === 1 ? " day ago" : " days ago");
    return fmtDate(iso);
  }
  function notice(msg) {
    noticeBox.textContent = "";
    if (!msg) return;
    noticeBox.appendChild(el("p", null, msg));
  }
  function esc(s) { return (s === null || s === undefined) ? "" : String(s); }

  /* Group logos (window.FIN_DSP_GROUP_LOGOS, static/js/group-logos.js).
     A group with no logo renders text-only. */
  function groupLogoChip(id, name) {
    var L = window.FIN_DSP_GROUP_LOGOS;
    return L ? L.chip(id, name) : null;
  }

  /* One shared outside-click closer for the custom group picker: the
     composer re-renders, so this listener lives here, not per render.
     The open picker registers itself; a click anywhere outside it
     closes it. */
  var openGroupPicker = null;
  document.addEventListener("click", function (ev) {
    if (openGroupPicker && !openGroupPicker.wrap.contains(ev.target)) openGroupPicker.close(false);
  });

  /* ---------------- GitHub calls ---------------- */
  function rest(path) {
    return AUTH.authFetch(API + path).then(function (resp) {
      if (!resp.ok) {
        if (resp.status === 403) throw new Error("GitHub is busy right now — wait a minute and try again.");
        throw new Error("Something went wrong talking to GitHub. Try again.");
      }
      return resp.json();
    });
  }

  var CALENDAR_QUERY = [
    "query($login: String!) {",
    "  user(login: $login) {",
    "    contributionsCollection {",
    "      contributionCalendar {",
    "        totalContributions",
    "        weeks { contributionDays { date contributionCount } }",
    "      }",
    "    }",
    "  }",
    "}"
  ].join("\n");

  var CONVERSATIONS_QUERY = [
    "query($owner: String!, $name: String!) {",
    "  repository(owner: $owner, name: $name) {",
    "    discussions(first: 10, orderBy: { field: CREATED_AT, direction: DESC }) {",
    "      nodes { number title createdAt author { login avatarUrl }",
    "        comments { totalCount } category { name } }",
    "    }",
    "  }",
    "}"
  ].join("\n");

  var BOOTSTRAP_QUERY = [
    "query($owner: String!, $name: String!) {",
    "  repository(owner: $owner, name: $name) {",
    "    id",
    "    discussionCategories(first: 50) { nodes { id name slug } }",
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
    var me = AUTH.getUser();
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

  /* ---------------- activity in plain language ---------------- */
  /* REST event types -> one plain line. Types with no plain reading
     are skipped (the wall shows what it can say plainly, nothing else). */
  function eventLine(ev) {
    var repo = ev.repo ? ev.repo.name : "";
    var p = ev.payload || {};
    var repoLink = repo ? "https://github.com/" + repo : null;
    function item(text, href) {
      return { text: text, href: href || repoLink };
    }
    switch (ev.type) {
      case "PushEvent": {
        var n = (p.commits || []).length;
        return item("Pushed " + (n > 1 ? n + " new changes" : "a new change") + " to " + repo);
      }
      case "CreateEvent":
        if (p.ref_type === "repository") return item("Started a new project: " + repo);
        if (p.ref_type === "tag") return item("Tagged a new release in " + repo);
        if (p.ref_type === "branch") return item("Opened a new branch in " + repo);
        return null;
      case "IssuesEvent": {
        var url = p.issue ? p.issue.html_url : null;
        if (p.action === "opened") return item("Opened a request in " + repo, url);
        if (p.action === "closed") return item("Closed a request in " + repo, url);
        if (p.action === "reopened") return item("Reopened a request in " + repo, url);
        return null;
      }
      case "IssueCommentEvent":
        return item("Replied to a request in " + repo, p.comment ? p.comment.html_url : null);
      case "PullRequestEvent": {
        var prUrl = p.pull_request ? p.pull_request.html_url : null;
        if (p.action === "opened") return item("Proposed a change to " + repo, prUrl);
        if (p.action === "closed" && p.pull_request && p.pull_request.merged) return item("Got a change into " + repo, prUrl);
        if (p.action === "closed") return item("Closed a proposed change in " + repo, prUrl);
        return null;
      }
      case "PullRequestReviewEvent":
        return item("Reviewed a change in " + repo, p.review ? p.review.html_url : null);
      case "WatchEvent":
        return item("Starred " + repo);
      case "ForkEvent":
        return item("Made their own copy of " + repo, p.forkee ? p.forkee.html_url : null);
      case "ReleaseEvent":
        return item("Shipped a new release of " + repo, p.release ? p.release.html_url : null);
      case "PublicEvent":
        return item("Made " + repo + " public");
      default:
        return null;
    }
  }

  /* ---------------- rendering ---------------- */
  function section(title, type) {
    var s = el("section", "wl-card wl-feed-sec");
    s.setAttribute("data-sec", type);
    s.appendChild(el("h3", "wl-sec-h", title));
    return s;
  }

  function renderProfileCard() {
    var p = state.profile;
    var card = el("section", "wl-card wl-profile");
    if (!p) {
      card.appendChild(el("p", "wl-empty", "This profile did not load. Try again later."));
      return card;
    }
    var cover = el("div", "wl-cover");
    card.appendChild(cover);
    var top = el("div", "wl-profile-top");
    if (p.avatar_url) {
      var img = el("img", "wl-av-lg");
      img.src = p.avatar_url;
      img.alt = "";
      img.addEventListener("error", function () { img.remove(); });
      top.appendChild(img);
    }
    top.appendChild(el("h2", null, esc(p.name || p.login)));
    top.appendChild(el("span", "wl-handle", "@" + p.login));
    if (p.bio) top.appendChild(el("p", "wl-bio", esc(p.bio)));
    var gh = link("https://github.com/" + p.login, "View on GitHub", true);
    gh.className = "wl-gh-link";
    top.appendChild(gh);
    card.appendChild(top);
    var stats = el("div", "wl-stats");
    [["Following", p.following], ["Followers", p.followers], ["Projects", p.public_repos]].forEach(function (pair) {
      var d = el("div", null);
      d.appendChild(el("b", null, String(pair[1] === null || pair[1] === undefined ? 0 : pair[1])));
      d.appendChild(el("span", null, pair[0]));
      stats.appendChild(d);
    });
    card.appendChild(stats);
    return card;
  }

  function renderGroupsCard() {
    var card = el("section", "wl-card");
    var pad = el("div", "wl-card-pad");
    pad.appendChild(el("h4", null, "My Groups"));
    card.appendChild(pad);
    var list = el("div", "wl-groups");
    (CFG.groups || []).forEach(function (group) {
      /* Square logo first, app name beside it — and the row is a real
         site link to the group's own page: /community/<id>/ */
      var row = link("/community/" + group.id + "/", null);
      row.className = "wl-group-row";
      var head = el("span", "wl-group-head");
      var chip = groupLogoChip(group.id, group.name);
      if (chip) head.appendChild(chip);
      head.appendChild(el("span", null, group.name));
      row.appendChild(head);
      var small = el("small", null, group.tagline || "Open the group to talk here");
      row.appendChild(small);
      list.appendChild(row);
    });
    if (!(CFG.groups || []).length) {
      list.appendChild(el("p", "wl-empty", "No groups yet — the first one opens soon."));
    }
    card.appendChild(list);
    var note = el("div", "wl-card-pad");
    note.appendChild(el("p", "wl-note", "Each app has its own space, kept separate. A group opens in Community, where the talking happens."));
    card.appendChild(note);
    return card;
  }

  function renderActivity() {
    var sec = section("What they're doing", "activity");
    if (state.events === null) {
      sec.appendChild(el("p", "wl-empty", "Loading…"));
      return sec;
    }
    var items = [];
    state.events.forEach(function (ev) {
      var line = eventLine(ev);
      if (line) items.push({ line: line, at: ev.created_at });
    });
    if (!items.length) {
      sec.appendChild(el("p", "wl-empty", "Nothing here yet — no public activity to show."));
      return sec;
    }
    items.slice(0, 20).forEach(function (it) {
      var row = el("div", "wl-act");
      var a = it.line.href ? link(it.line.href, it.line.text, true) : el("span", null, it.line.text);
      row.appendChild(a);
      row.appendChild(el("span", "wl-time", relTime(it.at)));
      sec.appendChild(row);
    });
    return sec;
  }

  function renderWork() {
    var sec = section("Their work", "work");
    if (state.repos === null) {
      sec.appendChild(el("p", "wl-empty", "Loading…"));
      return sec;
    }
    if (!state.repos.length) {
      sec.appendChild(el("p", "wl-empty", "No public projects to show yet."));
      return sec;
    }
    state.repos.forEach(function (r) {
      var card = el("div", "wl-repo");
      var head = el("div", "wl-repo-head");
      var a = link(r.html_url, r.full_name, true);
      a.className = "wl-repo-name";
      head.appendChild(a);
      card.appendChild(head);
      if (r.description) card.appendChild(el("p", "wl-repo-desc", esc(r.description)));
      var meta = el("p", "wl-meta", (r.language ? r.language + " · " : "") + "Last pushed " + relTime(r.pushed_at));
      card.appendChild(meta);
      sec.appendChild(card);
    });
    return sec;
  }

  function renderConversations() {
    var sec = section("Their conversations", "conversations");
    if (!AUTH.signedIn()) {
      sec.appendChild(el("p", "wl-empty", "Sign in to see what they've been talking about — reading conversations needs a sign-in, even the public ones."));
      var btn = el("button", "btn btn-primary", "Sign in with GitHub");
      btn.type = "button";
      btn.addEventListener("click", function () { AUTH.startLogin(); });
      sec.appendChild(btn);
      return sec;
    }
    if (state.conversations === null) {
      sec.appendChild(el("p", "wl-empty", "Loading…"));
      return sec;
    }
    var mine = state.conversations.filter(function (d) {
      return d.author && d.author.login && d.author.login.toLowerCase() === state.username.toLowerCase();
    });
    if (!mine.length) {
      sec.appendChild(el("p", "wl-empty", "No conversations in the FIN-DSP groups yet."));
      return sec;
    }
    mine.forEach(function (d) {
      var row = el("div", "wl-conv");
      var a = link(d.group ? "/community/" + d.group.id + "/?discussion=" + d.number : "/community/", d.title);
      a.className = "wl-conv-title";
      row.appendChild(a);
      row.appendChild(el("p", "wl-meta",
        (d.category ? d.category.name : "Community") + " · " + relTime(d.created_at) +
        " · " + (d.comments ? d.comments.totalCount : 0) + " " +
        ((d.comments && d.comments.totalCount === 1) ? "reply" : "replies")));
      sec.appendChild(row);
    });
    var open = el("p", "wl-note");
    open.appendChild(link("/community/", "Open Community to read and reply"));
    sec.appendChild(open);
    return sec;
  }

  function renderCalendarCard() {
    var card = el("section", "wl-card");
    var pad = el("div", "wl-card-pad");
    pad.appendChild(el("h4", null, "Their year in blocks"));
    card.appendChild(pad);
    if (!AUTH.signedIn()) {
      var p = el("div", "wl-card-pad");
      p.appendChild(el("p", "wl-empty", "Sign in to see the year in blocks — it needs a sign-in to load."));
      card.appendChild(p);
      return card;
    }
    if (state.calendar === null) {
      var l = el("div", "wl-card-pad");
      l.appendChild(el("p", "wl-empty", "Loading…"));
      card.appendChild(l);
      return card;
    }
    var body = el("div", "wl-card-pad");
    body.appendChild(el("p", "wl-cal-total", state.calendar.total + " contributions in the last year"));
    var grid = el("div", "wl-cal");
    state.calendar.weeks.forEach(function (week) {
      var col = el("div", "wl-cal-col");
      week.contributionDays.forEach(function (day) {
        var cell = el("span", "wl-cal-day");
        var c = day.contributionCount;
        cell.style.opacity = c === 0 ? "0.14" : c <= 2 ? "0.35" : c <= 5 ? "0.55" : c <= 9 ? "0.8" : "1";
        cell.title = day.date + ": " + c + (c === 1 ? " contribution" : " contributions");
        col.appendChild(cell);
      });
      grid.appendChild(col);
    });
    body.appendChild(grid);
    body.appendChild(el("p", "wl-note", "A picture of how active they've been — not a scoreboard."));
    card.appendChild(body);
    return card;
  }

  function renderHowCard() {
    var card = el("section", "wl-card");
    var pad = el("div", "wl-card-pad");
    pad.appendChild(el("h4", null, "How this wall works"));
    pad.appendChild(el("p", "wl-note", "Everything here is drawn from this person's public GitHub activity — what they pushed, started, starred and talked about. FIN-DSP stores none of it; the page asks GitHub and draws what comes back."));
    pad.appendChild(el("p", "wl-note", "Signing in connects your GitHub account so you can join in. FIN-DSP never sees your password, GitHub handles the sign-in, and signing out here signs you out of FIN-DSP only."));
    pad.appendChild(el("p", "wl-credit", "FIN-DSP via CTP Energy Software Group."));
    card.appendChild(pad);
    return card;
  }

  /* Custom group picker: button + listbox. Logo on the left, group
     name as text right beside it, same row — in every option and in
     the closed button. Keyboard: Enter / Space / Down opens, arrows
     move between options, Enter / Space picks, Escape closes, Tab
     moves on (the list closes when focus leaves it). Clicking
     outside closes it via the shared document listener above.
     `sel` stays the state store; this picker only sets sel.value
     and calls onPick() (fillSections). */
  function buildGroupPicker(groups, sel, onPick) {
    var wrap = el("div", "wl-grouppick");
    var btn = el("button", "wl-input wl-grouppick-btn");
    btn.type = "button";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Which group to post in");
    var val = el("span", "wl-grouppick-val");
    var caret = el("span", "wl-grouppick-caret", "▾");
    btn.appendChild(val);
    btn.appendChild(caret);
    var list = el("div", "wl-grouppick-list");
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Groups");
    list.hidden = true;
    var opts = [];
    groups.forEach(function (g) {
      var opt = el("button", "wl-grouppick-opt");
      opt.type = "button";
      opt.setAttribute("role", "option");
      opt.setAttribute("aria-selected", "false");
      opt.setAttribute("data-gid", g.id);
      var chip = groupLogoChip(g.id, g.name);
      if (chip) opt.appendChild(chip);
      opt.appendChild(el("span", "wl-grouppick-name", g.name));
      opt.addEventListener("click", function () { choose(g.id); });
      list.appendChild(opt);
      opts.push(opt);
    });
    function sync() {
      var g = groups.filter(function (gg) { return gg.id === sel.value; })[0] || null;
      val.textContent = "";
      if (g) {
        var chip = groupLogoChip(g.id, g.name);
        if (chip) val.appendChild(chip);
        val.appendChild(el("span", "wl-grouppick-name", g.name));
      } else {
        val.appendChild(el("span", "wl-grouppick-name", "Pick a group…"));
      }
      opts.forEach(function (o) {
        o.setAttribute("aria-selected", o.getAttribute("data-gid") === sel.value ? "true" : "false");
      });
    }
    function close(focusBtn) {
      list.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      if (openGroupPicker && openGroupPicker.wrap === wrap) openGroupPicker = null;
      if (focusBtn) btn.focus();
    }
    function open() {
      list.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      openGroupPicker = { wrap: wrap, close: close };
      var cur = opts.filter(function (o) { return o.getAttribute("data-gid") === sel.value; })[0] || opts[0];
      if (cur) cur.focus();
    }
    function choose(id) {
      sel.value = id;
      sync();
      close(false);
      btn.focus();
      onPick();
    }
    btn.addEventListener("click", function () {
      if (list.hidden) open(); else close(false);
    });
    btn.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown" || ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        if (list.hidden) open();
      }
    });
    list.addEventListener("keydown", function (ev) {
      var idx = -1;
      opts.forEach(function (o, i) { if (o === document.activeElement) idx = i; });
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        var n = opts[Math.min(opts.length - 1, idx + 1)];
        if (n) n.focus();
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        if (idx <= 0) close(true);
        else opts[idx - 1].focus();
      } else if (ev.key === "Escape") {
        ev.preventDefault();
        close(true);
      } else if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        if (idx >= 0) choose(opts[idx].getAttribute("data-gid"));
      }
    });
    wrap.addEventListener("focusout", function (ev) {
      if (!list.hidden && !wrap.contains(ev.relatedTarget)) close(false);
    });
    sync();
    wrap.appendChild(btn);
    wrap.appendChild(list);
    return { wrap: wrap, sync: sync };
  }

  function renderComposer() {
    var wrap = el("section", "wl-card wl-composer");
    var pad = el("div", "wl-card-pad");
    pad.appendChild(el("h4", null, "Write something"));
    pad.appendChild(el("p", "wl-note", "Starts a conversation in the group of your choice. It posts to GitHub under your name — it just doesn't look like GitHub here."));
    var groups = CFG.groups || [];
    /* The group picker is a custom dropdown — a native <select> cannot
       show images. Each row is the group's logo on the left with its
       name as text right beside it, in the same row, open and closed.
       The hidden native <select> stays the state store, so
       fillSections(), doPost() and the reset path work exactly as
       before: the custom picker only ever sets sel.value. */
    var sel = el("select", "wl-input");
    sel.setAttribute("aria-label", "Which group to post in");
    sel.style.display = "none";
    sel.setAttribute("aria-hidden", "true");
    sel.tabIndex = -1;
    var pickOpt = el("option", null, "Pick a group…");
    pickOpt.value = "";
    sel.appendChild(pickOpt);
    groups.forEach(function (g) {
      var o = el("option", null, g.name);
      o.value = g.id;
      sel.appendChild(o);
    });
    /* The section picker shows ONLY the sections of the group picked
       above — Renoise sections appear only when Renoise is the chosen
       group, and nothing shows before a group is picked. Never a
       combined list across groups. */
    var secSel = el("select", "wl-input");
    secSel.setAttribute("aria-label", "Which section to post in");
    secSel.style.display = "none";
    function fillSections() {
      var g = groups.filter(function (gg) { return gg.id === sel.value; })[0] || null;
      secSel.textContent = "";
      if (g && g.sections && g.sections.length) {
        g.sections.forEach(function (s) {
          var o = el("option", null, s.label || s.name);
          o.value = s.name;
          secSel.appendChild(o);
        });
        secSel.style.display = "";
      } else {
        secSel.style.display = "none";
      }
    }
    sel.addEventListener("change", fillSections);
    var groupPicker = buildGroupPicker(groups, sel, fillSections);
    pad.appendChild(sel);
    pad.appendChild(groupPicker.wrap);
    pad.appendChild(secSel);
    var title = el("input", "wl-input");
    title.type = "text";
    title.placeholder = "Title — what is this about?";
    pad.appendChild(title);
    var body = el("textarea", "wl-input");
    body.rows = 4;
    body.placeholder = "Say it in your own words…";
    pad.appendChild(body);
    /* Attach a file — optional, one file per conversation. The file
       uploads first to the picked group's offsite attachments repo;
       the post then carries only the link. */
    var fileState = { file: null };
    var attachNote = el("p", "wl-note", "");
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
    pad.appendChild(attachBtn);
    pad.appendChild(fileRemove);
    pad.appendChild(attachNote);
    pad.appendChild(fileInput);
    var post = el("button", "btn btn-primary", "Post it");
    post.type = "button";
    /* Shown only after an upload fails: post the same conversation
       without the file, the user's choice — never a silent link-less
       post. */
    var postWithout = el("button", "btn", "Post without the file");
    postWithout.type = "button";
    postWithout.style.display = "none";
    function doPost(withFile) {
      var group = groups.filter(function (g) { return g.id === sel.value; })[0] || null;
      if (!group) { notice("Pick a group first — the conversation needs a home."); return; }
      var t = title.value.trim();
      var b = body.value.trim();
      if (!t) { notice("Give your conversation a title first."); return; }
      if (!b) { notice("Write a few words about it first."); return; }
      post.disabled = true;
      postWithout.style.display = "none";
      notice("");
      /* The post goes to the PICKED group's own discussions repo. */
      bootstrapGroup(group).then(function (room) {
        /* The section picker decides the category: the section chosen
           from THIS group's sections only. No picker means the
           category named after the group in its own repo. */
        var cat = null;
        if (group.sections && group.sections.length && secSel.value) {
          cat = room.categories ? room.categories[secSel.value.toLowerCase()] : null;
        } else {
          cat = room.categories ? room.categories[group.name.toLowerCase()] : null;
        }
        if (!cat || !room.repoId) throw new Error("This space isn't open yet. Check back soon.");
        if (withFile && fileState.file) {
          setAttachNote("Uploading " + fileState.file.name + "…");
          return uploadAttachment(group, fileState.file).then(function (att) {
            setAttachNote("");
            return { repoId: room.repoId, cat: cat, body: b + "\n\n[" + mdLinkText(att.name) + "](" + att.url + ")" };
          }).catch(function (err) {
            if (err && err.expired) throw err;
            setAttachNote("");
            postWithout.style.display = "";
            throw new Error("Your file did not upload. " + (err.message || "Try again, or post without it."));
          });
        }
        return { repoId: room.repoId, cat: cat, body: b };
      }).then(function (res) {
        return AUTH.gql(NEW_MUTATION, { repoId: res.repoId, categoryId: res.cat.id, title: t, body: res.body });
      }).then(function (data) {
        /* Take the user to the post: the forum shows it on the site,
           with a confirmation banner. The group picker still holds
           the group the post went to, so the landing link is built
           from it. If the new post's number somehow didn't come back,
           fall through to the old notice instead of stranding the
           user. */
        var num = data && data.createDiscussion && data.createDiscussion.discussion &&
          data.createDiscussion.discussion.number;
        var gid = sel.value;
        if (num && gid) {
          window.location.href = "/community/" + gid + "/?discussion=" + num + "&posted=1";
          return;
        }
        title.value = "";
        body.value = "";
        sel.value = "";
        groupPicker.sync();
        clearFile();
        fillSections();
        post.disabled = false;
        notice("Posted. Open Community to see it.");
        state.conversations = null;
        loadConversations().then(render);
      }).catch(function (err) {
        post.disabled = false;
        if (err && err.expired) { notice("Your sign-in expired. Sign in again and it will work."); return; }
        notice(err.message || "Your conversation did not post. Try again.");
      });
    }
    post.addEventListener("click", function () { doPost(true); });
    postWithout.addEventListener("click", function () { doPost(false); });
    pad.appendChild(post);
    pad.appendChild(postWithout);
    wrap.appendChild(pad);
    return wrap;
  }

  /* Each group has its own discussions repo — GitHub caps a repo at
     25 discussion categories, so one shared repo cannot hold every
     app's sections. A group's categories are looked up in its own
     repo and cached per group. */
  function bootstrapGroup(group) {
    var room = state.rooms[group.id] || null;
    if (room && (room.categories || room.failed)) return Promise.resolve(room);
    if (room && room.loading) return room.loading;
    room = state.rooms[group.id] = { repoId: null, categories: null, failed: false, loading: null };
    room.loading = AUTH.gql(BOOTSTRAP_QUERY, { owner: CFG.org, name: group.discussionsRepo }).then(function (data) {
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

  function applyFilter() {
    app.querySelectorAll(".wl-feed-sec").forEach(function (sec) {
      var type = sec.getAttribute("data-sec");
      sec.style.display = (state.filter === "all" || state.filter === type) ? "" : "none";
    });
    app.querySelectorAll(".wl-tab").forEach(function (t) {
      t.classList.toggle("active", t.getAttribute("data-filter") === state.filter);
    });
  }

  /* ---------------- loading ---------------- */
  function loadPublic() {
    var u = state.username;
    return Promise.all([
      rest("/users/" + encodeURIComponent(u)).then(function (p) { state.profile = p; }).catch(function () { state.profile = null; }),
      rest("/users/" + encodeURIComponent(u) + "/events/public?per_page=30").then(function (e) { state.events = e; }).catch(function () { state.events = []; }),
      rest("/users/" + encodeURIComponent(u) + "/repos?sort=pushed&per_page=10").then(function (r) { state.repos = r; }).catch(function () { state.repos = []; })
    ]);
  }

  function loadSignedIn() {
    if (!AUTH.signedIn()) return Promise.resolve();
    return Promise.all([
      AUTH.gql(CALENDAR_QUERY, { login: state.username }).then(function (data) {
        var cal = data && data.user && data.user.contributionsCollection && data.user.contributionsCollection.contributionCalendar;
        state.calendar = cal ? { total: cal.totalContributions, weeks: cal.weeks || [] } : { total: 0, weeks: [] };
      }).catch(function () { state.calendar = { total: 0, weeks: [] }; }),
      loadConversations()
    ]);
  }

  /* Conversations live in each group's own discussions repo, so the
     wall asks every group and merges what comes back, newest first.
     One group failing must not blank the rest. */
  function loadConversations() {
    if (!AUTH.signedIn()) return Promise.resolve();
    return Promise.all((CFG.groups || []).map(function (group) {
      return AUTH.gql(CONVERSATIONS_QUERY, { owner: CFG.org, name: group.discussionsRepo }).then(function (data) {
        var repo = data && data.repository;
        return (repo ? (repo.discussions.nodes || []) : []).map(function (d) {
          d.group = group;
          d.created_at = d.createdAt;
          return d;
        });
      }).catch(function () { return []; });
    })).then(function (lists) {
      var merged = [];
      lists.forEach(function (l) { merged = merged.concat(l); });
      merged.sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
      state.conversations = merged.slice(0, 10);
    });
  }

  /* ---------------- render ---------------- */
  function render() {
    resolveUsername();
    app.textContent = "";

    /* Signed out, no one to show. */
    if (!state.username) {
      var prompt = el("section", "wl-card wl-prompt");
      var pad = el("div", "wl-card-pad");
      pad.appendChild(el("h2", "wl-wall-h", "My Wall"));
      pad.appendChild(el("p", "wl-lede", "Sign in and you land here — your activity, your work, your conversations, drawn like a social feed instead of a repository list."));
      var btn = el("button", "btn btn-primary", "Sign in with GitHub");
      btn.type = "button";
      btn.addEventListener("click", function () { AUTH.startLogin(); });
      pad.appendChild(btn);
      prompt.appendChild(pad);
      app.appendChild(prompt);
      app.appendChild(renderHowCard());
      return;
    }

    var grid = el("div", "wl-grid");

    /* Left: who this is + their groups. */
    var left = el("div", "wl-col wl-left");
    left.appendChild(renderProfileCard());
    left.appendChild(renderGroupsCard());
    grid.appendChild(left);

    /* Centre: the wall. */
    var center = el("main", "wl-col wl-center");
    var head = el("section", "wl-card");
    var headPad = el("div", "wl-card-pad");
    headPad.appendChild(el("h1", "wl-wall-h", state.own ? "My Wall" : "@" + state.username + "'s wall"));
    headPad.appendChild(el("p", "wl-lede",
      state.own
        ? "Everything from the developers you follow and the groups you're in — activity, releases and conversations, drawn like a social feed instead of a repository list."
        : "Their public activity, work and conversations on FIN-DSP — drawn from GitHub, like a social feed instead of a repository list."));
    head.appendChild(headPad);
    var tabs = el("div", "wl-tabs");
    [["all", "All"], ["activity", "Activity"], ["conversations", "Conversations"], ["work", "Work"]].forEach(function (pair) {
      var t = el("button", "wl-tab" + (state.filter === pair[0] ? " active" : ""), pair[1]);
      t.type = "button";
      t.setAttribute("data-filter", pair[0]);
      t.addEventListener("click", function () { state.filter = pair[0]; applyFilter(); });
      tabs.appendChild(t);
    });
    head.appendChild(tabs);
    center.appendChild(head);
    if (state.own) center.appendChild(renderComposer());
    center.appendChild(renderActivity());
    center.appendChild(renderWork());
    center.appendChild(renderConversations());
    grid.appendChild(center);

    /* Right: the year in blocks + how it works. */
    var right = el("div", "wl-col wl-right");
    right.appendChild(renderCalendarCard());
    right.appendChild(renderHowCard());
    grid.appendChild(right);

    app.appendChild(grid);
    applyFilter();
  }

  function boot() {
    resolveUsername();
    render();
    if (!state.username) return;
    loadPublic().then(function () { render(); return loadSignedIn(); }).then(function () { render(); }).catch(function (err) {
      if (err && err.expired) { notice("Your sign-in expired. Sign in again and it will work."); }
      render();
    });
  }

  if (AUTH) AUTH.onAuthChange(function () {
    state.profile = null;
    state.events = null;
    state.repos = null;
    state.calendar = null;
    state.conversations = null;
    state.rooms = {};
    boot();
  });
  boot();
})();
