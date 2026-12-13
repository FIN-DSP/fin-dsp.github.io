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
 * and releases. Signed-out visitors see the public blocks and a
 * sign-in prompt where a sign-in is needed (conversations, releases
 * and the year in blocks all need a token to read).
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
    conversations: null, /* merged group conversations, newest first */
    rooms: {},        /* groupId -> { repoId, categories, failed } — each group has its own discussions repo */
    filter: "all",    /* all | tracks | releases | discussions | discover */
    tag: null,        /* hashtag filter for the Discussions view */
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

  /* Body included: track posts and hashtags are read from it. */
  var CONVERSATIONS_QUERY = [
    "query($owner: String!, $name: String!) {",
    "  repository(owner: $owner, name: $name) {",
    "    discussions(first: 20, orderBy: { field: CREATED_AT, direction: DESC }) {",
    "      nodes { number title body createdAt author { login avatarUrl }",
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

  /* Tracks stat: the wall owner's own conversations carrying a
     module file, from the conversations already loaded. */
  function ownTrackCount() {
    if (!state.conversations || !state.username) return null;
    var n = 0;
    state.conversations.forEach(function (d) {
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
    card.appendChild(top);
    /* Profile stats: following / followers / projects from GitHub,
       tracks counted from their track posts in the groups. */
    var tracks = ownTrackCount();
    var stats = el("div", "wl-stats wl-stats-4");
    [["Following", p.following], ["Followers", p.followers],
     ["Tracks", tracks], ["Projects", p.public_repos]].forEach(function (pair) {
      var d = el("div", null);
      d.appendChild(el("b", null, pair[1] === null || pair[1] === undefined ? "…" : String(pair[1])));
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
      var a = link(r.html_url, r.full_name, true);
      a.className = "wl-repo-name";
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
    if (p.image) {
      var thumb = link(url, null, true);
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
    var titleLink = link(url, name, true);
    title.appendChild(titleLink);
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
    var view = link(url, "View project", true);
    view.className = "btn btn-primary";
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

  function renderComposer() {
    var wrap = el("section", "wl-card wl-composer");
    var pad = el("div", "wl-card-pad");
    pad.appendChild(el("h4", null, "Write something"));
    pad.appendChild(el("p", "wl-note", "Starts a conversation in the group of your choice. It posts to GitHub under your name — it just doesn't look like GitHub here. Add a track and it plays right in the feed."));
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
    /* Attach a file / Add a track — optional, one file per
       conversation. Both go through the same upload: the file goes
       first to the picked group's offsite attachments repo; the post
       then carries only the link. "Add track" is the module-file
       picker; a track post plays inline in the feed. */
    var fileState = { file: null, isTrack: false };
    var attachNote = el("p", "wl-note", "");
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
      setAttachNote(fileState.isTrack
        ? "Track attached: " + f.name + " (" + fmtSize(f.size) + ") — it will play right in the feed."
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

  function conversationHref(d) {
    return d.group ? "/community/" + d.group.id + "/?discussion=" + d.number : "/community/";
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

  function conversationItem(d) {
    var item = el("article", "wl-post");
    item.appendChild(authorHead(d));
    var title = el("h4", "wl-post-title");
    title.appendChild(link(conversationHref(d), d.title));
    item.appendChild(title);
    var track = trackOf(d);
    if (track) item.appendChild(trackCard(d, track));
    var replies = d.comments ? d.comments.totalCount : 0;
    item.appendChild(el("p", "wl-meta",
      sectionLabel(d) + " · " + replies + " " + (replies === 1 ? "reply" : "replies")));
    return item;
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
    item.appendChild(head);
    var title = el("h4", "wl-post-title");
    title.appendChild(link(r.url, (r.name || r.tag || "New release"), true));
    item.appendChild(title);
    item.appendChild(el("p", "wl-meta",
      r.repoFull + (r.tag && r.name && r.tag !== r.name ? " · " + r.tag : "")));
    return item;
  }

  function activityItem(it) {
    var row = el("div", "wl-act");
    var a = it.line.href ? link(it.line.href, it.line.text, true) : el("span", null, it.line.text);
    row.appendChild(a);
    row.appendChild(el("span", "wl-time", relTime(it.at)));
    return row;
  }

  /* Merged feed items for a chip, newest first. */
  function feedItems(filter) {
    var items = [];
    if (filter === "all" || filter === "tracks" || filter === "discussions") {
      scopedConversations().forEach(function (d) {
        var track = trackOf(d);
        if (filter === "tracks" && !track) return;
        if (filter === "discussions" && state.tag && !hasTag(d, state.tag)) return;
        items.push({ kind: "conversation", at: d.createdAt, d: d });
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
        tracks: "Sign in to hear tracks posted in the groups — reading conversations needs a sign-in, even the public ones.",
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

    var loading = (filter !== "releases" && AUTH.signedIn() && state.conversations === null) ||
                  ((filter === "all" || filter === "releases") && AUTH.signedIn() && state.releases === null && !state.releasesFailed);
    var items = feedItems(filter);

    if (!items.length) {
      if (loading) {
        sec.appendChild(el("p", "wl-empty", "Loading…"));
      } else if (filter === "tracks") {
        sec.appendChild(el("p", "wl-empty", state.own
          ? "No track posts yet. Add a track from the box above and it plays right here in the feed."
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
          "Sign in to see group conversations, track posts and releases — reading them needs a sign-in, even the public ones."));
      }
      return;
    }

    items.slice(0, 30).forEach(function (it) {
      if (it.kind === "conversation") sec.appendChild(conversationItem(it.d));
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
        "Sign in to see group conversations, track posts and releases — reading them needs a sign-in, even the public ones."));
    }
  }

  /* Developers to Discover: recent posters across the groups,
     excluding you and people you already follow. */
  function discoverPeople() {
    var me = AUTH.getUser();
    var seen = {};
    var people = [];
    (state.conversations || []).forEach(function (d) {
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
        group: d.group,
        section: sectionLabel(d)
      });
    });
    return people.slice(0, 8);
  }

  function renderDiscover() {
    var sec = section("Developers to discover", "discover");
    if (!AUTH.signedIn()) {
      return signInPrompt(sec, "Sign in to meet the developers posting in the groups and follow them.");
    }
    if (state.conversations === null) {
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
      var meta = el("p", "wl-meta", "Posted in " + (person.group ? person.group.name : "Community") +
        (person.section ? " · " + person.section : ""));
      main.appendChild(meta);
      row.appendChild(main);
      var follow = el("button", "btn wl-follow", "Follow");
      follow.type = "button";
      follow.addEventListener("click", function () { followPerson(person, follow); });
      row.appendChild(follow);
      sec.appendChild(row);
    });
    if (state.followHint) {
      var hint = el("div", "wl-follow-hint");
      hint.appendChild(el("p", "wl-note", "Following needs one more permission from GitHub. Sign in again to turn it on — everything else keeps working either way."));
      var again = el("button", "btn", "Sign in again");
      again.type = "button";
      again.addEventListener("click", function () { AUTH.startLogin(); });
      hint.appendChild(again);
      sec.appendChild(hint);
    }
    return sec;
  }

  function followPerson(person, btn) {
    btn.disabled = true;
    btn.textContent = "Following…";
    AUTH.authFetch(API + "/user/following/" + encodeURIComponent(person.login), { method: "PUT" })
      .then(function (resp) {
        if (resp.status === 204 || resp.ok) {
          state.followingSet[person.login.toLowerCase()] = true;
          btn.textContent = "Following";
          btn.classList.add("following");
          /* They leave the suggestion list on next load; the button
             confirms it now. */
          return;
        }
        /* Old token without the follow permission (or another
           refusal): quiet hint, button back to Follow. */
        btn.disabled = false;
        btn.textContent = "Follow";
        state.followHint = true;
        renderFeed();
      })
      .catch(function (err) {
        btn.disabled = false;
        btn.textContent = "Follow";
        if (err && err.expired) { notice("Your sign-in expired. Sign in again and it will work."); return; }
        state.followHint = true;
        renderFeed();
      });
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

  function render() {
    resolveUsername();
    stopPlayback();
    app.textContent = "";
    feedContainer = null;

    /* Signed out, no one to show. */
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
        ? "Everything from the developers you follow and the groups you're in — activity, releases and conversations, drawn like a social feed instead of a repository list."
        : "Their public activity, work and conversations on FIN-DSP — drawn from GitHub, like a social feed instead of a repository list."));
    head.appendChild(headPad);
    var chips = el("div", "wl-tabs wl-chips");
    [["all", "All"], ["tracks", "Tracks"], ["releases", "Releases"],
     ["discussions", "Discussions"], ["discover", "Discover"]].forEach(function (pair) {
      var t = el("button", "wl-tab" + (state.filter === pair[0] ? " active" : ""), pair[1]);
      t.type = "button";
      t.setAttribute("data-filter", pair[0]);
      t.setAttribute("aria-pressed", state.filter === pair[0] ? "true" : "false");
      t.addEventListener("click", function () {
        if (state.filter === pair[0]) return;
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
