/* FIN-DSP Wall — your own wall, drawn from public GitHub data.
 *
 * Static only. The browser asks GitHub's API for the data and draws
 * the wall: profile, groups, the feed, conversations, and the year
 * in blocks. GitHub holds the data — FIN-DSP makes it feel like a
 * social network. No server of ours, nothing stored here (the one
 * exception: "last seen" stamps per group in localStorage, for the
 * My Groups unread badges).
 *
 * Own wall: /wall/ (signed in) — with a "Write something" box.
 * Someone else's wall: /wall/?u=<username> — their posts, tracks
 * and releases. The wall is the member layer — the inside of
 * FIN-DSP — so signed-out visitors get a sign-in screen instead
 * of content: no profile, no feed, no people lists, and no
 * content calls until signed in. (The forums are the public
 * face and stay readable signed out — community.js.) Signing in
 * from the gate returns to the page that was asked for.
 *
 * The social layer (Dec 13, 2026): the composer posts to your own
 * wall by default — a personal post is a discussion in the wall
 * repo (fin-dsp-discussions-wall, category "Wall") — and "Post to a
 * group" reveals the group + section pickers, posting exactly as
 * before. The All chip is a social feed: wall posts from you and
 * the people you follow, group conversations, releases and
 * activity, newest first. Every post card carries Like (a GitHub
 * heart reaction), inline Comments (read and reply without leaving
 * the feed) and Share (quote it onto your own wall). @mentions
 * notify natively and surface in the bell. Image attachments render
 * in the card; track attachments play inline. Profiles carry
 * Follow/Unfollow and clickable Following/Followers lists. The
 * Following/Followers lists toggle Straight | Degrees — Degrees
 * is the CTPENN-styled nodal view: the wall owner at centre,
 * 1st-degree people on the inner ring, sampled 2nd-degree people
 * on the outer ring, nodes opening that person's wall. The
 * Projects stat opens the Project Fork wall: the wall owner's
 * public projects and forks (forks badged with the project they
 * came from), filterable, with a Fork button on other people's
 * projects — GitHub's API with the signed-in token, no server.
 * Clicking a project opens it inside the wall (details, README,
 * recent commits, releases, contributors) — the centre swaps,
 * the rails stay, and nothing kicks the reader to github.com;
 * "Open on GitHub" is a small secondary link only.
 * There are no direct messages — GitHub has no messaging to build on, and
 * the wall does not fake it.
 *
 * The feed (Dec 13, 2026 expansion): filter chips — All / Tracks /
 * Releases / Discussions / Discover. All merges group conversations,
 * releases from developers you follow, and activity. A conversation
 * carrying a module file from a group's attachments repo is a track
 * post and plays inline through the site's own player engine.
 * Discover holds Developers to Discover (Follow buttons) and
 * Trending Topics (hashtags counted across the groups). The
 * Featured FIN-DSP Project card at the top of the centre column is
 * the same daily pick as the sidebar module (featured.js): one
 * project from /projects.json, chosen by the date, so the wall and
 * the sidebar always agree. No radio/stream player lives here.
 *
 * Content mapping from the old tabs (nothing vanished): Activity
 * items live in All; Conversations became the Discussions chip (on
 * someone else's wall, scoped to their conversations, as before);
 * Work moved into the left rail under My Groups.
 *
 * No listening data exists on GitHub, so the wall never invents a
 * "now playing" block. Empty blocks say so plainly.
 *
 * Plain language on purpose: GitHub words (repo, category, discussion,
 * PR, commit) never appear in anything the user reads. The one
 * exception is "fork" in the Project Fork wall, which the owner
 * named himself. The other GitHub touchpoint is "Sign in with
 * GitHub" in the header.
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
    conversations: null, /* merged group conversations, newest first */
    wallPosts: null,  /* newest wall-repo posts (unfiltered; scoped at render) */
    rooms: {},        /* groupId -> { repoId, categories, failed } — each group has its own discussions repo */
    filter: "all",    /* all | tracks | releases | discussions | discover */
    tag: null,        /* hashtag filter for the Discussions view */
    peopleList: null, /* { kind, login, people, failed } — Following/Followers list view */
    projectForks: null, /* { login, repos, total, failed, error, filter, confirm, forking, forked, forkError, detail } */
    following: null,  /* viewer's following logins (own wall) */
    followingSet: {},
    releases: null,   /* [{ repoFull, owner, name, tag, at, url }] */
    releasesFailed: false,
    featured: null,   /* today's Featured FIN-DSP Project */
    featuredFailed: false,
    followHint: false /* a Follow click hit the missing-permission wall */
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

  /* Internal navigation goes through the pjax layer so the
     masthead player never stops; full load only as fallback. */
  function goPjax(url) {
    if (window.__findspPjax && window.__findspPjax.navigate) {
      window.__findspPjax.navigate(url, true);
    } else {
      window.location.href = url;
    }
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
    if (!noticeBox) return;
    noticeBox.textContent = "";
    if (!msg) return;
    noticeBox.appendChild(el("p", null, msg));
  }
  function esc(s) { return (s === null || s === undefined) ? "" : String(s); }

  /* Group logos (window.FIN_DSP_GROUP_LOGOS, static/js/group-logos.js).
     A group with no logo renders text-only. Square logo first, app
     name beside it — wherever a group appears. */
  function groupLogoChip(id, name) {
    var L = window.FIN_DSP_GROUP_LOGOS;
    return L ? L.chip(id, name) : null;
  }
  function groupHead(group) {
    var head = el("span", "wl-group-head");
    var chip = groupLogoChip(group.id, group.name);
    if (chip) head.appendChild(chip);
    head.appendChild(el("span", null, group.name));
    return head;
  }
  /* "Renoise — Songs" -> "Songs"; a category with no group prefix
     keeps its full name. */
  function sectionLabel(d) {
    var name = d.category ? d.category.name : "";
    if (d.group && name.indexOf(d.group.name + " — ") === 0) {
      return name.slice(d.group.name.length + 3);
    }
    return name || "Community";
  }

  /* One shared outside-click closer for the custom group picker: the
     composer re-renders, so this listener lives here, not per render.
     The open picker registers itself; a click anywhere outside it
     closes it. Registered once — wall.js re-runs after pjax swaps. */
  var openGroupPicker = null;
  if (!window.__findspWallDocClick) {
    window.__findspWallDocClick = true;
    document.addEventListener("click", function (ev) {
      var p = window.__findspWallPicker;
      if (p && !p.wrap.contains(ev.target)) p.close(false);
    });
  }
  function registerPicker(p) {
    openGroupPicker = p;
    window.__findspWallPicker = p;
  }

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

  /* Body included: track posts, images and hashtags are read from
     it. Reactions included: the Like button reads its count and
     viewer state from the heart reaction group. */
  var POST_FIELDS = "id number title body createdAt author { login avatarUrl } " +
    "comments { totalCount } category { name } " +
    "reactionGroups { content viewerHasReacted reactors { totalCount } }";

  var CONVERSATIONS_QUERY = [
    "query($owner: String!, $name: String!) {",
    "  repository(owner: $owner, name: $name) {",
    "    discussions(first: 20, orderBy: { field: CREATED_AT, direction: DESC }) {",
    "      nodes { " + POST_FIELDS + " }",
    "    }",
    "  }",
    "}"
  ].join("\n");

  /* Wall posts: the newest posts in the wall repo's "Wall" category.
     Scoped at render (own wall: you + people you follow; someone
     else's wall: them), so one fetch serves both. */
  var WALL_POSTS_QUERY = [
    "query($owner: String!, $name: String!, $categoryId: ID!) {",
    "  repository(owner: $owner, name: $name) {",
    "    discussions(first: 50, categoryId: $categoryId,",
    "      orderBy: { field: CREATED_AT, direction: DESC }) {",
    "      nodes { " + POST_FIELDS + " }",
    "    }",
    "  }",
    "}"
  ].join("\n");

  /* Inline comments: read a post's replies without leaving the feed. */
  var COMMENTS_QUERY = [
    "query($id: ID!) {",
    "  node(id: $id) {",
    "    ... on Discussion {",
    "      comments(first: 50) {",
    "        nodes { id body createdAt author { login avatarUrl } }",
    "      }",
    "    }",
    "  }",
    "}"
  ].join("\n");

  var REPLY_MUTATION = [
    "mutation($discussionId: ID!, $body: String!) {",
    "  addDiscussionComment(input: { discussionId: $discussionId, body: $body }) {",
    "    comment { id body createdAt author { login avatarUrl } }",
    "  }",
    "}"
  ].join("\n");

  /* Like = a heart reaction on the discussion, one type used
     consistently everywhere a Like button appears. */
  var LIKE_MUTATION = [
    "mutation($subjectId: ID!) {",
    "  addReaction(input: { subjectId: $subjectId, content: HEART }) {",
    "    reaction { content }",
    "  }",
    "}"
  ].join("\n");

  var UNLIKE_MUTATION = [
    "mutation($subjectId: ID!) {",
    "  removeReaction(input: { subjectId: $subjectId, content: HEART }) {",
    "    reaction { content }",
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
    "    discussion { id number title createdAt }",
    "  }",
    "}"
  ].join("\n");

  /* ---------------- file attachments (offsite only) ---------------- */
  /* Attached files NEVER go to the site repo or the discussions repo:
   * they go to the picked group's offsite attachments repo (Renoise ->
   * fin-dsp-attachments-renoise, anything general ->
   * fin-dsp-attachments-general), and the post carries only the link.
   * The upload uses the same signed-in token as the composer. Track
   * posts use this exact flow — "Add track" is the same upload with a
   * module-file picker, and the feed plays the linked file inline. */
  var ATTACH_MAX_BYTES = 25 * 1024 * 1024; /* 25 MB — keeps uploads quick on slow connections */
  var ATTACH_API = "https://api.github.com";

  /* Module formats the site player supports — mirrors mod-engine.js:
     classic (webaudio-mod-player) + libopenmpt formats. */
  var CLASSIC_EXTS = ["mod", "s3m", "xm"];
  var OPENMPT_EXTS = ["it", "stm", "669", "ult", "far", "mdl", "dmf", "dbm", "amf", "med", "mmd", "mtm", "okt", "mptm"];
  var MODULE_EXTS = CLASSIC_EXTS.concat(OPENMPT_EXTS);
  var TRACK_ACCEPT = MODULE_EXTS.map(function (e) { return "." + e; }).join(",");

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
    function item(text, href) {
      /* No explicit href: the line is about the repo itself, so
         it opens the project inside the wall. Issue/PR/release
         lines keep their explicit link. */
      return { text: text, href: href || null, repo: href ? null : repo };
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

  /* ---------------- track posts ---------------- */
  /* A conversation is a track post when its body links a module file
     in one of our attachments repos. The upload flow writes a
     markdown link [original-name](raw-url); bare URLs count too, and
     a github.com blob link to an attachments repo is read as its raw
     form. Anything else is just a conversation. */
  function extOf(name) {
    var m = String(name || "").toLowerCase().match(/\.([a-z0-9]+)(?:[?#].*)?$/);
    return m ? m[1] : "";
  }
  function trackOf(d) {
    var body = d.body || "";
    if (!body) return null;
    var re = /\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s)\]"'<>]+)/g;
    var m;
    while ((m = re.exec(body)) !== null) {
      var label = m[1] || "";
      var url = m[2] || m[3] || "";
      var raw = null;
      var rawMatch = url.match(/^https:\/\/raw\.githubusercontent\.com\/FIN-DSP\/(fin-dsp-attachments-[a-z0-9-]+)\/(.+)$/i);
      if (rawMatch) {
        raw = url;
      } else {
        var blobMatch = url.match(/^https:\/\/github\.com\/FIN-DSP\/(fin-dsp-attachments-[a-z0-9-]+)\/blob\/(.+)$/i);
        if (blobMatch) raw = "https://raw.githubusercontent.com/FIN-DSP/" + blobMatch[1] + "/" + blobMatch[2];
      }
      if (!raw) continue;
      var ext = extOf(raw);
      if (MODULE_EXTS.indexOf(ext) === -1) continue;
      var name = label && extOf(label) === ext ? label : decodeURIComponent(raw.split("/").pop() || "track." + ext);
      return { url: raw, name: name, ext: ext };
    }
    return null;
  }

  /* ---------------- post cards: images, excerpts, likes ---------------- */
  var IMAGE_EXTS = ["png", "jpg", "jpeg", "gif", "webp", "avif"];

  /* An image post links an image file in one of our attachments
     repos (the composer writes ![name](url) for images; a plain
     [name](url) link counts too). The card shows it banner-cropped;
     clicking opens the full image. */
  function imageOf(d) {
    var body = d.body || "";
    if (!body) return null;
    var re = /!?\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s)\]"'<>]+)/g;
    var m;
    while ((m = re.exec(body)) !== null) {
      var url = m[2] || m[3] || "";
      var raw = null;
      var rawMatch = url.match(/^https:\/\/raw\.githubusercontent\.com\/FIN-DSP\/(fin-dsp-attachments-[a-z0-9-]+)\/(.+)$/i);
      if (rawMatch) {
        raw = url;
      } else {
        var blobMatch = url.match(/^https:\/\/github\.com\/FIN-DSP\/(fin-dsp-attachments-[a-z0-9-]+)\/blob\/(.+)$/i);
        if (blobMatch) raw = "https://raw.githubusercontent.com/FIN-DSP/" + blobMatch[1] + "/" + blobMatch[2];
      }
      if (!raw) continue;
      if (IMAGE_EXTS.indexOf(extOf(raw)) === -1) continue;
      return { url: raw, alt: m[1] || "" };
    }
    return null;
  }

  /* Plain-text reading of a post body for the feed card: markdown
     stripped, attachment links removed (the track/image card shows
     them), whitespace collapsed, truncated at a word boundary. When
     the title was derived from the body's first line, that line is
     dropped so the card does not say the same thing twice. */
  function bodyExcerpt(d, max) {
    var body = String(d.body || "");
    if (!body) return "";
    var lines = body.split("\n");
    var firstIdx = -1;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].trim()) { firstIdx = i; break; }
    }
    if (firstIdx >= 0 && d.title &&
        stripMdLine(lines[firstIdx]) === String(d.title).trim()) {
      lines.splice(firstIdx, 1);
      body = lines.join("\n");
    }
    var text = body
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g, function (m, label, url) {
        /* Attachment links are shown as cards, not text. */
        if (/fin-dsp-attachments-/.test(url)) return " ";
        return label || url;
      })
      .replace(/https?:\/\/raw\.githubusercontent\.com\/FIN-DSP\/fin-dsp-attachments-[^\s)]+/g, " ")
      .replace(/^>\s?/gm, "")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/__([^_]+)__/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
    max = max || 300;
    if (text.length > max) {
      text = text.slice(0, max).replace(/\s+\S*$/, "") + "…";
    }
    return text;
  }
  function stripMdLine(line) {
    return String(line || "")
      .replace(/^>\s?/, "")
      .replace(/^#{1,6}\s+/, "")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .trim();
  }

  /* Discussions need a title; a wall post with none takes its first
     meaningful line. */
  function deriveTitle(body) {
    var lines = String(body || "").split("\n");
    for (var i = 0; i < lines.length; i++) {
      var t = stripMdLine(lines[i]);
      if (!t) continue;
      if (t.length > 80) t = t.slice(0, 80).replace(/\s+\S*$/, "") + "…";
      return t;
    }
    return "Wall post";
  }

  /* Like state from the heart reaction group. */
  function likeState(d) {
    var groups = d.reactionGroups || [];
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].content === "HEART") {
        return {
          count: groups[i].reactors ? groups[i].reactors.totalCount : 0,
          liked: !!groups[i].viewerHasReacted
        };
      }
    }
    return { count: 0, liked: false };
  }
  function setLikeState(d, liked, count) {
    if (!d.reactionGroups) d.reactionGroups = [];
    for (var i = 0; i < d.reactionGroups.length; i++) {
      if (d.reactionGroups[i].content === "HEART") {
        d.reactionGroups[i].viewerHasReacted = liked;
        if (!d.reactionGroups[i].reactors) d.reactionGroups[i].reactors = { totalCount: 0 };
        d.reactionGroups[i].reactors.totalCount = count;
        return;
      }
    }
    d.reactionGroups.push({
      content: "HEART", viewerHasReacted: liked,
      reactors: { totalCount: count }
    });
  }

  /* Inline playback through the site's existing player engine — the
     same split the Mod Player uses: .mod/.s3m/.xm go to the classic
     engine (MOD_ENGINE.loadLocal with the fetched file), the rest go
     to libopenmpt (window.OpenMPT.loadBuffer with the fetched
     ArrayBuffer; raw.githubusercontent.com serves CORS *, so the
     fetch works from the page). One track at a time: starting a card
     stops the previous one, and leaving the view (chip switch,
     pjax navigation, page hide) stops playback. */
  var player = { btn: null, url: null, kind: null, playing: false, loading: false };

  function setPlayBtn(btn, mode) {
    if (!btn) return;
    if (mode === "playing") { btn.textContent = "❚❚"; btn.title = "Pause"; btn.setAttribute("aria-label", "Pause track"); }
    else if (mode === "loading") { btn.textContent = "…"; btn.title = "Loading"; btn.setAttribute("aria-label", "Loading track"); }
    else { btn.textContent = "▶"; btn.title = "Play"; btn.setAttribute("aria-label", "Play track"); }
    btn.classList.toggle("playing", mode === "playing");
  }

  function stopPlayback() {
    if (player.kind === "classic" && window.MOD_ENGINE) {
      try { window.MOD_ENGINE.stop(); } catch (e) { /* ignore */ }
    } else if (player.kind === "openmpt" && window.OpenMPT) {
      try { window.OpenMPT.stop(); } catch (e) { /* ignore */ }
    }
    if (player.btn) setPlayBtn(player.btn, "stopped");
    player = { btn: null, url: null, kind: null, playing: false, loading: false };
  }
  /* Leaving the wall stops the track: pjax teardown + page hide.
     Registered per run (teardowns are consumed on swap); the pagehide
     listener is registered once and calls the current stop. */
  if (window.__findspTeardowns) window.__findspTeardowns.push(stopPlayback);
  window.__findspWallStop = stopPlayback;
  if (!window.__findspWallPageHide) {
    window.__findspWallPageHide = true;
    window.addEventListener("pagehide", function () {
      if (window.__findspWallStop) window.__findspWallStop();
    });
  }

  function ensureOpenMPT(cb) {
    if (window.OpenMPT) { cb(true); return; }
    var s = document.createElement("script");
    s.src = "/js/openmpt-player.js";
    s.onload = function () { cb(!!window.OpenMPT); };
    s.onerror = function () { cb(false); };
    document.head.appendChild(s);
  }

  function toggleTrack(btn, track) {
    /* Same card: pause / resume. */
    if (player.btn === btn && player.url === track.url && !player.loading) {
      if (player.kind === "classic" && window.MOD_ENGINE) {
        window.MOD_ENGINE.pause(); /* toggles */
        player.playing = !player.playing;
      } else if (player.kind === "openmpt" && window.OpenMPT) {
        window.OpenMPT.pause(); /* toggles */
        player.playing = !window.OpenMPT.isPaused();
      }
      setPlayBtn(btn, player.playing ? "playing" : "stopped");
      return;
    }
    /* A different card (or a fresh start): stop whatever is playing,
       then load this one. */
    stopPlayback();
    player = { btn: btn, url: track.url, kind: null, playing: false, loading: true };
    setPlayBtn(btn, "loading");
    var mine = player;
    var classic = CLASSIC_EXTS.indexOf(track.ext) !== -1;
    fetch(track.url).then(function (resp) {
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      return classic ? resp.blob() : resp.arrayBuffer();
    }).then(function (data) {
      if (player !== mine) return; /* superseded while loading */
      if (classic) {
        if (!window.MOD_ENGINE) throw new Error("engine");
        player.kind = "classic";
        var file;
        try { file = new File([data], track.name); }
        catch (e) { file = data; file.name = track.name; }
        window.MOD_ENGINE.loadLocal(file);
        player.loading = false;
        player.playing = true;
        setPlayBtn(btn, "playing");
      } else {
        ensureOpenMPT(function (ok) {
          if (player !== mine) return;
          if (!ok || !window.OpenMPT) {
            setPlayBtn(btn, "stopped");
            player = { btn: null, url: null, kind: null, playing: false, loading: false };
            notice("The player for ." + track.ext + " files could not load. Try again.");
            return;
          }
          /* Stop the site player first so two engines never overlap. */
          if (window.MOD_ENGINE) { try { window.MOD_ENGINE.stop(); } catch (e) { /* ignore */ } }
          player.kind = "openmpt";
          window.OpenMPT.loadBuffer(data, function () {
            if (player !== mine) return;
            var started = window.OpenMPT.play();
            player.loading = false;
            player.playing = !!started;
            setPlayBtn(btn, started ? "playing" : "stopped");
            if (!started) notice("That track could not start. Tap play to try again.");
          }, function () {
            if (player !== mine) return;
            player.loading = false;
            setPlayBtn(btn, "stopped");
            notice("That file could not be played — it may not be a valid ." + track.ext + " module.");
          });
        });
      }
    }).catch(function () {
      if (player !== mine) return;
      player = { btn: null, url: null, kind: null, playing: false, loading: false };
      setPlayBtn(btn, "stopped");
      notice("That track could not load. Check your connection and try again.");
    });
  }

  /* ---------------- hashtags / trending ---------------- */
  function hashtagsOf(text) {
    var tags = [];
    /* #1bit and #renoise-tools are real tracker tags: digit-first and
       hyphenated tags count; a bare number (#123) does not. */
    var re = /(^|[\s(])#([A-Za-z0-9_][A-Za-z0-9_-]{0,28}[A-Za-z0-9_])/g;
    var m;
    while ((m = re.exec(String(text || ""))) !== null) {
      if (/[A-Za-z]/.test(m[2])) tags.push(m[2].toLowerCase());
    }
    return tags;
  }
  function trendingTags() {
    var counts = {};
    (state.conversations || []).forEach(function (d) {
      var seen = {};
      hashtagsOf(d.title).concat(hashtagsOf(d.body)).forEach(function (t) {
        if (seen[t]) return; /* one conversation, one vote per tag */
        seen[t] = true;
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.keys(counts).map(function (t) {
      return { tag: t, count: counts[t] };
    }).sort(function (a, b) {
      return b.count - a.count || (a.tag < b.tag ? -1 : 1);
    }).slice(0, 5);
  }
  function hasTag(d, tag) {
    return hashtagsOf(d.title).concat(hashtagsOf(d.body)).indexOf(tag) !== -1;
  }

  /* ---------------- My Groups unread badges ---------------- */
  /* New conversations in a group since the user last visited that
     group (last-seen stamp in localStorage, written by the bell
     script on group-page visits and by the group row click here).
     Separate from the bell count — the two numbers never merge.
     First sight of a group stamps "now", so badges count from the
     first wall visit, not from all of history. Own posts don't
     badge. */
  function groupSeenAt(groupId) {
    try {
      var v = window.localStorage.getItem("findsp-group-seen-" + groupId);
      if (v) return parseInt(v, 10) || 0;
      var now = Date.now();
      window.localStorage.setItem("findsp-group-seen-" + groupId, String(now));
      return now;
    } catch (e) { return 0; }
  }
  function stampGroupSeen(groupId) {
    try { window.localStorage.setItem("findsp-group-seen-" + groupId, String(Date.now())); }
    catch (e) { /* ignore */ }
  }
  function groupBadgeCount(group) {
    if (!state.conversations) return 0;
    var seen = groupSeenAt(group.id);
    var me = AUTH.getUser();
    var n = 0;
    state.conversations.forEach(function (d) {
      if (!d.group || d.group.id !== group.id) return;
      if (me && d.author && d.author.login &&
          d.author.login.toLowerCase() === me.login.toLowerCase()) return;
      if (new Date(d.createdAt).getTime() > seen) n++;
    });
    return n;
  }

  /* ---------------- rendering ---------------- */
  function section(title, type) {
    var s = el("section", "wl-card wl-feed-sec");
    if (type) s.setAttribute("data-sec", type);
    if (title) s.appendChild(el("h3", "wl-sec-h", title));
    return s;
  }

  function signInPrompt(sec, text) {
    sec.appendChild(el("p", "wl-empty", text));
    var btn = el("button", "btn btn-primary", "Sign in with GitHub");
    btn.type = "button";
    btn.addEventListener("click", function () { AUTH.startLogin(); });
    sec.appendChild(btn);
    return sec;
  }

  /* Tracks stat: the wall owner's own track posts — group
     conversations and wall posts carrying a module file. */
  function ownTrackCount() {
    if (!state.username) return null;
    if (!state.conversations && !state.wallPosts) return null;
    var n = 0;
    (state.conversations || []).concat(state.wallPosts || []).forEach(function (d) {
      if (d.author && d.author.login &&
          d.author.login.toLowerCase() === state.username.toLowerCase() &&
          trackOf(d)) n++;
    });
    return n;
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
    /* Someone else's wall: Follow / Following, right in the profile.
       Needs the follow permission; an old token gets the quiet
       sign-in-again hint, never a broken button. */
    if (AUTH.signedIn() && !state.own) {
      var followRow = el("div", "wl-profile-follow");
      var followBtn = followButton(p.login);
      if (followBtn) followRow.appendChild(followBtn);
      top.appendChild(followRow);
      if (state.followHint) top.appendChild(followHintBlock());
    }
    card.appendChild(top);
    /* Profile stats: following / followers / projects from GitHub,
       tracks counted from their track posts. Following and
       Followers open the people list; Projects opens the
       Project Fork wall. */
    var tracks = ownTrackCount();
    var stats = el("div", "wl-stats wl-stats-4");
    [["Following", p.following, "following"], ["Followers", p.followers, "followers"],
     ["Tracks", tracks, null], ["Projects", p.public_repos, "projects"]].forEach(function (pair) {
      var cell;
      if (pair[2]) {
        cell = el("button", "wl-stat-btn");
        cell.type = "button";
        cell.title = pair[2] === "projects"
          ? "Open the Project Fork wall"
          : "See who " + (pair[2] === "following" ? "they follow" : "follows them");
        (function (kind) {
          cell.addEventListener("click", function () {
            if (kind === "projects") openProjects();
            else openPeople(kind);
          });
        })(pair[2]);
      } else {
        cell = el("div", null);
      }
      cell.setAttribute("data-stat", pair[0].toLowerCase());
      cell.appendChild(el("b", null, pair[1] === null || pair[1] === undefined ? "…" : String(pair[1])));
      cell.appendChild(el("span", null, pair[0]));
      stats.appendChild(cell);
    });
    card.appendChild(stats);
    return card;
  }

  /* Follow state shared by every surface that shows a name:
     profile, feed and comment authors, Discover, people lists,
     Degrees panel, project owner/contributors. followingSet is
     the one source of truth; every live button for a login is
     re-synced after a change, and the profile counts follow. */
  function isFollowing(login) {
    return !!state.followingSet[String(login || "").toLowerCase()];
  }
  function syncFollowBtn(btn, login) {
    var on = isFollowing(login);
    btn.removeAttribute("data-confirming");
    btn.classList.remove("confirming");
    btn.textContent = on ? "Following" : "Follow";
    btn.classList.toggle("following", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.title = on ? "Unfollow @" + login : "Follow @" + login;
  }
  function syncAllFollowBtns(login) {
    var key = String(login || "").toLowerCase();
    document.querySelectorAll("[data-follow-login]").forEach(function (btn) {
      if (btn.getAttribute("data-follow-login").toLowerCase() === key) {
        syncFollowBtn(btn, login);
      }
    });
  }
  /* One Follow/Following button for a person, or null for the
     viewer themself / signed out. Unfollow is two-step: first
     click arms "Unfollow?", second click does it. */
  function followButton(login, cls) {
    if (!login || !AUTH.signedIn()) return null;
    var me = AUTH.getUser();
    if (me && me.login &&
        me.login.toLowerCase() === String(login).toLowerCase()) return null;
    var btn = el("button", "btn wl-follow" + (cls ? " " + cls : ""), "");
    btn.type = "button";
    btn.setAttribute("data-follow-login", login);
    syncFollowBtn(btn, login);
    btn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      toggleFollow(login, btn);
    });
    return btn;
  }
  function followHintBlock() {
    var hint = el("div", "wl-follow-hint wl-profile-hint");
    hint.appendChild(el("p", "wl-note", "Following needs one more permission from GitHub. Sign in again to turn it on — everything else keeps working either way."));
    var again = el("button", "btn", "Sign in again");
    again.type = "button";
    again.addEventListener("click", function () { AUTH.startLogin(); });
    hint.appendChild(again);
    return hint;
  }
  /* Old token without the follow permission: show the hint right
     where the click happened, no full re-render, no lost place. */
  function showFollowHint(btn) {
    state.followHint = true;
    notice("Following needs one more permission from GitHub. " +
      "Sign in again to turn it on.");
    if (btn && btn.parentNode &&
        !btn.parentNode.querySelector(".wl-follow-hint")) {
      btn.parentNode.appendChild(followHintBlock());
    }
  }
  function updateStatCounts() {
    if (!state.profile) return;
    [["following", state.profile.following],
     ["followers", state.profile.followers]].forEach(function (pair) {
      var cell = document.querySelector(
        '.wl-stats [data-stat="' + pair[0] + '"] b');
      if (cell && typeof pair[1] === "number") {
        cell.textContent = String(pair[1]);
      }
    });
  }
  /* Follow or unfollow, updating followingSet, every button for
     that login, and the profile counts in place. Resolves true
     on success. */
  function setFollow(login, want, btn) {
    btn.disabled = true;
    btn.removeAttribute("data-confirming");
    btn.textContent = want ? "Following…" : "Unfollowing…";
    return AUTH.authFetch(API + "/user/following/" + encodeURIComponent(login),
      { method: want ? "PUT" : "DELETE" })
      .then(function (resp) {
        if (resp.status === 204 || resp.ok) {
          var key = login.toLowerCase();
          if (want) {
            state.followingSet[key] = true;
            if (state.following && state.following.indexOf(login) === -1) {
              state.following.push(login);
            }
          } else {
            delete state.followingSet[key];
            if (state.following) {
              state.following = state.following.filter(function (l) {
                return l.toLowerCase() !== key;
              });
            }
          }
          /* Counts follow the click: their Followers on their
             wall, your Following on yours. */
          if (state.profile) {
            if (state.profile.login &&
                state.profile.login.toLowerCase() === key &&
                typeof state.profile.followers === "number") {
              state.profile.followers = Math.max(0,
                state.profile.followers + (want ? 1 : -1));
            }
            if (state.own && typeof state.profile.following === "number") {
              state.profile.following = Math.max(0,
                state.profile.following + (want ? 1 : -1));
            }
            updateStatCounts();
          }
          btn.disabled = false;
          syncAllFollowBtns(login);
          return true;
        }
        btn.disabled = false;
        syncAllFollowBtns(login);
        var remaining = resp.headers && resp.headers.get
          ? resp.headers.get("x-ratelimit-remaining") : null;
        if (resp.status === 403 && remaining === "0") {
          notice("GitHub is busy right now — wait a minute and try again.");
        } else {
          showFollowHint(btn);
        }
        return false;
      })
      .catch(function (err) {
        btn.disabled = false;
        syncAllFollowBtns(login);
        if (err && err.expired) {
          notice("Your sign-in expired. Sign in again and it will work.");
          return false;
        }
        showFollowHint(btn);
        return false;
      });
  }
  function toggleFollow(login, btn) {
    if (isFollowing(login) && !btn.getAttribute("data-confirming")) {
      /* Arm the unfollow; a second click within a few seconds
         confirms, anything else leaves them followed. */
      btn.setAttribute("data-confirming", "1");
      btn.classList.add("confirming");
      btn.textContent = "Unfollow?";
      btn.title = "Click again to unfollow @" + login;
      setTimeout(function () {
        if (btn.getAttribute("data-confirming")) {
          syncFollowBtn(btn, login);
        }
      }, 4000);
      return Promise.resolve(false);
    }
    return setFollow(login, !isFollowing(login), btn);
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
      var head = groupHead(group);
      var badgeCount = groupBadgeCount(group);
      if (badgeCount > 0) {
        var badge = el("span", "wl-group-badge", badgeCount > 99 ? "99+" : String(badgeCount));
        badge.title = badgeCount + (badgeCount === 1 ? " new conversation" : " new conversations") + " since your last visit";
        head.appendChild(badge);
      }
      row.appendChild(head);
      var small = el("small", null, group.tagline || "Open the group to talk here");
      row.appendChild(small);
      row.addEventListener("click", function () { stampGroupSeen(group.id); });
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

  /* Their work — the old Work tab, now a left-rail card so it is
     always in reach and nothing from the old wall vanished. */
  function renderWorkCard() {
    var card = el("section", "wl-card");
    var pad = el("div", "wl-card-pad");
    pad.appendChild(el("h4", null, state.own ? "My work" : "Their work"));
    card.appendChild(pad);
    if (state.repos === null) {
      card.appendChild(el("p", "wl-empty", "Loading…"));
      return card;
    }
    if (!state.repos.length) {
      card.appendChild(el("p", "wl-empty", "No public projects to show yet."));
      return card;
    }
    state.repos.slice(0, 6).forEach(function (r) {
      var item = el("div", "wl-repo");
      var head = el("div", "wl-repo-head");
      var a = el("button", "wl-repo-name wl-repo-btn", r.full_name);
      a.type = "button";
      a.title = "Open " + r.full_name + " inside FIN-DSP";
      (function (full) {
        a.addEventListener("click", function () {
          openProjectAnywhere(full);
        });
      })(r.full_name);
      head.appendChild(a);
      item.appendChild(head);
      if (r.description) item.appendChild(el("p", "wl-repo-desc", esc(r.description)));
      var meta = el("p", "wl-meta", (r.language ? r.language + " · " : "") + "Last pushed " + relTime(r.pushed_at));
      item.appendChild(meta);
      card.appendChild(item);
    });
    return card;
  }

  /* Featured FIN-DSP Project — top of the centre column. Same source
     and same daily pick as the sidebar module (featured.js): one
     project from /projects.json chosen by the date, so the wall and
     the sidebar always show the same project. A user's GitHub
     project, highlighted — never a radio/stream player. */
  function renderFeaturedCard() {
    if (state.featuredFailed) return null;
    var card = el("section", "wl-card wl-featured");
    var pad = el("div", "wl-card-pad");
    pad.appendChild(el("h4", null, "Featured FIN-DSP Project"));
    var p = state.featured;
    if (!p) {
      pad.appendChild(el("p", "wl-note", "Loading today's featured project…"));
      card.appendChild(pad);
      return card;
    }
    var name = p.title || p.name || "";
    var url = p.url || "";
    var featuredFull = (p.full_name || p.repo || "");
    var featuredInWall = featuredFull.indexOf("/") !== -1;
    if (p.image) {
      var thumb = featuredInWall
        ? el("button", "wl-featured-thumb-btn") : link(url, null, true);
      if (featuredInWall) {
        thumb.type = "button";
        thumb.title = "Open " + featuredFull + " inside FIN-DSP";
        thumb.addEventListener("click", function () {
          openProjectAnywhere(featuredFull);
        });
      }
      thumb.className = "wl-featured-thumb";
      var img = el("img");
      img.src = p.image;
      img.alt = name;
      img.loading = "lazy";
      img.addEventListener("error", function () { thumb.remove(); });
      thumb.appendChild(img);
      if (p.image_credit) thumb.title = p.image_credit;
      pad.appendChild(thumb);
    }
    var title = el("h3", "wl-featured-name");
    if (featuredInWall) {
      var titleBtn = el("button", "wl-title-btn", name);
      titleBtn.type = "button";
      titleBtn.addEventListener("click", function () {
        openProjectAnywhere(featuredFull);
      });
      title.appendChild(titleBtn);
    } else {
      title.appendChild(link(url, name, true));
    }
    pad.appendChild(title);
    var metaBits = [];
    if (p.full_name || p.repo) metaBits.push(p.full_name || p.repo);
    if (p.category) metaBits.push(p.category);
    if (p.language) metaBits.push(p.language);
    if (p.stargazers_count !== undefined && p.stargazers_count !== null) {
      metaBits.push("★ " + p.stargazers_count);
    }
    if (metaBits.length) pad.appendChild(el("p", "wl-meta", metaBits.join(" · ")));
    var text = p.description || p.excerpt || "";
    if (text.length > 240) text = text.slice(0, 237).replace(/\s+\S*$/, "") + "…";
    if (text) pad.appendChild(el("p", "wl-featured-desc", text));
    var actions = el("div", "wl-featured-actions");
    var view;
    if (featuredInWall) {
      view = el("button", "btn btn-primary", "View project");
      view.type = "button";
      view.addEventListener("click", function () {
        openProjectAnywhere(featuredFull);
      });
    } else {
      view = link(url, "View project", true);
      view.className = "btn btn-primary";
    }
    actions.appendChild(view);
    var more = link("/discovery.html", "More in Discovery");
    more.className = "btn";
    actions.appendChild(more);
    pad.appendChild(actions);
    card.appendChild(pad);
    return card;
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
      if (openGroupPicker && openGroupPicker.wrap === wrap) registerPicker(null);
      if (focusBtn) btn.focus();
    }
    function open() {
      list.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      registerPicker({ wrap: wrap, close: close });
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

  /* ---------------- composer ---------------- */
  /* The composer posts to your own wall by default — "Share
     something…", body first, title optional (derived from the first
     line). "Post to a group" reveals the group + section pickers
     and posts exactly as the group composer always has. Mode and
     share prefill survive re-renders; typed text does not (same as
     before). */
  var composerMode = "wall"; /* wall | group */
  var composerRefs = null;   /* live field refs for Share */
  var pendingShare = null;   /* share payload waiting for the composer */
  /* Draft survives re-renders (boot loads rebuild the composer a
     few times; typed text and share prefills must not vanish). */
  var composerDraft = { title: "", body: "" };

  function shareQuote(d) {
    var author = d.author && d.author.login ? d.author.login : "";
    var href = d.group
      ? window.location.origin + "/community/" + d.group.id + "/?discussion=" + d.number
      : window.location.origin + "/wall/?u=" + encodeURIComponent(author);
    var lines = ["> **" + (d.title || "Post") + "**" + (author ? " — @" + author : "")];
    var excerpt = bodyExcerpt(d, 200);
    if (excerpt) lines.push("> " + excerpt);
    lines.push("> " + href);
    return lines.join("\n");
  }

  /* Share a post onto your own wall: composer in wall mode, your
     words area on top, the quoted original below. On someone else's
     wall there is no composer, so the share rides sessionStorage
     back to your own wall. */
  function sharePost(d) {
    if (!AUTH.signedIn()) {
      notice("Sign in to share posts to your wall.");
      return;
    }
    var quote = shareQuote(d);
    if (state.own && composerRefs) {
      composerRefs.setMode("wall");
      var body = composerRefs.body;
      var existing = body.value.trim();
      body.value = existing && existing.indexOf(quote) === -1
        ? existing + "\n\n" + quote
        : "\n\n" + quote;
      composerDraft.body = body.value;
      composerRefs.section.scrollIntoView({ behavior: "smooth", block: "center" });
      body.focus();
      try { body.setSelectionRange(0, 0); } catch (e) { /* ignore */ }
      notice("Sharing to your wall — add your own words on top, then post.");
      return;
    }
    try { window.sessionStorage.setItem("findsp-share", quote); } catch (e) { /* ignore */ }
    goPjax("/wall/");
  }

  /* @mention autocomplete: candidates are people you follow plus
     recent posters. Typing @partial opens a short list; click,
     Enter or Tab completes it. The @mention itself is plain text
     in the body — GitHub notifies the person natively and it
     surfaces in the bell. */
  function mentionCandidates() {
    var me = AUTH.getUser();
    var seen = {};
    var out = [];
    function add(login) {
      if (!login) return;
      var key = login.toLowerCase();
      if (seen[key]) return;
      if (me && key === me.login.toLowerCase()) return;
      seen[key] = true;
      out.push(login);
    }
    (state.following || []).forEach(add);
    (state.conversations || []).forEach(function (d) {
      if (d.author) add(d.author.login);
    });
    (state.wallPosts || []).forEach(function (d) {
      if (d.author) add(d.author.login);
    });
    return out;
  }

  function attachMentionAutocomplete(textarea, wrap) {
    var list = el("div", "wl-mention-list");
    list.hidden = true;
    wrap.appendChild(list);
    var items = [];
    var active = -1;
    var matchStart = -1;

    function close() {
      list.hidden = true;
      list.textContent = "";
      items = [];
      active = -1;
      matchStart = -1;
    }
    function pick(login) {
      var val = textarea.value;
      var cursor = textarea.selectionStart || val.length;
      var before = val.slice(0, matchStart);
      var after = val.slice(cursor);
      var insert = "@" + login + " ";
      textarea.value = before + insert + after;
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
      var pos = before.length + insert.length;
      textarea.focus();
      try { textarea.setSelectionRange(pos, pos); } catch (e) { /* ignore */ }
      close();
    }
    function paint() {
      list.textContent = "";
      items.forEach(function (login, i) {
        var row = el("button", "wl-mention-opt" + (i === active ? " active" : ""), "@" + login);
        row.type = "button";
        row.addEventListener("mousedown", function (ev) {
          ev.preventDefault(); /* keep focus in the textarea */
          pick(login);
        });
        list.appendChild(row);
      });
      list.hidden = !items.length;
    }
    textarea.addEventListener("input", function () {
      var cursor = textarea.selectionStart || 0;
      var before = textarea.value.slice(0, cursor);
      var m = before.match(/(^|\s)@([A-Za-z0-9-]{1,39})$/);
      if (!m) { close(); return; }
      var partial = m[2].toLowerCase();
      matchStart = cursor - m[2].length - 1;
      var all = mentionCandidates();
      var prefix = all.filter(function (l) {
        return l.toLowerCase().indexOf(partial) === 0;
      });
      var rest = all.filter(function (l) {
        return l.toLowerCase().indexOf(partial) > 0;
      });
      items = prefix.concat(rest).slice(0, 6);
      active = items.length ? 0 : -1;
      paint();
    });
    textarea.addEventListener("keydown", function (ev) {
      if (list.hidden || !items.length) return;
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        active = Math.min(items.length - 1, active + 1);
        paint();
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        active = Math.max(0, active - 1);
        paint();
      } else if (ev.key === "Enter" || ev.key === "Tab") {
        ev.preventDefault();
        pick(items[active]);
      } else if (ev.key === "Escape") {
        close();
      }
    });
    textarea.addEventListener("blur", function () {
      /* mousedown on an option already handled; a plain blur closes. */
      setTimeout(close, 120);
    });
  }

  function renderComposer() {
    var wrap = el("section", "wl-card wl-composer wl-mode-" + composerMode);
    var pad = el("div", "wl-card-pad");
    pad.appendChild(el("h4", null, "Write something"));
    var note = el("p", "wl-note wl-composer-note",
      "Share it on your wall, or post it to a group. It posts under your name — it just doesn't look like GitHub here. Add a track and it plays right in the feed.");
    pad.appendChild(note);

    /* Mode toggle: your wall (default) or a group. */
    var modeRow = el("div", "wl-mode-row");
    modeRow.setAttribute("role", "group");
    modeRow.setAttribute("aria-label", "Where this post goes");
    var modeWallBtn = el("button", "wl-tab", "My wall");
    modeWallBtn.type = "button";
    var modeGroupBtn = el("button", "wl-tab", "Post to a group");
    modeGroupBtn.type = "button";
    modeRow.appendChild(modeWallBtn);
    modeRow.appendChild(modeGroupBtn);
    pad.appendChild(modeRow);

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
    var secSel = el("select", "wl-input wl-f-secsel");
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

    var title = el("input", "wl-input wl-f-title");
    title.type = "text";
    title.value = composerDraft.title;
    title.addEventListener("input", function () {
      composerDraft.title = title.value;
    });
    pad.appendChild(title);
    var bodyWrap = el("div", "wl-body-wrap");
    var body = el("textarea", "wl-input wl-f-body");
    body.rows = 4;
    body.value = composerDraft.body;
    body.addEventListener("input", function () {
      composerDraft.body = body.value;
    });
    bodyWrap.appendChild(body);
    pad.appendChild(bodyWrap);
    attachMentionAutocomplete(body, bodyWrap);

    /* Attach a file / Add a track — optional, one file per post.
       Both go through the same upload: the file goes first to the
       offsite attachments repo (the group's own in group mode, the
       general one for wall posts); the post then carries only the
       link. "Add track" is the module-file picker; a track post
       plays inline in the feed. An image shows in the feed card. */
    var fileState = { file: null, isTrack: false, isImage: false };
    var attachNote = el("p", "wl-note wl-attach-note", "");
    var attachBtn = el("button", "btn", "Attach a file");
    attachBtn.type = "button";
    var trackBtn = el("button", "btn", "Add track");
    trackBtn.type = "button";
    trackBtn.title = "Attach a module file (.MOD .XM .IT .S3M …) — it plays right in the feed";
    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.style.display = "none";
    fileInput.setAttribute("aria-label", "Choose a file to attach");
    var trackInput = document.createElement("input");
    trackInput.type = "file";
    trackInput.accept = TRACK_ACCEPT;
    trackInput.style.display = "none";
    trackInput.setAttribute("aria-label", "Choose a track to add");
    var fileRemove = el("button", "btn", "Remove");
    fileRemove.type = "button";
    fileRemove.style.display = "none";
    function clearFile() {
      fileState.file = null;
      fileState.isTrack = false;
      fileState.isImage = false;
      fileInput.value = "";
      trackInput.value = "";
      attachNote.textContent = "";
      fileRemove.style.display = "none";
    }
    function setAttachNote(msg) { attachNote.textContent = msg || ""; }
    function pickFile(input, isTrack) {
      var f = input.files && input.files[0];
      if (!f) { clearFile(); return; }
      if (f.size > ATTACH_MAX_BYTES) {
        clearFile();
        setAttachNote("That file is " + fmtSize(f.size) + " — the limit is 25 MB. Pick a smaller file.");
        return;
      }
      fileState.file = f;
      fileState.isTrack = isTrack && MODULE_EXTS.indexOf(extOf(f.name)) !== -1;
      fileState.isImage = IMAGE_EXTS.indexOf(extOf(f.name)) !== -1;
      setAttachNote(fileState.isTrack
        ? "Track attached: " + f.name + " (" + fmtSize(f.size) + ") — it will play right in the feed."
        : fileState.isImage
          ? "Image attached: " + f.name + " (" + fmtSize(f.size) + ") — it will show in the feed."
          : "Attached: " + f.name + " (" + fmtSize(f.size) + ")");
      fileRemove.style.display = "";
    }
    attachBtn.addEventListener("click", function () { fileInput.click(); });
    trackBtn.addEventListener("click", function () { trackInput.click(); });
    fileInput.addEventListener("change", function () { pickFile(fileInput, false); });
    trackInput.addEventListener("change", function () { pickFile(trackInput, true); });
    fileRemove.addEventListener("click", function () { clearFile(); postWithout.style.display = "none"; });
    var attachRow = el("div", "wl-attach-row");
    attachRow.appendChild(trackBtn);
    attachRow.appendChild(attachBtn);
    attachRow.appendChild(fileRemove);
    pad.appendChild(attachRow);
    pad.appendChild(attachNote);
    pad.appendChild(fileInput);
    pad.appendChild(trackInput);

    var post = el("button", "btn btn-primary", "Post it");
    post.type = "button";
    /* Shown only after an upload fails: post the same post without
       the file, the user's choice — never a silent link-less post. */
    var postWithout = el("button", "btn", "Post without the file");
    postWithout.type = "button";
    postWithout.style.display = "none";
    var postRow = el("div", "wl-post-row");
    postRow.appendChild(post);
    postRow.appendChild(postWithout);
    pad.appendChild(postRow);

    function setMode(mode) {
      composerMode = mode;
      wrap.className = "wl-card wl-composer wl-mode-" + mode;
      modeWallBtn.classList.toggle("active", mode === "wall");
      modeGroupBtn.classList.toggle("active", mode === "group");
      modeWallBtn.setAttribute("aria-pressed", mode === "wall" ? "true" : "false");
      modeGroupBtn.setAttribute("aria-pressed", mode === "group" ? "true" : "false");
      if (mode === "wall") {
        title.placeholder = "Title (optional) — we'll use your first line";
        body.placeholder = "Share something…";
      } else {
        title.placeholder = "Title — what is this about?";
        body.placeholder = "Say it in your own words…";
      }
    }
    modeWallBtn.addEventListener("click", function () { setMode("wall"); });
    modeGroupBtn.addEventListener("click", function () { setMode("group"); });

    /* Upload-then-post, shared by both modes: resolves the final
       body (with the attachment link appended) or rejects with a
       plain-language error and offers "Post without the file". */
    function bodyWithAttachment(group, b, withFile) {
      if (!withFile || !fileState.file) return Promise.resolve(b);
      setAttachNote("Uploading " + fileState.file.name + "…");
      return uploadAttachment(group, fileState.file).then(function (att) {
        setAttachNote("");
        var linkMd = (fileState.isImage ? "!" : "") +
          "[" + mdLinkText(att.name) + "](" + att.url + ")";
        return b + "\n\n" + linkMd;
      }).catch(function (err) {
        if (err && err.expired) throw err;
        setAttachNote("");
        postWithout.style.display = "";
        throw new Error("Your file did not upload. " + (err.message || "Try again, or post without it."));
      });
    }

    function doPostGroup(withFile) {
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
        return bodyWithAttachment(group, b, withFile).then(function (finalBody) {
          return { repoId: room.repoId, cat: cat, body: finalBody };
        });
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
          goPjax("/community/" + gid + "/?discussion=" + num + "&posted=1");
          return;
        }
        title.value = "";
        body.value = "";
        composerDraft = { title: "", body: "" };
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

    function doPostWall(withFile) {
      var b = body.value.trim();
      if (!b) { notice("Write something first — then it can go on your wall."); return; }
      var t = title.value.trim() || deriveTitle(b);
      post.disabled = true;
      postWithout.style.display = "none";
      notice("");
      bootstrapWall().then(function (room) {
        var cat = room.categories
          ? room.categories[wallCategoryName().toLowerCase()] : null;
        if (!cat || !room.repoId) {
          throw new Error("Your wall isn't open yet. Check back soon.");
        }
        /* Wall attachments go to the general attachments repo. */
        return bodyWithAttachment(null, b, withFile).then(function (finalBody) {
          return { repoId: room.repoId, cat: cat, body: finalBody };
        });
      }).then(function (res) {
        return AUTH.gql(NEW_MUTATION, { repoId: res.repoId, categoryId: res.cat.id, title: t, body: res.body })
          .then(function (data) { return { data: data, body: res.body }; });
      }).then(function (out) {
        /* The new post lands at the top of the feed with a
           confirmation — same spirit as the group post landing. */
        var disc = out.data && out.data.createDiscussion &&
          out.data.createDiscussion.discussion;
        var me = AUTH.getUser();
        var postObj = {
          id: disc ? disc.id : null,
          number: disc ? disc.number : 0,
          title: t,
          body: out.body,
          createdAt: disc && disc.createdAt ? disc.createdAt : new Date().toISOString(),
          author: me ? { login: me.login, avatarUrl: me.avatarUrl || null } : null,
          comments: { totalCount: 0 },
          category: { name: wallCategoryName() },
          reactionGroups: [],
          wall: true,
          group: null
        };
        if (!state.wallPosts) state.wallPosts = [];
        state.wallPosts.unshift(postObj);
        clearWallPostsCache();
        title.value = "";
        body.value = "";
        composerDraft = { title: "", body: "" };
        clearFile();
        post.disabled = false;
        state.peopleList = null;
        if (state.filter !== "all" && state.filter !== "tracks") state.filter = "all";
        notice("Posted to your wall.");
        render();
        if (feedContainer) {
          feedContainer.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }).catch(function (err) {
        post.disabled = false;
        if (err && err.expired) { notice("Your sign-in expired. Sign in again and it will work."); return; }
        notice(err.message || "Your post did not go up. Try again.");
      });
    }

    function doPost(withFile) {
      if (composerMode === "group") doPostGroup(withFile);
      else doPostWall(withFile);
    }
    post.addEventListener("click", function () { doPost(true); });
    postWithout.addEventListener("click", function () { doPost(false); });

    /* A share that rode sessionStorage back from someone else's
       wall lands here, ready for your own words on top. */
    var share = pendingShare;
    if (!share) {
      try {
        share = window.sessionStorage.getItem("findsp-share");
        if (share) window.sessionStorage.removeItem("findsp-share");
      } catch (e) { share = null; }
    }
    pendingShare = null;
    if (share) {
      composerMode = "wall";
      composerDraft.body = "\n\n" + share;
      body.value = composerDraft.body;
    }

    setMode(composerMode);
    composerRefs = { section: wrap, body: body, title: title, setMode: setMode };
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

  /* The wall repo is bootstrapped the same way, as a pseudo-group:
     personal posts live in its "Wall" category (looked up by exact
     name, never a hard-coded ID). */
  function wallRepo() {
    return (CFG.wall && CFG.wall.discussionsRepo) || "fin-dsp-discussions-wall";
  }
  function wallCategoryName() {
    return (CFG.wall && CFG.wall.category) || "Wall";
  }
  function bootstrapWall() {
    return bootstrapGroup({
      id: "__wall", name: wallCategoryName(), discussionsRepo: wallRepo()
    });
  }
  function clearWallPostsCache() {
    try { window.sessionStorage.removeItem("findsp-wall-posts"); }
    catch (e) { /* ignore */ }
  }

  /* ---------------- the feed ---------------- */
  /* Conversations in scope for this wall: everyone's on your own
     wall (your feed), only theirs on someone else's wall. */
  function scopedConversations() {
    var all = state.conversations || [];
    if (state.own) return all;
    return all.filter(function (d) {
      return d.author && d.author.login &&
        d.author.login.toLowerCase() === state.username.toLowerCase();
    });
  }

  /* Wall posts in scope: on your own wall, yours plus posts from
     people you follow (the social feed); on someone else's wall,
     theirs. Filtered at render so following/unfollowing takes
     effect without a refetch. */
  function scopedWallPosts() {
    var all = state.wallPosts || [];
    if (!state.own) {
      return all.filter(function (d) {
        return d.author && d.author.login &&
          d.author.login.toLowerCase() === state.username.toLowerCase();
      });
    }
    var me = AUTH.getUser();
    return all.filter(function (d) {
      var login = d.author && d.author.login;
      if (!login) return false;
      if (me && login.toLowerCase() === me.login.toLowerCase()) return true;
      return !!state.followingSet[login.toLowerCase()];
    });
  }

  function conversationHref(d) {
    return d.group ? "/community/" + d.group.id + "/?discussion=" + d.number : "/community/";
  }
  function postHref(d) {
    if (d.group) return conversationHref(d);
    var login = d.author && d.author.login ? d.author.login : "";
    return "/wall/?u=" + encodeURIComponent(login);
  }

  function authorHead(d) {
    var head = el("div", "wl-post-head");
    if (d.author && d.author.avatarUrl) {
      var img = el("img", "wl-av");
      img.src = d.author.avatarUrl;
      img.alt = "";
      img.loading = "lazy";
      img.addEventListener("error", function () { img.remove(); });
      head.appendChild(img);
    }
    var who = el("span", "wl-post-who");
    if (d.author && d.author.login) {
      var a = link("/wall/?u=" + encodeURIComponent(d.author.login), "@" + d.author.login);
      a.className = "wl-post-author";
      who.appendChild(a);
    }
    who.appendChild(el("span", "wl-time", relTime(d.createdAt)));
    head.appendChild(who);
    if (d.group) {
      var g = link("/community/" + d.group.id + "/", null);
      g.className = "wl-post-group";
      g.appendChild(groupHead(d.group));
      head.appendChild(g);
    } else if (d.wall) {
      var chip = el("span", "wl-kind wl-post-group", "Wall post");
      head.appendChild(chip);
    }
    if (d.author && d.author.login) {
      var fb = followButton(d.author.login, "wl-follow-sm");
      if (fb) head.appendChild(fb);
    }
    return head;
  }

  function trackCard(d, track) {
    var card = el("div", "wl-track");
    var btn = el("button", "wl-track-play", "▶");
    btn.type = "button";
    btn.title = "Play";
    btn.setAttribute("aria-label", "Play track");
    btn.addEventListener("click", function () { toggleTrack(btn, track); });
    card.appendChild(btn);
    var main = el("div", "wl-track-main");
    var name = link(track.url, track.name, true);
    name.className = "wl-track-name";
    name.title = "Download the module file";
    main.appendChild(name);
    main.appendChild(el("span", "wl-track-meta",
      track.ext.toUpperCase() + " module · plays right here"));
    card.appendChild(main);
    return card;
  }

  /* One feed card for a wall post or a group conversation: author,
     title, body excerpt, image/track card, then Like / Comments /
     Share. Comments expand inline — read and reply without leaving
     the feed; the title still links to the full thread. */
  function postItem(d) {
    var item = el("article", "wl-post" + (d.wall ? " wl-wallpost" : ""));
    item.appendChild(authorHead(d));
    var title = el("h4", "wl-post-title");
    title.appendChild(link(postHref(d), d.title));
    item.appendChild(title);
    var excerpt = bodyExcerpt(d);
    if (excerpt) item.appendChild(el("p", "wl-post-body", excerpt));
    var image = imageOf(d);
    if (image) {
      var imgLink = link(image.url, null, true);
      imgLink.className = "wl-post-img";
      imgLink.title = "Open the full image";
      var img = el("img");
      img.src = image.url;
      img.alt = image.alt || "";
      img.loading = "lazy";
      img.addEventListener("error", function () { imgLink.remove(); });
      imgLink.appendChild(img);
      item.appendChild(imgLink);
    }
    var track = trackOf(d);
    if (track) item.appendChild(trackCard(d, track));
    if (d.group) {
      item.appendChild(el("p", "wl-meta", sectionLabel(d)));
    }
    item.appendChild(postActions(d, item));
    return item;
  }

  function postActions(d, item) {
    var bar = el("div", "wl-actions");

    /* Like — a heart reaction, optimistic with rollback. */
    var like = likeState(d);
    var likeBtn = el("button", "wl-action-btn wl-like-btn" + (like.liked ? " liked" : ""));
    likeBtn.type = "button";
    likeBtn.setAttribute("aria-pressed", like.liked ? "true" : "false");
    function paintLike() {
      var s = likeState(d);
      likeBtn.textContent = (s.liked ? "♥" : "♡") + " Like" +
        (s.count ? " · " + s.count : "");
      likeBtn.classList.toggle("liked", s.liked);
      likeBtn.setAttribute("aria-pressed", s.liked ? "true" : "false");
      likeBtn.title = s.liked ? "Unlike this post" : "Like this post";
    }
    paintLike();
    likeBtn.addEventListener("click", function () {
      if (!AUTH.signedIn()) { notice("Sign in to like posts."); return; }
      if (!d.id || likeBtn.disabled) return;
      var before = likeState(d);
      var want = !before.liked;
      setLikeState(d, want, Math.max(0, before.count + (want ? 1 : -1)));
      paintLike();
      likeBtn.disabled = true;
      AUTH.gql(want ? LIKE_MUTATION : UNLIKE_MUTATION, { subjectId: d.id })
        .then(function () { likeBtn.disabled = false; })
        .catch(function (err) {
          setLikeState(d, before.liked, before.count);
          paintLike();
          likeBtn.disabled = false;
          if (err && err.expired) {
            notice("Your sign-in expired. Sign in again and it will work.");
          } else {
            notice("That like did not go through. Try again.");
          }
        });
    });
    bar.appendChild(likeBtn);

    /* Comments — expand the thread inline. */
    var replies = d.comments ? d.comments.totalCount : 0;
    var commentsBtn = el("button", "wl-action-btn wl-comments-btn",
      "Comments" + (replies ? " · " + replies : ""));
    commentsBtn.type = "button";
    commentsBtn.setAttribute("aria-expanded", "false");
    var thread = null;
    commentsBtn.addEventListener("click", function () {
      if (thread) {
        var open = thread.hidden;
        thread.hidden = !open;
        commentsBtn.setAttribute("aria-expanded", open ? "true" : "false");
        return;
      }
      thread = buildThread(d, function (count) {
        commentsBtn.textContent = "Comments" + (count ? " · " + count : "");
      });
      item.appendChild(thread);
      commentsBtn.setAttribute("aria-expanded", "true");
    });
    bar.appendChild(commentsBtn);

    /* Share — quote it onto your own wall. */
    var shareBtn = el("button", "wl-action-btn wl-share-btn", "Share");
    shareBtn.type = "button";
    shareBtn.title = "Share to your wall";
    shareBtn.addEventListener("click", function () { sharePost(d); });
    bar.appendChild(shareBtn);

    return bar;
  }

  /* The inline thread under a post: replies, then a reply box.
     Comments load on first expand; a posted reply appends in place
     and the card's count follows. */
  function buildThread(d, onCount) {
    var box = el("div", "wl-thread");
    var list = el("div", "wl-comments");
    list.appendChild(el("p", "wl-note", "Loading replies…"));
    box.appendChild(list);

    function commentRow(c) {
      var row = el("div", "wl-comment");
      if (c.author && c.author.avatarUrl) {
        var img = el("img", "wl-av wl-av-sm");
        img.src = c.author.avatarUrl;
        img.alt = "";
        img.loading = "lazy";
        img.addEventListener("error", function () { img.remove(); });
        row.appendChild(img);
      }
      var main = el("div", "wl-comment-main");
      var head = el("div", "wl-comment-head");
      if (c.author && c.author.login) {
        var a = link("/wall/?u=" + encodeURIComponent(c.author.login),
          "@" + c.author.login);
        a.className = "wl-post-author";
        head.appendChild(a);
      }
      head.appendChild(el("span", "wl-time", relTime(c.createdAt)));
      if (c.author && c.author.login) {
        var cfb = followButton(c.author.login, "wl-follow-sm");
        if (cfb) head.appendChild(cfb);
      }
      main.appendChild(head);
      String(c.body || "").split(/\n{2,}/).forEach(function (para) {
        var t = para.trim();
        if (t) main.appendChild(el("p", "wl-comment-body", t));
      });
      row.appendChild(main);
      return row;
    }

    var loaded = false;
    if (d.id) {
      AUTH.gql(COMMENTS_QUERY, { id: d.id }).then(function (data) {
        var nodes = data && data.node && data.node.comments
          ? (data.node.comments.nodes || []) : [];
        list.textContent = "";
        if (!nodes.length) {
          list.appendChild(el("p", "wl-note", "No replies yet. Be the first."));
        }
        nodes.forEach(function (c) { list.appendChild(commentRow(c)); });
        loaded = true;
        if (d.comments) d.comments.totalCount = nodes.length;
        onCount(nodes.length);
      }).catch(function (err) {
        list.textContent = "";
        list.appendChild(el("p", "wl-note",
          err && err.expired
            ? "Your sign-in expired. Sign in again to read replies."
            : "Replies did not load. Try again in a moment."));
      });
    } else {
      list.textContent = "";
      list.appendChild(el("p", "wl-note", "No replies yet. Be the first."));
      loaded = true;
    }

    if (AUTH.signedIn()) {
      var replyWrap = el("div", "wl-reply-wrap");
      var replyBody = el("textarea", "wl-input wl-reply-body");
      replyBody.rows = 2;
      replyBody.placeholder = "Write a reply…";
      replyBody.setAttribute("aria-label", "Write a reply");
      replyWrap.appendChild(replyBody);
      attachMentionAutocomplete(replyBody, replyWrap);
      var replyBtn = el("button", "btn wl-reply-btn", "Reply");
      replyBtn.type = "button";
      replyBtn.addEventListener("click", function () {
        var b = replyBody.value.trim();
        if (!b) { notice("Write a reply first."); return; }
        if (!d.id) { notice("This post cannot take replies yet. Try again in a moment."); return; }
        replyBtn.disabled = true;
        AUTH.gql(REPLY_MUTATION, { discussionId: d.id, body: b }).then(function (data) {
          var c = data && data.addDiscussionComment && data.addDiscussionComment.comment;
          replyBody.value = "";
          replyBtn.disabled = false;
          if (!loaded) {
            list.textContent = "";
            loaded = true;
          }
          var empty = list.querySelector(".wl-note");
          if (empty && /No replies yet/.test(empty.textContent)) empty.remove();
          if (c) list.appendChild(commentRow(c));
          if (!d.comments) d.comments = { totalCount: 0 };
          d.comments.totalCount += 1;
          onCount(d.comments.totalCount);
        }).catch(function (err) {
          replyBtn.disabled = false;
          if (err && err.expired) {
            notice("Your sign-in expired. Sign in again and it will work.");
          } else {
            notice("Your reply did not post. Try again.");
          }
        });
      });
      var replyRow = el("div", "wl-reply-row");
      replyRow.appendChild(replyWrap);
      replyRow.appendChild(replyBtn);
      box.appendChild(replyRow);
    } else {
      box.appendChild(el("p", "wl-note", "Sign in to reply."));
    }
    return box;
  }

  function releaseItem(r) {
    var item = el("article", "wl-post wl-release");
    var head = el("div", "wl-post-head");
    head.appendChild(el("span", "wl-kind", "Release"));
    var who = el("span", "wl-post-who");
    var a = link("/wall/?u=" + encodeURIComponent(r.owner), "@" + r.owner);
    a.className = "wl-post-author";
    who.appendChild(a);
    who.appendChild(el("span", "wl-time", relTime(r.at)));
    head.appendChild(who);
    var rfb = followButton(r.owner, "wl-follow-sm");
    if (rfb) head.appendChild(rfb);
    item.appendChild(head);
    var title = el("h4", "wl-post-title");
    if (r.repoFull && r.repoFull.indexOf("/") !== -1) {
      var relBtn = el("button", "wl-title-btn",
        (r.name || r.tag || "New release"));
      relBtn.type = "button";
      relBtn.title = "Open " + r.repoFull + " inside FIN-DSP";
      relBtn.addEventListener("click", function () {
        openProjectAnywhere(r.repoFull);
      });
      title.appendChild(relBtn);
    } else {
      title.appendChild(link(r.url, (r.name || r.tag || "New release"), true));
    }
    item.appendChild(title);
    item.appendChild(el("p", "wl-meta",
      r.repoFull + (r.tag && r.name && r.tag !== r.name ? " · " + r.tag : "")));
    return item;
  }

  function activityItem(it) {
    var row = el("div", "wl-act");
    var a;
    if (it.line.repo && it.line.repo.indexOf("/") !== -1) {
      a = el("button", "wl-act-btn", it.line.text);
      a.type = "button";
      a.title = "Open " + it.line.repo + " inside FIN-DSP";
      (function (full) {
        a.addEventListener("click", function () {
          openProjectAnywhere(full);
        });
      })(it.line.repo);
    } else if (it.line.href) {
      a = link(it.line.href, it.line.text, true);
    } else {
      a = el("span", null, it.line.text);
    }
    row.appendChild(a);
    row.appendChild(el("span", "wl-time", relTime(it.at)));
    return row;
  }

  /* Merged feed items for a chip, newest first. All is the social
     feed: wall posts (yours + people you follow), group
     conversations, releases and activity. Tracks draws track posts
     from walls and groups. Discussions stays group conversations. */
  function feedItems(filter) {
    var items = [];
    if (filter === "all" || filter === "tracks") {
      scopedWallPosts().forEach(function (d) {
        if (filter === "tracks" && !trackOf(d)) return;
        items.push({ kind: "post", at: d.createdAt, d: d });
      });
    }
    if (filter === "all" || filter === "tracks" || filter === "discussions") {
      scopedConversations().forEach(function (d) {
        var track = trackOf(d);
        if (filter === "tracks" && !track) return;
        if (filter === "discussions" && state.tag && !hasTag(d, state.tag)) return;
        items.push({ kind: "post", at: d.createdAt, d: d });
      });
    }
    if (filter === "all" || filter === "releases") {
      (state.releases || []).forEach(function (r) {
        items.push({ kind: "release", at: r.at, r: r });
      });
    }
    if (filter === "all") {
      (state.events || []).forEach(function (ev) {
        var line = eventLine(ev);
        if (line) items.push({ kind: "activity", at: ev.created_at, line: line });
      });
    }
    items.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    return items;
  }

  function renderFeedInto(container) {
    container.textContent = "";
    var filter = state.filter;

    /* Project Fork dashboard and the Degrees view swap the whole
       centre — feed and composer out, dashboard in — while the
       profile rail, My Groups and the right rail stay exactly
       where they are. Nothing navigates away from the wall; the
       composer stays in the page (draft intact), just hidden. */
    var centreSwap = !!state.projectForks ||
      !!(state.peopleList && state.peopleList.view === "degrees");
    var composerEl = document.querySelector(".wl-center .wl-composer");
    if (composerEl) composerEl.style.display = centreSwap ? "none" : "";

    if (state.peopleList) {
      container.appendChild(renderPeopleList());
      return;
    }

    if (state.projectForks) {
      container.appendChild(renderProjectForks());
      return;
    }

    if (filter === "discover") {
      container.appendChild(renderDiscover());
      container.appendChild(renderTrending());
      return;
    }

    var titles = {
      all: "The feed",
      tracks: "Tracks",
      releases: "Releases",
      discussions: state.own ? "Discussions" : "Their conversations"
    };
    var sec = section(titles[filter] || "The feed", filter);

    if (!AUTH.signedIn() && filter !== "all") {
      var prompts = {
        tracks: "Sign in to hear tracks posted on walls and in the groups — reading posts needs a sign-in, even the public ones.",
        releases: "Sign in to see releases from the developers you follow.",
        discussions: "Sign in to see what they've been talking about — reading conversations needs a sign-in, even the public ones."
      };
      container.appendChild(signInPrompt(sec, prompts[filter]));
      return;
    }

    if (filter === "discussions" && state.tag) {
      var banner = el("p", "wl-tag-banner");
      banner.appendChild(el("span", null, "Showing #" + state.tag + " "));
      var clear = el("button", "wl-tag-clear", "Show all");
      clear.type = "button";
      clear.addEventListener("click", function () {
        state.tag = null;
        renderFeed();
      });
      banner.appendChild(clear);
      sec.appendChild(banner);
    }

    var loading = (filter !== "releases" && AUTH.signedIn() &&
                    (state.conversations === null || state.wallPosts === null)) ||
                  ((filter === "all" || filter === "releases") && AUTH.signedIn() && state.releases === null && !state.releasesFailed);
    var items = feedItems(filter);

    if (!items.length) {
      if (loading) {
        sec.appendChild(el("p", "wl-empty", "Loading…"));
      } else if (filter === "tracks") {
        sec.appendChild(el("p", "wl-empty", state.own
          ? "No track posts yet. Add a track from the box above — on your wall or in a group — and it plays right here in the feed."
          : "No track posts from them yet."));
      } else if (filter === "releases") {
        sec.appendChild(el("p", "wl-empty", state.releasesFailed
          ? "Releases did not load. Try again later."
          : (state.own
            ? "No recent releases from the developers you follow."
            : "No recent releases from their projects.")));
      } else if (filter === "discussions" && state.tag) {
        sec.appendChild(el("p", "wl-empty", "Nothing tagged #" + state.tag + " yet."));
      } else if (filter === "discussions") {
        sec.appendChild(el("p", "wl-empty", "No conversations in the FIN-DSP groups yet."));
      } else {
        sec.appendChild(el("p", "wl-empty", "Nothing here yet — no public activity to show."));
      }
      container.appendChild(sec);
      if (filter === "all" && !AUTH.signedIn()) {
        container.appendChild(signInPrompt(section("Join in", "join"),
          "Sign in to see wall posts, group conversations, track posts and releases — reading them needs a sign-in, even the public ones."));
      }
      return;
    }

    items.slice(0, 30).forEach(function (it) {
      if (it.kind === "post") sec.appendChild(postItem(it.d));
      else if (it.kind === "release") sec.appendChild(releaseItem(it.r));
      else sec.appendChild(activityItem(it));
    });

    if (filter === "discussions") {
      var open = el("p", "wl-note wl-feed-note");
      open.appendChild(link("/community/", "Open Community to read and reply"));
      sec.appendChild(open);
    }
    container.appendChild(sec);
    if (filter === "all" && !AUTH.signedIn()) {
      container.appendChild(signInPrompt(section("Join in", "join"),
        "Sign in to see wall posts, group conversations, track posts and releases — reading them needs a sign-in, even the public ones."));
    }
  }

  /* Developers to Discover: recent posters across the groups and
     the walls, excluding you and people you already follow. */
  function discoverPeople() {
    var me = AUTH.getUser();
    var seen = {};
    var people = [];
    function consider(d) {
      var login = d.author && d.author.login;
      if (!login) return;
      var key = login.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      if (me && key === me.login.toLowerCase()) return;
      if (state.followingSet[key]) return;
      people.push({
        login: login,
        avatarUrl: d.author.avatarUrl,
        group: d.group || null,
        section: d.group ? sectionLabel(d) : null,
        wall: !!d.wall
      });
    }
    (state.wallPosts || []).forEach(consider);
    (state.conversations || []).forEach(consider);
    return people.slice(0, 8);
  }

  function renderDiscover() {
    var sec = section("Developers to discover", "discover");
    if (!AUTH.signedIn()) {
      return signInPrompt(sec, "Sign in to meet the developers posting in the groups and follow them.");
    }
    if (state.conversations === null && state.wallPosts === null) {
      sec.appendChild(el("p", "wl-empty", "Loading…"));
      return sec;
    }
    var people = discoverPeople();
    if (!people.length) {
      sec.appendChild(el("p", "wl-empty", "No new developers to suggest right now — everyone posting lately is already on your list."));
      return sec;
    }
    people.forEach(function (person) {
      var row = el("div", "wl-person");
      if (person.avatarUrl) {
        var img = el("img", "wl-av");
        img.src = person.avatarUrl;
        img.alt = "";
        img.loading = "lazy";
        img.addEventListener("error", function () { img.remove(); });
        row.appendChild(img);
      }
      var main = el("div", "wl-person-main");
      var nameRow = el("div", "wl-person-name");
      nameRow.appendChild(link("/wall/?u=" + encodeURIComponent(person.login), "@" + person.login));
      main.appendChild(nameRow);
      var meta = el("p", "wl-meta", person.wall
        ? "Posted on their wall"
        : "Posted in " + (person.group ? person.group.name : "Community") +
          (person.section ? " · " + person.section : ""));
      main.appendChild(meta);
      row.appendChild(main);
      var follow = followButton(person.login);
      if (follow) row.appendChild(follow);
      sec.appendChild(row);
    });
    if (state.followHint) sec.appendChild(followHintBlock());
    return sec;
  }

  function renderTrending() {
    var sec = section("Trending topics", "trending");
    if (!AUTH.signedIn()) {
      sec.appendChild(el("p", "wl-empty", "Sign in to see what the groups are tagging."));
      return sec;
    }
    if (state.conversations === null) {
      sec.appendChild(el("p", "wl-empty", "Loading…"));
      return sec;
    }
    var tags = trendingTags();
    if (!tags.length) {
      sec.appendChild(el("p", "wl-empty", "No hashtags in the groups yet. Tag a post like #1bit or #modarchive and it can show up here."));
      return sec;
    }
    tags.forEach(function (t) {
      var row = el("button", "wl-trend");
      row.type = "button";
      row.appendChild(el("span", "wl-trend-tag", "#" + t.tag));
      row.appendChild(el("span", "wl-trend-count",
        t.count + (t.count === 1 ? " conversation" : " conversations")));
      row.addEventListener("click", function () {
        state.tag = t.tag;
        state.filter = "discussions";
        stopPlayback();
        render();
      });
      sec.appendChild(row);
    });
    return sec;
  }

  /* Following / Followers lists: opened from the profile stats,
     shown in place of the feed with a way back. Public lists — they
     load signed out too; Follow buttons need a sign-in. */
  function openPeople(kind) {
    state.projectForks = null;
    state.peopleList = { kind: kind, login: state.username, people: null,
      failed: false, view: "straight", second: null, secondFailed: false,
      zoom: 1, panX: 0, panY: 0 };
    renderFeed();
    if (feedContainer) {
      feedContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    rest("/users/" + encodeURIComponent(state.username) + "/" + kind + "?per_page=100")
      .then(function (list) {
        if (!state.peopleList || state.peopleList.kind !== kind) return;
        state.peopleList.people = Array.isArray(list) ? list : [];
        renderFeed();
      })
      .catch(function () {
        if (!state.peopleList || state.peopleList.kind !== kind) return;
        state.peopleList.failed = true;
        state.peopleList.people = [];
        renderFeed();
      });
  }

  /* Degrees view (CTPENN-styled): 2nd degree is sampled — the
     first few 1st-degree people's own lists, capped — so one
     toggle never spends a pile of GitHub calls. The label on
     the view says exactly what was sampled. */
  var DEGREES_FIRST_CAP = 24;
  var DEGREES_SAMPLE_FROM = 8;
  var DEGREES_SECOND_CAP = 36;

  function loadSecondDegree() {
    var pl = state.peopleList;
    if (!pl || pl.second !== null || !pl.people) return;
    pl.second = "loading";
    var sample = pl.people.slice(0, DEGREES_SAMPLE_FROM);
    var known = {};
    known[pl.login.toLowerCase()] = true;
    pl.people.forEach(function (person) {
      known[person.login.toLowerCase()] = true;
    });
    Promise.all(sample.map(function (person) {
      return rest("/users/" + encodeURIComponent(person.login) + "/" +
                  pl.kind + "?per_page=20")
        .then(function (list) { return { via: person.login, list: list }; })
        .catch(function () { return { via: person.login, list: null }; });
    })).then(function (results) {
      var cur = state.peopleList;
      if (!cur || cur.kind !== pl.kind || cur.login !== pl.login) return;
      var nodes = [];
      var seen = {};
      var anyOk = false;
      results.forEach(function (r) {
        if (!Array.isArray(r.list)) return;
        anyOk = true;
        r.list.forEach(function (person) {
          var key = person.login.toLowerCase();
          if (known[key]) return;
          if (seen[key]) {
            seen[key].via.push(r.via);
            return;
          }
          var node = { login: person.login,
                       avatar_url: person.avatar_url, via: [r.via] };
          seen[key] = node;
          nodes.push(node);
        });
      });
      cur.secondFailed = !anyOk && sample.length > 0;
      cur.second = nodes;
      renderFeed();
    });
  }

  function svgEl(tag, attrs) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      for (var k in attrs) n.setAttribute(k, attrs[k]);
    }
    return n;
  }

  /* One node: avatar disc (degree-coloured ring), label under it,
     whole node a link to that person's wall. A heavier outer
     ring marks people the viewer already follows. */
  function degreeNode(person, x, y, r, cls, label, onSelect) {
    var g = svgEl("g", { "class": "wl-deg-node " + cls });
    var a = svgEl("a", { href: "/wall/?u=" + encodeURIComponent(person.login) });
    if (onSelect) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        onSelect(person, label);
      });
    }
    var title = svgEl("title");
    title.textContent = "@" + person.login + label;
    a.appendChild(title);
    if (isFollowing(person.login)) {
      a.appendChild(svgEl("circle", { cx: x, cy: y, r: r + 3.5,
        "class": "wl-deg-following-ring" }));
    }
    a.appendChild(svgEl("circle", { cx: x, cy: y, r: r,
      "class": "wl-deg-disc" }));
    if (person.avatar_url) {
      var clipId = "wl-deg-clip-" + person.login.replace(/[^A-Za-z0-9-]/g, "");
      var clip = svgEl("clipPath", { id: clipId });
      clip.appendChild(svgEl("circle", { cx: x, cy: y, r: r - 1.5 }));
      a.appendChild(clip);
      a.appendChild(svgEl("image", {
        href: person.avatar_url, x: x - r + 1.5, y: y - r + 1.5,
        width: (r - 1.5) * 2, height: (r - 1.5) * 2,
        "clip-path": "url(#" + clipId + ")", "class": "wl-deg-av"
      }));
    }
    var text = svgEl("text", { x: x, y: y + r + 13,
      "class": "wl-deg-label", "text-anchor": "middle" });
    text.textContent = person.login.length > 16
      ? person.login.slice(0, 15) + "…" : person.login;
    a.appendChild(text);
    g.appendChild(a);
    return g;
  }

  function renderDegrees(pl) {
    var wrap = el("div", "wl-deg-wrap");
    var first = pl.people.slice(0, DEGREES_FIRST_CAP);
    var secondAll = Array.isArray(pl.second) ? pl.second : [];
    var second = secondAll.slice(0, DEGREES_SECOND_CAP);
    var W = 640, H = 540, cx = W / 2, cy = H / 2;
    var r1 = 118, r2 = 212;
    function pos(ring, i, n, radius) {
      var a = (Math.PI * 2 * i) / Math.max(n, 1) - Math.PI / 2 + ring * 0.22;
      return { x: cx + radius * Math.cos(a),
               y: cy + radius * 0.92 * Math.sin(a) };
    }
    var firstPos = first.map(function (person, i) {
      return pos(1, i, first.length, r1);
    });
    var firstIndex = {};
    first.forEach(function (person, i) {
      firstIndex[person.login.toLowerCase()] = i;
    });
    var secondPos = second.map(function (person, i) {
      return pos(2, i, second.length, r2);
    });

    if (typeof pl.panX !== "number") { pl.panX = 0; pl.panY = 0; }
    if (!pl.zoom) pl.zoom = 1;
    var stage = el("div", "wl-deg-stage");
    stage.tabIndex = 0;
    stage.setAttribute("aria-label",
      "Degrees map. Scroll or pinch to zoom, drag to pan, " +
      "plus and minus keys zoom, 0 resets.");
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H,
      "class": "wl-deg-svg", role: "img",
      "aria-label": "Network map: " + pl.login + " at the centre, " +
        first.length + " first-degree and " + second.length +
        " second-degree people around them" });
    /* Everything graph-shaped lives in one viewport group, so zoom
       and pan are a single transform — labels scale with the graph
       and stay readable zoomed in. */
    var view = svgEl("g", { "class": "wl-deg-viewport" });
    svg.appendChild(view);
    /* ring guides + degree labels */
    [[r1, "1st degree"], [r2, "2nd degree"]].forEach(function (ring) {
      view.appendChild(svgEl("ellipse", { cx: cx, cy: cy,
        rx: ring[0], ry: ring[0] * 0.92, "class": "wl-deg-guide" }));
      var t = svgEl("text", { x: cx - ring[0] * 0.72,
        y: cy - ring[0] * 0.92 * 0.72 - 6,
        "class": "wl-deg-ring-label", "text-anchor": "middle" });
      t.textContent = ring[1];
      view.appendChild(t);
    });
    /* links: centre -> 1st, 1st -> 2nd (through whoever connects) */
    firstPos.forEach(function (p) {
      view.appendChild(svgEl("line", { x1: cx, y1: cy, x2: p.x, y2: p.y,
        "class": "wl-deg-edge" }));
    });
    second.forEach(function (person, i) {
      person.via.forEach(function (via) {
        var fi = firstIndex[via.toLowerCase()];
        if (fi === undefined) return;
        view.appendChild(svgEl("line", {
          x1: firstPos[fi].x, y1: firstPos[fi].y,
          x2: secondPos[i].x, y2: secondPos[i].y,
          "class": "wl-deg-edge wl-deg-edge-2" }));
      });
    });
    /* nodes, outer first so inner labels stay readable */
    function selectNode(person, label) {
      pl.selected = { login: person.login,
        avatar_url: person.avatar_url, label: label };
      renderFeed();
    }
    second.forEach(function (person, i) {
      view.appendChild(degreeNode(person, secondPos[i].x, secondPos[i].y, 13,
        "wl-deg-d2",
        " — 2nd degree, through " +
          person.via.map(function (v) { return "@" + v; }).join(", ") +
          (isFollowing(person.login) ? " · you follow them" : ""),
        selectNode));
    });
    first.forEach(function (person, i) {
      view.appendChild(degreeNode(person, firstPos[i].x, firstPos[i].y, 17,
        "wl-deg-d1",
        " — 1st degree" +
          (isFollowing(person.login) ? " · you follow them" : ""),
        selectNode));
    });
    var centre = { login: pl.login,
      avatar_url: state.profile && state.profile.avatar_url };
    view.appendChild(degreeNode(centre, cx, cy, 26, "wl-deg-you",
      state.own ? " — you" : " — centre", selectNode));
    stage.appendChild(svg);
    wrap.appendChild(stage);

    /* Tap a node: follow them right here, or open their wall —
       no need to leave the map to follow. */
    if (pl.selected) {
      var sel = pl.selected;
      var panel = el("div", "wl-deg-panel");
      if (sel.avatar_url) {
        var sav = el("img", "wl-av");
        sav.src = sel.avatar_url;
        sav.alt = "";
        sav.addEventListener("error", function () { sav.remove(); });
        panel.appendChild(sav);
      }
      var selMain = el("div", "wl-person-main");
      var selName = el("div", "wl-person-name");
      selName.appendChild(link("/wall/?u=" + encodeURIComponent(sel.login),
        "@" + sel.login));
      selMain.appendChild(selName);
      selMain.appendChild(el("p", "wl-meta",
        String(sel.label || "").replace(/^ — /, "") ||
        "On this map"));
      panel.appendChild(selMain);
      var selFollow = followButton(sel.login);
      if (selFollow) panel.appendChild(selFollow);
      var openWall = link("/wall/?u=" + encodeURIComponent(sel.login),
        "Open their wall");
      openWall.className = "btn";
      panel.appendChild(openWall);
      var closePanel = el("button", "btn", "Close");
      closePanel.type = "button";
      closePanel.addEventListener("click", function () {
        pl.selected = null;
        renderFeed();
      });
      panel.appendChild(closePanel);
      wrap.appendChild(panel);
      if (state.followHint) wrap.appendChild(followHintBlock());
    }

    var legend = el("p", "wl-deg-legend");
    [["wl-deg-key-you", state.own ? "You" : "@" + pl.login],
     ["wl-deg-key-d1", "1st degree"],
     ["wl-deg-key-d2", "2nd degree"]].forEach(function (pair) {
      var key = el("span", "wl-deg-key");
      key.appendChild(el("span", "wl-deg-dot " + pair[0]));
      key.appendChild(document.createTextNode(pair[1]));
      legend.appendChild(key);
    });
    legend.appendChild(el("span", "wl-deg-key",
      "Heavy ring = you follow them · scroll or pinch to zoom, " +
      "drag to pan, tap a node to follow them or open their wall"));
    wrap.appendChild(legend);

    var notes = [];
    if (pl.people.length > first.length) {
      notes.push("Showing the first " + first.length + " of " +
        pl.people.length + " first-degree people.");
    }
    if (pl.second === "loading") {
      notes.push("Loading 2nd degree…");
    } else if (pl.secondFailed) {
      notes.push("2nd degree did not load — GitHub may be busy. " +
        "The inner ring is complete.");
    } else if (Array.isArray(pl.second)) {
      notes.push("2nd degree sampled from the first " +
        Math.min(DEGREES_SAMPLE_FROM, pl.people.length) +
        " people on this list" +
        (secondAll.length > second.length
          ? ", showing the first " + second.length + " of " +
            secondAll.length + " found" : "") + ".");
    }
    notes.forEach(function (note) {
      wrap.appendChild(el("p", "wl-note wl-deg-note", note));
    });

    /* Zoom / pan, map-style, at every width: wheel zooms centred
       on the cursor, drag pans, two fingers pinch, and the overlay
       controls (+ / readout / − / Reset) are always visible. State
       lives on the people list, so a re-render (2nd degree landing)
       keeps the view; interactions update the transform directly
       instead of re-rendering, so gestures stay smooth. */
    var MIN_ZOOM = 0.5, MAX_ZOOM = 4;
    var controls = el("div", "wl-deg-controls");
    var zoomOutBtn = el("button", "btn wl-deg-zoom-btn", "−");
    zoomOutBtn.type = "button";
    zoomOutBtn.title = "Zoom out";
    zoomOutBtn.setAttribute("aria-label", "Zoom out");
    var readout = el("span", "wl-deg-zoom-readout", "100%");
    readout.setAttribute("aria-live", "off");
    var zoomInBtn = el("button", "btn wl-deg-zoom-btn", "+");
    zoomInBtn.type = "button";
    zoomInBtn.title = "Zoom in";
    zoomInBtn.setAttribute("aria-label", "Zoom in");
    var resetBtn = el("button", "btn wl-deg-zoom-btn wl-deg-reset-btn",
      "Reset");
    resetBtn.type = "button";
    resetBtn.title = "Reset zoom and pan";
    resetBtn.setAttribute("aria-label", "Reset zoom and pan");
    controls.appendChild(zoomOutBtn);
    controls.appendChild(readout);
    controls.appendChild(zoomInBtn);
    controls.appendChild(resetBtn);
    stage.appendChild(controls);

    function clampPan() {
      /* Keep at least a strip of the graph inside the frame. */
      pl.panX = Math.min(W - 80, Math.max(80 - W * pl.zoom, pl.panX));
      pl.panY = Math.min(H - 80, Math.max(80 - H * pl.zoom, pl.panY));
    }
    function applyView() {
      clampPan();
      view.setAttribute("transform",
        "translate(" + pl.panX + " " + pl.panY + ") scale(" + pl.zoom + ")");
      readout.textContent = Math.round(pl.zoom * 100) + "%";
      resetBtn.disabled =
        pl.zoom === 1 && pl.panX === 0 && pl.panY === 0;
    }
    function zoomAt(pt, factor) {
      var next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, pl.zoom * factor));
      if (next === pl.zoom) return;
      var k = next / pl.zoom;
      pl.panX = pt.x - (pt.x - pl.panX) * k;
      pl.panY = pt.y - (pt.y - pl.panY) * k;
      pl.zoom = next;
      applyView();
    }
    function resetView() {
      pl.zoom = 1;
      pl.panX = 0;
      pl.panY = 0;
      applyView();
    }
    function toSvg(clientX, clientY) {
      var r = svg.getBoundingClientRect();
      return { x: (clientX - r.left) * W / r.width,
               y: (clientY - r.top) * H / r.height };
    }
    zoomInBtn.addEventListener("click", function () {
      zoomAt({ x: cx, y: cy }, 1.4);
    });
    zoomOutBtn.addEventListener("click", function () {
      zoomAt({ x: cx, y: cy }, 1 / 1.4);
    });
    resetBtn.addEventListener("click", resetView);
    stage.addEventListener("wheel", function (e) {
      e.preventDefault();
      var step = e.deltaMode === 1 ? 0.05 : 0.0015;
      zoomAt(toSvg(e.clientX, e.clientY), Math.exp(-e.deltaY * step));
    }, { passive: false });
    stage.addEventListener("dblclick", function (e) {
      if (e.target.closest && e.target.closest(".wl-deg-controls")) return;
      zoomAt(toSvg(e.clientX, e.clientY), e.shiftKey ? 1 / 1.6 : 1.6);
    });
    stage.addEventListener("keydown", function (e) {
      if (e.key === "+" || e.key === "=") {
        e.preventDefault(); zoomAt({ x: cx, y: cy }, 1.4);
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault(); zoomAt({ x: cx, y: cy }, 1 / 1.4);
      } else if (e.key === "0") {
        e.preventDefault(); resetView();
      }
    });

    /* Pointer gestures: one pointer drags to pan (a real drag
       suppresses the node click that follows it, a tap still
       follows the node link), two pointers pinch to zoom. */
    var pointers = {};
    var drag = null;
    var pinch = null;
    var suppressClick = false;
    function pointerList() {
      return Object.keys(pointers).map(function (id) { return pointers[id]; });
    }
    function pinchState() {
      var pts = pointerList();
      var dx = pts[0].x - pts[1].x, dy = pts[0].y - pts[1].y;
      return { dist: Math.sqrt(dx * dx + dy * dy),
               midX: (pts[0].x + pts[1].x) / 2,
               midY: (pts[0].y + pts[1].y) / 2 };
    }
    stage.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button > 0) return;
      if (e.target.closest && e.target.closest(".wl-deg-controls")) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      if (pointerList().length === 2) {
        pinch = pinchState();
        drag = null;
        suppressClick = true;
      } else if (pointerList().length === 1) {
        drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY,
                 panX: pl.panX, panY: pl.panY, moved: false };
      }
    });
    stage.addEventListener("pointermove", function (e) {
      if (!pointers[e.pointerId]) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var r = svg.getBoundingClientRect();
      var unit = W / r.width;
      if (pinch && pointerList().length >= 2) {
        var now = pinchState();
        pl.panX += (now.midX - pinch.midX) * unit;
        pl.panY += (now.midY - pinch.midY) * unit;
        if (pinch.dist > 0) {
          zoomAt(toSvg(now.midX, now.midY), now.dist / pinch.dist);
        } else {
          applyView();
        }
        pinch = now;
        return;
      }
      if (!drag || drag.id !== e.pointerId) return;
      var dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
      if (!drag.moved && Math.sqrt(dx * dx + dy * dy) < 5) return;
      drag.moved = true;
      stage.classList.add("wl-deg-grabbing");
      pl.panX = drag.panX + dx * unit;
      pl.panY = drag.panY + dy * unit;
      applyView();
    });
    function endPointer(e) {
      delete pointers[e.pointerId];
      if (pointerList().length < 2) pinch = null;
      if (drag && drag.id === e.pointerId) {
        if (drag.moved) suppressClick = true;
        drag = null;
        stage.classList.remove("wl-deg-grabbing");
      }
      if (suppressClick) {
        setTimeout(function () { suppressClick = false; }, 350);
      }
    }
    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);
    stage.addEventListener("click", function (e) {
      if (!suppressClick) return;
      if (e.target.closest && e.target.closest(".wl-deg-controls")) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    stage.addEventListener("dragstart", function (e) {
      e.preventDefault();
    });
    applyView();
    return wrap;
  }

  function renderPeopleList() {
    var pl = state.peopleList;
    var title = pl.kind === "following"
      ? (state.own ? "People you follow" : "People they follow")
      : (state.own ? "Your followers" : "Their followers");
    var sec = section(title, "people");
    var backRow = el("p", "wl-people-back");
    var back = el("button", "wl-tag-clear", "← Back to the feed");
    back.type = "button";
    back.addEventListener("click", function () {
      state.peopleList = null;
      renderFeed();
    });
    backRow.appendChild(back);
    sec.appendChild(backRow);
    /* Straight | Degrees toggle — the straight list, or the
       CTPENN-styled nodal separation view. */
    var toggle = el("div", "wl-tabs wl-people-toggle");
    [["straight", "Straight"], ["degrees", "Degrees"]].forEach(function (pair) {
      var t = el("button",
        "wl-tab" + (pl.view === pair[0] ? " active" : ""), pair[1]);
      t.type = "button";
      t.setAttribute("data-people-view", pair[0]);
      t.setAttribute("aria-pressed", pl.view === pair[0] ? "true" : "false");
      t.addEventListener("click", function () {
        pl.view = pair[0];
        if (pair[0] === "degrees") loadSecondDegree();
        renderFeed();
      });
      toggle.appendChild(t);
    });
    sec.appendChild(toggle);
    if (pl.people === null) {
      sec.appendChild(el("p", "wl-empty", "Loading…"));
      return sec;
    }
    if (pl.failed) {
      sec.appendChild(el("p", "wl-empty", "That list did not load. Try again later."));
      return sec;
    }
    if (!pl.people.length) {
      sec.appendChild(el("p", "wl-empty", pl.kind === "following"
        ? "Not following anyone yet."
        : "No followers yet."));
      return sec;
    }
    if (pl.view === "degrees") {
      sec.appendChild(renderDegrees(pl));
      return sec;
    }
    var me = AUTH.getUser();
    pl.people.forEach(function (person) {
      var row = el("div", "wl-person");
      if (person.avatar_url) {
        var img = el("img", "wl-av");
        img.src = person.avatar_url;
        img.alt = "";
        img.loading = "lazy";
        img.addEventListener("error", function () { img.remove(); });
        row.appendChild(img);
      }
      var main = el("div", "wl-person-main");
      var nameRow = el("div", "wl-person-name");
      nameRow.appendChild(link("/wall/?u=" + encodeURIComponent(person.login),
        "@" + person.login));
      main.appendChild(nameRow);
      row.appendChild(main);
      var follow = followButton(person.login);
      if (follow) row.appendChild(follow);
      sec.appendChild(row);
    });
    if (pl.people.length >= 100) {
      sec.appendChild(el("p", "wl-note wl-feed-note", "Showing the first 100."));
    }
    if (state.followHint) sec.appendChild(followHintBlock());
    return sec;
  }

  /* Project Fork wall: opened from the Projects stat, shown in
     place of the feed with a way back — the people-list pattern.
     One GraphQL query gets the wall owner's public projects with
     fork parents (the REST list does not carry the parent).
     Forking someone else's project is a REST POST with the
     signed-in token; the existing sign-in permission covers it. */
  var PROJECTS_QUERY = [
    "query($login: String!) {",
    "  user(login: $login) {",
    "    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER,",
    "      orderBy: { field: PUSHED_AT, direction: DESC }) {",
    "      totalCount",
    "      nodes {",
    "        name nameWithOwner description url isFork isArchived",
    "        parent { nameWithOwner url }",
    "        stargazerCount forkCount",
    "        primaryLanguage { name }",
    "        pushedAt updatedAt",
    "        owner { login }",
    "      }",
    "    }",
    "  }",
    "}"
  ].join("\n");

  function newProjectForks() {
    return {
      login: state.username, repos: null, total: null,
      failed: false, error: null, filter: "all",
      confirm: null, forking: {}, forked: {}, forkError: {},
      detail: null /* in-wall project view, see openProject */
    };
  }
  function loadProjectList() {
    AUTH.gql(PROJECTS_QUERY, { login: state.username })
      .then(function (data) {
        var pf = state.projectForks;
        if (!pf || pf.login !== state.username) return;
        var repos = data && data.user && data.user.repositories;
        pf.repos = repos && Array.isArray(repos.nodes) ? repos.nodes : [];
        pf.total = repos && typeof repos.totalCount === "number"
          ? repos.totalCount : pf.repos.length;
        renderFeed();
      })
      .catch(function (err) {
        var pf = state.projectForks;
        if (!pf || pf.login !== state.username) return;
        pf.failed = true;
        pf.error = err && err.message ? err.message : null;
        pf.repos = [];
        renderFeed();
      });
  }
  function openProjects() {
    state.peopleList = null;
    state.projectForks = newProjectForks();
    renderFeed();
    if (feedContainer) {
      feedContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    loadProjectList();
  }
  /* Open a project inside the wall from anywhere — My Work,
     Featured, activity, releases. The list loads behind the
     detail so Back to Project Forks lands on a real list. */
  function openProjectAnywhere(full) {
    if (!full || full.indexOf("/") === -1) return;
    state.peopleList = null;
    if (!state.projectForks) {
      state.projectForks = newProjectForks();
      loadProjectList();
    }
    openProject(full, null);
  }

  function forkProject(repo) {
    var pf = state.projectForks;
    if (!pf || pf.forking[repo.nameWithOwner]) return;
    pf.forking[repo.nameWithOwner] = true;
    delete pf.forkError[repo.nameWithOwner];
    renderFeed();
    AUTH.authFetch(API + "/repos/" + repo.nameWithOwner + "/forks",
      { method: "POST" })
      .then(function (resp) {
        if (resp.status === 202 || resp.status === 201 || resp.ok) {
          return resp.json().catch(function () { return {}; });
        }
        var err = new Error(resp.status === 403
          ? "GitHub is busy right now — wait a minute and try again."
          : "That fork did not go through. Try again.");
        throw err;
      })
      .then(function (body) {
        var pf2 = state.projectForks;
        if (!pf2) return;
        delete pf2.forking[repo.nameWithOwner];
        pf2.confirm = null;
        pf2.forked[repo.nameWithOwner] = (body && body.html_url) ||
          ("https://github.com/" + (AUTH.getUser() || {}).login + "/" + repo.name);
        renderFeed();
      })
      .catch(function (err) {
        var pf2 = state.projectForks;
        if (!pf2) return;
        delete pf2.forking[repo.nameWithOwner];
        pf2.forkError[repo.nameWithOwner] = err && err.expired
          ? "Your sign-in expired. Sign in again and it will work."
          : (err && err.message ? err.message : "That fork did not go through. Try again.");
        renderFeed();
      });
  }

  /* Fork action row, shared by the list cards and the in-wall
     project view. Only on projects that are not the viewer's.
     "Open your fork" stays inside the wall too. */
  function forkActions(r) {
    var pf = state.projectForks;
    var me = AUTH.getUser();
    var mine = me && r.owner && r.owner.login &&
      r.owner.login.toLowerCase() === me.login.toLowerCase();
    if (!AUTH.signedIn() || mine) return null;
    var actions = el("div", "wl-proj-actions");
    if (pf.forked[r.nameWithOwner]) {
      var done = el("span", "wl-proj-forked", "Forked to your account — ");
      var openFork = el("button", "wl-tag-clear", "open your fork");
      openFork.type = "button";
      openFork.addEventListener("click", function () {
        var url = pf.forked[r.nameWithOwner] || "";
        var full = url.replace(/^https:\/\/github\.com\//, "");
        openProject(full.indexOf("/") !== -1 ? full
          : (me.login + "/" + r.name), null);
      });
      done.appendChild(openFork);
      actions.appendChild(done);
    } else if (pf.forking[r.nameWithOwner]) {
      var busy = el("button", "btn wl-proj-fork", "Forking…");
      busy.type = "button";
      busy.disabled = true;
      actions.appendChild(busy);
    } else if (pf.confirm === r.nameWithOwner) {
      actions.appendChild(el("span", "wl-proj-confirm-q",
        "Fork " + r.name + " to your account?"));
      var yes = el("button", "btn btn-primary wl-proj-fork", "Confirm fork");
      yes.type = "button";
      yes.addEventListener("click", function () { forkProject(r); });
      actions.appendChild(yes);
      var no = el("button", "btn", "Cancel");
      no.type = "button";
      no.addEventListener("click", function () {
        pf.confirm = null;
        renderFeed();
      });
      actions.appendChild(no);
    } else {
      var forkBtn = el("button", "btn wl-proj-fork", "Fork");
      forkBtn.type = "button";
      forkBtn.title = "Fork " + r.nameWithOwner + " to your account";
      forkBtn.addEventListener("click", function () {
        pf.confirm = r.nameWithOwner;
        renderFeed();
      });
      actions.appendChild(forkBtn);
    }
    if (pf.forkError[r.nameWithOwner]) {
      var wrap = el("div", null);
      wrap.appendChild(actions);
      wrap.appendChild(el("p", "wl-meta wl-proj-error",
        pf.forkError[r.nameWithOwner]));
      return wrap;
    }
    return actions;
  }

  function renderProjectForks() {
    var pf = state.projectForks;
    if (pf.detail) return renderProjectDetail();
    var title = state.own ? "Project Forks" : "@" + pf.login + "'s projects";
    var sec = section(title, "projects");
    var backRow = el("p", "wl-people-back");
    var back = el("button", "wl-tag-clear", "← Back to the feed");
    back.type = "button";
    back.addEventListener("click", function () {
      state.projectForks = null;
      renderFeed();
    });
    backRow.appendChild(back);
    sec.appendChild(backRow);
    if (pf.repos === null) {
      sec.appendChild(el("p", "wl-empty", "Loading projects…"));
      return sec;
    }
    if (pf.failed) {
      sec.appendChild(el("p", "wl-empty",
        pf.error || "Projects did not load. Try again later."));
      return sec;
    }
    var forks = pf.repos.filter(function (r) { return r.isFork; });
    var originals = pf.repos.filter(function (r) { return !r.isFork; });
    var total = pf.total === null ? pf.repos.length : pf.total;
    var summary = total + (total === 1 ? " project" : " projects") +
      " · " + originals.length + (originals.length === 1 ? " original" : " originals") +
      " · " + forks.length + (forks.length === 1 ? " fork" : " forks");
    if (pf.repos.length < total) {
      summary += " — showing the " + pf.repos.length + " most recently updated";
    }
    sec.appendChild(el("p", "wl-proj-summary", summary));
    if (!pf.repos.length) {
      sec.appendChild(el("p", "wl-empty", state.own
        ? "No public projects yet. Fork a project you like and it lands here."
        : "No public projects to show yet."));
      return sec;
    }
    var chips = el("div", "wl-tabs wl-proj-filters");
    [["all", "All", pf.repos.length],
     ["originals", "Originals", originals.length],
     ["forks", "Forks", forks.length]].forEach(function (pair) {
      var t = el("button", "wl-tab" + (pf.filter === pair[0] ? " active" : ""),
        pair[1] + " " + pair[2]);
      t.type = "button";
      t.setAttribute("data-proj-filter", pair[0]);
      t.setAttribute("aria-pressed", pf.filter === pair[0] ? "true" : "false");
      t.addEventListener("click", function () {
        pf.filter = pair[0];
        renderFeed();
      });
      chips.appendChild(t);
    });
    sec.appendChild(chips);
    var shown = pf.filter === "forks" ? forks
      : pf.filter === "originals" ? originals : pf.repos;
    if (!shown.length) {
      sec.appendChild(el("p", "wl-empty", pf.filter === "forks"
        ? "No forks here yet."
        : "No original projects here yet."));
      return sec;
    }
    shown.forEach(function (r) {
      var item = el("div", "wl-repo wl-proj");
      var head = el("div", "wl-proj-head");
      var badge = el("span", "wl-proj-badge" + (r.isFork ? " is-fork" : ""),
        r.isFork ? "Fork" : "Original");
      head.appendChild(badge);
      var nameLink = el("button", "wl-repo-name wl-proj-open",
        r.nameWithOwner);
      nameLink.type = "button";
      nameLink.title = "Open " + r.nameWithOwner + " here on the wall";
      nameLink.addEventListener("click", function () {
        openProject(r.nameWithOwner, r);
      });
      head.appendChild(nameLink);
      item.appendChild(head);
      if (r.isFork && r.parent) {
        var from = el("p", "wl-meta wl-proj-from");
        from.appendChild(document.createTextNode("Forked from "));
        var parentBtn = el("button", "wl-tag-clear wl-proj-parent",
          r.parent.nameWithOwner);
        parentBtn.type = "button";
        parentBtn.addEventListener("click", function () {
          openProject(r.parent.nameWithOwner, null);
        });
        from.appendChild(parentBtn);
        item.appendChild(from);
      }
      if (r.description) {
        item.appendChild(el("p", "wl-repo-desc", esc(r.description)));
      }
      var meta = [];
      if (r.primaryLanguage && r.primaryLanguage.name) meta.push(r.primaryLanguage.name);
      meta.push("★ " + (r.stargazerCount || 0));
      meta.push((r.forkCount || 0) + ((r.forkCount || 0) === 1 ? " fork" : " forks"));
      if (r.isArchived) meta.push("Archived");
      meta.push("Updated " + relTime(r.updatedAt || r.pushedAt));
      item.appendChild(el("p", "wl-meta", meta.join(" · ")));
      var actions = forkActions(r);
      if (actions) item.appendChild(actions);
      /* Whole card opens the project inside the wall; buttons and
         links inside keep their own behaviour. */
      item.addEventListener("click", function (ev) {
        if (ev.target.closest && ev.target.closest("button, a")) return;
        openProject(r.nameWithOwner, r);
      });
      sec.appendChild(item);
    });
    return sec;
  }

  /* ---------------- in-wall project view ----------------
     Clicking a project stays on the wall: the centre swaps to the
     project (details, README, recent commits, latest releases,
     contributors), the rails stay, and Back returns to the
     Project Forks list. Data is GitHub's API with the signed-in
     token. The README is rendered by GitHub's markdown endpoint,
     then sanitised here before it touches the page — a README is
     other people's HTML and never goes in raw. */
  function repoPath(full) {
    return full.split("/").map(encodeURIComponent).join("/");
  }

  function openProject(full, seed) {
    var pf = state.projectForks;
    if (!pf || !full || full.indexOf("/") === -1) return;
    pf.detail = {
      full: full, seed: seed || null, repo: null,
      readmeHtml: undefined, readmeText: null, readmeFailed: false,
      commits: null, releases: null, contributors: null,
      failed: false, error: null
    };
    renderFeed();
    if (feedContainer) {
      feedContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    loadProjectDetail(full);
  }

  function detailCurrent(full) {
    var pf = state.projectForks;
    return pf && pf.detail && pf.detail.full === full ? pf.detail : null;
  }

  function decodeBase64Utf8(b64) {
    var bin = window.atob(String(b64 || "").replace(/\s/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (window.TextDecoder) return new TextDecoder("utf-8").decode(bytes);
    return decodeURIComponent(escape(bin));
  }

  function loadProjectDetail(full) {
    var base = "/repos/" + repoPath(full);
    var repoP = rest(base);
    var readmeP = AUTH.authFetch(API + base + "/readme").then(function (resp) {
      if (resp.status === 404) return null; /* no README — say so plainly */
      if (!resp.ok) throw new Error("readme");
      return resp.json();
    }).then(function (data) {
      if (!data) return { html: null, text: null };
      var md = "";
      try { md = decodeBase64Utf8(data.content); } catch (e) { md = ""; }
      if (!md) return { html: null, text: null };
      var dir = "";
      if (data.path && data.path.indexOf("/") !== -1) {
        dir = data.path.slice(0, data.path.lastIndexOf("/") + 1);
      }
      return AUTH.authFetch(API + "/markdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: md, mode: "gfm", context: full })
      }).then(function (resp) {
        if (!resp.ok) throw new Error("markdown");
        return resp.text();
      }).then(function (html) {
        return { html: html, text: md, dir: dir };
      }).catch(function () {
        /* Rendering failed — the words still show, as plain text. */
        return { html: null, text: md, dir: dir };
      });
    }).catch(function () {
      return { html: null, text: null, failed: true };
    });
    var commitsP = rest(base + "/commits?per_page=8")
      .then(function (l) { return Array.isArray(l) ? l : []; })
      .catch(function () { return "failed"; });
    var releasesP = rest(base + "/releases?per_page=5")
      .then(function (l) {
        return (Array.isArray(l) ? l : []).filter(function (r) {
          return r && !r.draft;
        });
      })
      .catch(function () { return "failed"; });
    var contributorsP = rest(base + "/contributors?per_page=24")
      .then(function (l) { return Array.isArray(l) ? l : []; })
      .catch(function () { return "failed"; });

    repoP.then(function (repo) {
      return Promise.all([readmeP, commitsP, releasesP, contributorsP])
        .then(function (parts) {
          var d = detailCurrent(full);
          if (!d) return;
          d.repo = repo;
          d.readmeHtml = parts[0].html;
          d.readmeText = parts[0].text;
          d.readmeDir = parts[0].dir || "";
          d.readmeFailed = !!parts[0].failed;
          d.commits = parts[1];
          d.releases = parts[2];
          d.contributors = parts[3];
          renderFeed();
        });
    }).catch(function (err) {
      var d = detailCurrent(full);
      if (!d) return;
      d.failed = true;
      d.error = err && err.expired
        ? "Your sign-in expired. Sign in again and it will work."
        : (err && err.message ? err.message
           : "This project did not load. Try again later.");
      renderFeed();
    });
  }

  /* README HTML sanitiser: allowlist of tags and attributes,
     everything else unwrapped or dropped, URLs checked and
     relative ones resolved against the project (images to the
     raw file, links to the file page). */
  var README_TAGS = {
    P: 1, BR: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1,
    UL: 1, OL: 1, LI: 1, BLOCKQUOTE: 1, PRE: 1, CODE: 1, EM: 1,
    STRONG: 1, DEL: 1, A: 1, IMG: 1, TABLE: 1, THEAD: 1, TBODY: 1,
    TR: 1, TH: 1, TD: 1, HR: 1, DIV: 1, SPAN: 1, DETAILS: 1,
    SUMMARY: 1, SUP: 1, SUB: 1, KBD: 1
  };
  var README_DROP = {
    SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, FORM: 1,
    INPUT: 1, BUTTON: 1, SVG: 1, MATH: 1, LINK: 1, META: 1,
    TITLE: 1, VIDEO: 1, AUDIO: 1, SOURCE: 1, CANVAS: 1
  };

  function resolveReadmeUrl(url, isImg, full, branch, dir) {
    var u = String(url || "").trim();
    if (!u) return null;
    if (u.charAt(0) === "#") return isImg ? null : u;
    if (/^mailto:/i.test(u)) return isImg ? null : u;
    if (/^https?:\/\//i.test(u)) return u;
    if (u.indexOf("//") === 0) return "https:" + u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return null; /* javascript:, data:, … */
    try {
      var baseUrl = isImg
        ? "https://raw.githubusercontent.com/" + full + "/" + branch + "/" + dir
        : "https://github.com/" + full + "/blob/" + branch + "/" + dir;
      if (u.charAt(0) === "/") {
        return (isImg ? "https://raw.githubusercontent.com"
                      : "https://github.com") + u;
      }
      return new URL(u, baseUrl).href;
    } catch (e) {
      return null;
    }
  }

  function sanitizeReadme(html, full, branch, dir) {
    var doc = new DOMParser().parseFromString(
      "<div>" + String(html || "") + "</div>", "text/html");
    var root = doc.body.firstChild;
    function clean(node) {
      var kids = Array.prototype.slice.call(node.childNodes);
      kids.forEach(function (child) {
        if (child.nodeType === 8) { child.remove(); return; }
        if (child.nodeType !== 1) return;
        var tag = child.tagName;
        if (README_DROP[tag]) { child.remove(); return; }
        if (!README_TAGS[tag]) {
          clean(child);
          while (child.firstChild) {
            node.insertBefore(child.firstChild, child);
          }
          child.remove();
          return;
        }
        /* GitHub's heading anchor links carry an SVG we drop; the
           empty link goes with it. */
        if (tag === "A" && (child.getAttribute("class") || "")
              .indexOf("anchor") !== -1) {
          child.remove();
          return;
        }
        var keep = {};
        if (tag === "A") {
          var href = resolveReadmeUrl(child.getAttribute("href"),
            false, full, branch, dir);
          if (href) keep.href = href;
          if (child.getAttribute("title")) keep.title = child.getAttribute("title");
        } else if (tag === "IMG") {
          var src = resolveReadmeUrl(child.getAttribute("src"),
            true, full, branch, dir);
          if (!src) { child.remove(); return; }
          keep.src = src;
          keep.alt = child.getAttribute("alt") || "";
          if (child.getAttribute("title")) keep.title = child.getAttribute("title");
          keep.loading = "lazy";
          keep.referrerpolicy = "no-referrer";
        } else if (tag === "TD" || tag === "TH") {
          var align = child.getAttribute("align");
          if (align && /^(left|center|right)$/.test(align)) keep.align = align;
        } else if (tag === "CODE") {
          var cls = (child.getAttribute("class") || "").split(/\s+/)
            .filter(function (c) { return /^language-[a-z0-9-]+$/i.test(c); })
            .join(" ");
          if (cls) keep["class"] = cls;
        }
        Array.prototype.slice.call(child.attributes).forEach(function (a) {
          child.removeAttribute(a.name);
        });
        Object.keys(keep).forEach(function (k) {
          child.setAttribute(k, keep[k]);
        });
        if (tag === "A" && keep.href && /^https?:\/\//i.test(keep.href)) {
          child.setAttribute("target", "_blank");
          child.setAttribute("rel", "noopener");
        }
        clean(child);
      });
    }
    clean(root);
    var out = el("div", "wl-readme");
    while (root.firstChild) out.appendChild(root.firstChild);
    return out;
  }

  function projMetaItem(label, value) {
    var item = el("div", "wl-proj-meta-item");
    item.appendChild(el("span", "wl-proj-meta-label", label));
    if (typeof value === "string") {
      item.appendChild(el("span", "wl-proj-meta-value", value));
    } else {
      item.appendChild(value);
    }
    return item;
  }

  function renderProjectDetail() {
    var pf = state.projectForks;
    var d = pf.detail;
    var sec = section("Project", "project");
    var backRow = el("p", "wl-people-back");
    var back = el("button", "wl-tag-clear", "← Back to Project Forks");
    back.type = "button";
    back.addEventListener("click", function () {
      pf.detail = null;
      renderFeed();
    });
    backRow.appendChild(back);
    sec.appendChild(backRow);

    if (d.failed) {
      sec.appendChild(el("p", "wl-empty",
        d.error || "This project did not load. Try again later."));
      return sec;
    }
    if (!d.repo) {
      var seedName = d.seed ? d.seed.nameWithOwner : d.full;
      sec.appendChild(el("p", "wl-proj-summary", seedName));
      sec.appendChild(el("p", "wl-empty", "Loading project…"));
      return sec;
    }

    var repo = d.repo;
    var full = repo.full_name || d.full;
    var ownerLogin = repo.owner && repo.owner.login
      ? repo.owner.login : full.split("/")[0];
    var branch = repo.default_branch || "main";

    var head = el("div", "wl-repo wl-proj-detail-head");
    var titleRow = el("div", "wl-proj-head");
    titleRow.appendChild(el("span",
      "wl-proj-badge" + (repo.fork ? " is-fork" : ""),
      repo.fork ? "Fork" : "Original"));
    if (repo.archived) {
      titleRow.appendChild(el("span", "wl-proj-badge", "Archived"));
    }
    titleRow.appendChild(el("span", "wl-proj-detail-name", full));
    head.appendChild(titleRow);
    if (repo.fork && repo.parent) {
      var from = el("p", "wl-meta wl-proj-from");
      from.appendChild(document.createTextNode("Forked from "));
      var parentBtn = el("button", "wl-tag-clear wl-proj-parent",
        repo.parent.full_name);
      parentBtn.type = "button";
      parentBtn.addEventListener("click", function () {
        openProject(repo.parent.full_name, null);
      });
      from.appendChild(parentBtn);
      head.appendChild(from);
    }
    if (repo.description) {
      head.appendChild(el("p", "wl-repo-desc", esc(repo.description)));
    }
    if (repo.homepage) {
      var home = el("p", "wl-meta");
      home.appendChild(document.createTextNode("Website: "));
      home.appendChild(link(repo.homepage, repo.homepage, true));
      head.appendChild(home);
    }

    var grid = el("div", "wl-proj-meta-grid");
    var ownerVal = el("span", "wl-proj-meta-value");
    ownerVal.appendChild(link("/wall/?u=" + encodeURIComponent(ownerLogin),
      "@" + ownerLogin));
    grid.appendChild(projMetaItem("Owner", ownerVal));
    if (repo.language) {
      grid.appendChild(projMetaItem("Language", repo.language));
    }
    grid.appendChild(projMetaItem("Stars",
      "★ " + (repo.stargazers_count || 0)));
    grid.appendChild(projMetaItem("Forks", String(repo.forks_count || 0)));
    grid.appendChild(projMetaItem("Watching",
      String(repo.subscribers_count !== undefined
        ? repo.subscribers_count : (repo.watchers_count || 0))));
    grid.appendChild(projMetaItem("Open issues",
      String(repo.open_issues_count || 0)));
    grid.appendChild(projMetaItem("License",
      repo.license && (repo.license.spdx_id || repo.license.name)
        ? (repo.license.spdx_id && repo.license.spdx_id !== "NOASSERTION"
           ? repo.license.spdx_id : repo.license.name)
        : "None stated"));
    if (repo.created_at) {
      grid.appendChild(projMetaItem("Created", fmtDate(repo.created_at)));
    }
    grid.appendChild(projMetaItem("Updated",
      relTime(repo.pushed_at || repo.updated_at)));
    head.appendChild(grid);

    if (repo.topics && repo.topics.length) {
      var topics = el("div", "wl-proj-topics");
      repo.topics.forEach(function (t) {
        topics.appendChild(el("span", "wl-proj-topic", t));
      });
      head.appendChild(topics);
    }

    var actions = forkActions({
      name: repo.name, nameWithOwner: full,
      owner: { login: ownerLogin }
    });
    var actionRow = el("div", "wl-proj-detail-actions");
    var ownerFollow = followButton(ownerLogin);
    if (ownerFollow) actionRow.appendChild(ownerFollow);
    if (actions) actionRow.appendChild(actions);
    var gh = link(repo.html_url || ("https://github.com/" + full),
      "Open on GitHub", true);
    gh.className = "wl-proj-gh-link";
    actionRow.appendChild(gh);
    head.appendChild(actionRow);
    sec.appendChild(head);

    /* README */
    var readmeSec = el("div", "wl-proj-block");
    readmeSec.appendChild(el("h4", "wl-proj-block-h", "README"));
    if (d.readmeHtml) {
      readmeSec.appendChild(sanitizeReadme(
        d.readmeHtml, full, branch, d.readmeDir || ""));
    } else if (d.readmeText) {
      var pre = el("pre", "wl-readme-plain", d.readmeText);
      readmeSec.appendChild(pre);
    } else {
      readmeSec.appendChild(el("p", "wl-meta", d.readmeFailed
        ? "The README did not load. Try again later."
        : "This project has no README yet."));
    }
    sec.appendChild(readmeSec);

    /* Recent commits */
    var commitsSec = el("div", "wl-proj-block");
    commitsSec.appendChild(el("h4", "wl-proj-block-h", "Recent commits"));
    if (d.commits === "failed") {
      commitsSec.appendChild(el("p", "wl-meta",
        "Recent commits did not load. Try again later."));
    } else if (!d.commits || !d.commits.length) {
      commitsSec.appendChild(el("p", "wl-meta", "No commits to show yet."));
    } else {
      d.commits.forEach(function (c) {
        var row = el("div", "wl-proj-commit");
        var msg = c.commit && c.commit.message
          ? c.commit.message.split("\n")[0] : "(no message)";
        row.appendChild(el("span", "wl-proj-commit-msg", msg));
        var who = c.author && c.author.login
          ? "@" + c.author.login
          : (c.commit && c.commit.author ? c.commit.author.name : "");
        var when = c.commit && c.commit.author
          ? relTime(c.commit.author.date) : "";
        var sha = c.sha ? c.sha.slice(0, 7) : "";
        row.appendChild(el("span", "wl-meta wl-proj-commit-meta",
          [who, when, sha].filter(Boolean).join(" · ")));
        commitsSec.appendChild(row);
      });
    }
    sec.appendChild(commitsSec);

    /* Latest releases */
    var relSec = el("div", "wl-proj-block");
    relSec.appendChild(el("h4", "wl-proj-block-h", "Latest releases"));
    if (d.releases === "failed") {
      relSec.appendChild(el("p", "wl-meta",
        "Releases did not load. Try again later."));
    } else if (!d.releases || !d.releases.length) {
      relSec.appendChild(el("p", "wl-meta", "No releases yet."));
    } else {
      d.releases.forEach(function (r) {
        var row = el("div", "wl-proj-release");
        row.appendChild(el("span", "wl-proj-release-name",
          r.name || r.tag_name || "Release"));
        if (r.tag_name && r.name && r.tag_name !== r.name) {
          row.appendChild(el("span", "wl-proj-badge", r.tag_name));
        }
        if (r.prerelease) {
          row.appendChild(el("span", "wl-proj-badge", "Pre-release"));
        }
        if (r.published_at) {
          row.appendChild(el("span", "wl-meta", relTime(r.published_at)));
        }
        relSec.appendChild(row);
      });
    }
    sec.appendChild(relSec);

    /* Contributors */
    var contribSec = el("div", "wl-proj-block");
    contribSec.appendChild(el("h4", "wl-proj-block-h", "Contributors"));
    if (d.contributors === "failed") {
      contribSec.appendChild(el("p", "wl-meta",
        "Contributors did not load. Try again later."));
    } else if (!d.contributors || !d.contributors.length) {
      contribSec.appendChild(el("p", "wl-meta", "No contributors to show yet."));
    } else {
      var people = el("div", "wl-proj-contributors");
      d.contributors.forEach(function (person) {
        if (!person.login) return;
        var a = link("/wall/?u=" + encodeURIComponent(person.login), "");
        a.className = "wl-proj-contributor";
        a.title = "@" + person.login +
          (person.contributions
            ? " · " + person.contributions +
              (person.contributions === 1 ? " commit" : " commits")
            : "");
        if (person.avatar_url) {
          var img = el("img", "wl-av");
          img.src = person.avatar_url;
          img.alt = "";
          img.loading = "lazy";
          img.addEventListener("error", function () { img.remove(); });
          a.appendChild(img);
        }
        a.appendChild(el("span", null, "@" + person.login));
        var wrap = el("span", "wl-proj-contributor-wrap");
        wrap.appendChild(a);
        var cfb2 = followButton(person.login, "wl-follow-sm");
        if (cfb2) wrap.appendChild(cfb2);
        people.appendChild(wrap);
      });
      contribSec.appendChild(people);
    }
    sec.appendChild(contribSec);
    return sec;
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
      loadConversations(),
      loadWallPosts(),
      loadFollowing().then(loadReleases)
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
      state.conversations = merged;
    });
  }

  /* Wall posts: the newest 50 in the wall repo's "Wall" category,
     cached in sessionStorage for a minute (posting clears the
     cache). Scoping happens at render. If the category is not open
     yet, the wall simply has no posts — never a blank page. */
  var WALL_POSTS_CACHE_MS = 60 * 1000;
  function loadWallPosts() {
    if (!AUTH.signedIn()) return Promise.resolve();
    try {
      var cached = JSON.parse(window.sessionStorage.getItem("findsp-wall-posts") || "null");
      if (cached && cached.at && Date.now() - cached.at < WALL_POSTS_CACHE_MS &&
          Array.isArray(cached.items)) {
        state.wallPosts = cached.items;
        return Promise.resolve();
      }
    } catch (e) { /* cache unavailable: fetch fresh */ }
    return bootstrapWall().then(function (room) {
      var cat = room.categories
        ? room.categories[wallCategoryName().toLowerCase()] : null;
      if (!cat) return [];
      return AUTH.gql(WALL_POSTS_QUERY, {
        owner: CFG.org, name: wallRepo(), categoryId: cat.id
      }).then(function (data) {
        var repo = data && data.repository;
        return repo ? (repo.discussions.nodes || []) : [];
      });
    }).then(function (nodes) {
      nodes.forEach(function (d) {
        d.wall = true;
        d.group = null;
        d.created_at = d.createdAt;
      });
      state.wallPosts = nodes;
      try {
        window.sessionStorage.setItem("findsp-wall-posts",
          JSON.stringify({ at: Date.now(), items: nodes }));
      } catch (e) { /* ignore */ }
    }).catch(function () {
      state.wallPosts = [];
    });
  }

  /* Who the viewer follows — for Discover exclusions and the
     Releases fan-out. Reading the public following list needs no
     extra permission; if it fails, Discover just suggests more. */
  function loadFollowing() {
    if (!AUTH.signedIn()) return Promise.resolve();
    return rest("/user/following?per_page=100").then(function (list) {
      state.following = (Array.isArray(list) ? list : []).map(function (u) { return u.login; });
      state.followingSet = {};
      state.following.forEach(function (login) {
        state.followingSet[login.toLowerCase()] = true;
      });
    }).catch(function () {
      state.following = [];
      state.followingSet = {};
    });
  }

  /* Releases: recent releases from developers the viewer follows
     (own wall) or from the wall owner's own projects (their wall).
     One aliased GraphQL query for a capped sample of people, cached
     in sessionStorage for 10 minutes — the following list can be
     long and the wall must stay light. */
  var RELEASES_SAMPLE = 12;
  var RELEASES_CACHE_MS = 10 * 60 * 1000;

  function releasesQuery(logins) {
    var parts = logins.map(function (login, i) {
      return "u" + i + ": user(login: \"" + login + "\") { login " +
        "repositories(first: 4, orderBy: { field: PUSHED_AT, direction: DESC }, ownerAffiliations: OWNER) { " +
        "nodes { nameWithOwner releases(first: 2, orderBy: { field: CREATED_AT, direction: DESC }) { " +
        "nodes { name tagName publishedAt url isDraft } } } } }";
    });
    return "query { " + parts.join("\n") + " }";
  }

  function loadReleases() {
    if (!AUTH.signedIn()) return Promise.resolve();
    var logins;
    if (state.own) {
      logins = (state.following || []).slice(0, RELEASES_SAMPLE);
    } else {
      logins = state.username ? [state.username] : [];
    }
    /* GitHub logins are letters, digits and hyphens — anything else
       never goes into the query. */
    logins = logins.filter(function (l) { return /^[A-Za-z0-9-]+$/.test(l); });
    if (!logins.length) {
      state.releases = [];
      return Promise.resolve();
    }
    var cacheKey = "findsp-wall-releases-" + (state.own ? "me" : state.username);
    try {
      var cached = JSON.parse(window.sessionStorage.getItem(cacheKey) || "null");
      if (cached && cached.at && Date.now() - cached.at < RELEASES_CACHE_MS &&
          Array.isArray(cached.items)) {
        state.releases = cached.items;
        return Promise.resolve();
      }
    } catch (e) { /* cache unavailable: fetch fresh */ }
    return AUTH.gql(releasesQuery(logins)).then(function (data) {
      var items = [];
      logins.forEach(function (login, i) {
        var user = data && data["u" + i];
        if (!user || !user.repositories) return;
        (user.repositories.nodes || []).forEach(function (repo) {
          if (!repo || !repo.releases) return;
          (repo.releases.nodes || []).forEach(function (rel) {
            if (!rel || rel.isDraft || !rel.publishedAt) return;
            items.push({
              repoFull: repo.nameWithOwner,
              owner: user.login || login,
              name: rel.name || "",
              tag: rel.tagName || "",
              at: rel.publishedAt,
              url: rel.url
            });
          });
        });
      });
      items.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
      state.releases = items.slice(0, 20);
      try {
        window.sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), items: state.releases }));
      } catch (e) { /* ignore */ }
    }).catch(function () {
      state.releases = [];
      state.releasesFailed = true;
    });
  }

  /* Featured FIN-DSP Project: /projects.json, day-based pick —
     exactly featured.js's rule, so wall and sidebar agree. */
  function loadFeatured() {
    return fetch("/projects.json").then(function (resp) {
      if (!resp.ok) throw new Error("projects");
      return resp.json();
    }).then(function (data) {
      var arr = Array.isArray(data) ? data : (data.projects || data.items || []);
      if (!arr.length) throw new Error("empty");
      var days = Math.floor(Date.now() / 86400000);
      var p = arr[days % arr.length];
      if (!p || !(p.title || p.name) || !p.url) throw new Error("shape");
      state.featured = p;
    }).catch(function () {
      state.featuredFailed = true;
    });
  }

  /* ---------------- render ---------------- */
  var feedContainer = null;
  function renderFeed() {
    if (feedContainer) renderFeedInto(feedContainer);
  }

  /* The gate: signed out, the wall is a sign-in screen and
     nothing else — no member content in the page, and boot()
     makes no content calls until signed in. */
  function renderGate() {
    app.textContent = "";
    feedContainer = null;
    var gate = el("section", "wl-card wl-gate");
    var pad = el("div", "wl-card-pad");
    pad.appendChild(el("div", "wl-gate-kick", "FIN-DSP · Inside"));
    pad.appendChild(el("h1", "wl-wall-h", "Members inside"));
    pad.appendChild(el("p", "wl-lede",
      "This is the inside of FIN-DSP. Sign in with GitHub to come in."));
    pad.appendChild(el("p", "wl-note",
      "Your wall, other members' walls, and who follows who live in here. " +
      "One GitHub account is all it takes — no new account, no new password."));
    var btn = el("button", "btn btn-primary", "Sign in with GitHub");
    btn.type = "button";
    btn.setAttribute("data-action", "login");
    btn.addEventListener("click", function () { AUTH.startLogin(); });
    pad.appendChild(btn);
    var out = el("p", "wl-note wl-gate-out");
    out.appendChild(document.createTextNode("Just looking? The forums are open to read — "));
    out.appendChild(link("/community/", "browse the portals"));
    out.appendChild(document.createTextNode("."));
    pad.appendChild(out);
    gate.appendChild(pad);
    app.appendChild(gate);
  }

  function render() {
    resolveUsername();
    stopPlayback();
    if (!AUTH.signedIn()) { renderGate(); return; }
    app.textContent = "";
    feedContainer = null;

    /* Signed in but no username resolved (should not happen). */
    if (!state.username) {
      var featured = renderFeaturedCard();
      if (featured) app.appendChild(featured);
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

    /* Left: who this is, their groups, their work. */
    var left = el("div", "wl-col wl-left");
    left.appendChild(renderProfileCard());
    left.appendChild(renderGroupsCard());
    left.appendChild(renderWorkCard());
    grid.appendChild(left);

    /* Centre: the wall head with filter chips, the composer,
       then the feed. */
    var center = el("main", "wl-col wl-center");
    var head = el("section", "wl-card");
    var headPad = el("div", "wl-card-pad");
    headPad.appendChild(el("h1", "wl-wall-h", state.own ? "My Wall" : "@" + state.username + "'s wall"));
    headPad.appendChild(el("p", "wl-lede",
      state.own
        ? "Posts from you and the developers you follow, your groups, releases and activity — drawn like a social feed instead of a repository list."
        : "Their wall posts, conversations, work and activity on FIN-DSP — drawn from GitHub, like a social feed instead of a repository list."));
    head.appendChild(headPad);
    var chips = el("div", "wl-tabs wl-chips");
    [["all", "All"], ["tracks", "Tracks"], ["releases", "Releases"],
     ["discussions", "Discussions"], ["discover", "Discover"]].forEach(function (pair) {
      var t = el("button", "wl-tab" + (state.filter === pair[0] ? " active" : ""), pair[1]);
      t.type = "button";
      t.setAttribute("data-filter", pair[0]);
      t.setAttribute("aria-pressed", state.filter === pair[0] ? "true" : "false");
      t.addEventListener("click", function () {
        state.peopleList = null;
        state.projectForks = null;
        if (state.filter === pair[0]) { renderFeed(); return; }
        state.filter = pair[0];
        if (pair[0] !== "discussions") state.tag = null;
        stopPlayback(); /* leaving the view stops the track */
        chips.querySelectorAll(".wl-tab").forEach(function (c) {
          var on = c.getAttribute("data-filter") === state.filter;
          c.classList.toggle("active", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        renderFeed();
      });
      chips.appendChild(t);
    });
    head.appendChild(chips);
    center.appendChild(head);
    if (state.own) center.appendChild(renderComposer());
    feedContainer = el("div", "wl-feed");
    center.appendChild(feedContainer);
    renderFeedInto(feedContainer);
    grid.appendChild(center);

    /* Right: Featured FIN-DSP Project on top, then the year in
       blocks + how it works. */
    var right = el("div", "wl-col wl-right");
    var featuredCard = renderFeaturedCard();
    if (featuredCard) right.appendChild(featuredCard);
    right.appendChild(renderCalendarCard());
    right.appendChild(renderHowCard());
    grid.appendChild(right);

    app.appendChild(grid);
  }

  function boot() {
    resolveUsername();
    render();
    /* Signed out: gate only. No content calls until signed in. */
    if (!AUTH.signedIn()) return;
    loadFeatured().then(function () { render(); });
    if (!state.username) return;
    loadPublic().then(function () { render(); return loadSignedIn(); }).then(function () { render(); }).catch(function (err) {
      if (err && err.expired) { notice("Your sign-in expired. Sign in again and it will work."); }
      render();
    });
  }

  /* wall.js re-runs after pjax swaps; the auth listener registers
     once and always calls the current run's boot, so it never
     renders into swapped-out DOM. */
  window.__findspWallBoot = function () {
    state.profile = null;
    state.events = null;
    state.repos = null;
    state.calendar = null;
    state.conversations = null;
    state.wallPosts = null;
    state.peopleList = null;
    state.projectForks = null;
    state.rooms = {};
    state.following = null;
    state.followingSet = {};
    state.releases = null;
    state.releasesFailed = false;
    state.followHint = false;
    boot();
  };
  if (AUTH && !window.__findspWallAuthHook) {
    window.__findspWallAuthHook = true;
    AUTH.onAuthChange(function () {
      if (window.__findspWallBoot) window.__findspWallBoot();
    });
  }
  boot();
})();
