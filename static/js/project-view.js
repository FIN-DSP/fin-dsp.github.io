/* FIN-DSP project view — one project, inside our wrapper.
 *
 * Shared by the wall (Project Forks detail) and Discovery: clicking
 * a project opens it here on FIN-DSP — details, README, recent
 * commits, latest releases (expandable in-page: notes rendered,
 * assets and source downloadable without leaving FIN-DSP),
 * contributors — and nothing kicks the
 * reader to github.com. "Open on GitHub" is a small secondary link
 * only. Data is GitHub's API: with the signed-in token when signed
 * in, public reads when signed out (rate-limited per visitor, with
 * a plain-language busy message). The README is rendered by
 * GitHub's markdown endpoint, then sanitised here before it touches
 * the page — a README is other people's HTML and never goes in raw.
 *
 * FIN_DSP_PROJECT.load(full)    -> Promise<detail> (never rejects)
 * FIN_DSP_PROJECT.render(detail, opts) -> section element
 *   opts.backLabel / opts.onBack        back row (omitted if no onBack)
 *   opts.followButton(login, cls)       wall passes its own so counts
 *                                       sync; default is standalone
 *   opts.forkActions(repoLike)          default standalone fork row
 *   opts.onOpenProject(full)            fork-parent button target
 *   opts.wallLinks                      owner/contributors link to
 *                                       their walls (default true)
 *   opts.seedName                       name shown while loading
 * FIN_DSP_PROJECT.forkActions(ctx, repoLike, hooks)
 *   ctx = { confirm, forking, forked, forkError } state the caller
 *   owns; hooks = { rerender, onOpenFork(full) }
 * FIN_DSP_PROJECT.detailUrl(full) -> /discovery.html?project=owner/name
 */
(function () {
  "use strict";
  var API = "https://api.github.com";
  function auth() { return window.FIN_DSP_AUTH || null; }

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
      return new Date(iso).toLocaleDateString(undefined,
        { year: "numeric", month: "short", day: "numeric" });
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
  function repoPath(full) {
    return full.split("/").map(encodeURIComponent).join("/");
  }
  function detailUrl(full) {
    return "/discovery.html?project=" + full;
  }
  function fullFromUrl(url) {
    var m = String(url || "").match(
      /^https?:\/\/github\.com\/([^\/\s]+)\/([^\/\s#?]+)/i);
    return m ? m[1] + "/" + m[2].replace(/\.git$/, "") : "";
  }

  /* ---------------- GitHub calls ----------------
     authFetch carries the token when signed in and is a plain
     public read when signed out. */
  function apiFetch(path, opts) {
    var A = auth();
    if (A && A.authFetch) return A.authFetch(API + path, opts);
    opts = opts || {};
    return fetch(API + path, {
      method: opts.method || "GET",
      headers: { "Accept": "application/vnd.github+json" },
      body: opts.body
    });
  }
  function rest(path) {
    return apiFetch(path).then(function (resp) {
      if (!resp.ok) {
        if (resp.status === 403 || resp.status === 429) {
          throw new Error("GitHub is busy right now — wait a minute and try again.");
        }
        throw new Error("Something went wrong talking to GitHub. Try again.");
      }
      return resp.json();
    });
  }

  function decodeBase64Utf8(b64) {
    var bin = window.atob(String(b64 || "").replace(/\s/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (window.TextDecoder) return new TextDecoder("utf-8").decode(bytes);
    return decodeURIComponent(escape(bin));
  }

  /* Load everything the detail view shows. Resolves a detail
     object either way: { repo, readmeHtml, ... } or
     { failed: true, error } in plain language. */
  function load(full) {
    var base = "/repos/" + repoPath(full);
    var repoP = rest(base);
    var readmeP = apiFetch(base + "/readme").then(function (resp) {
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
      return apiFetch("/markdown", {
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

    return repoP.then(function (repo) {
      return Promise.all([readmeP, commitsP, releasesP, contributorsP])
        .then(function (parts) {
          return {
            full: full, repo: repo,
            readmeHtml: parts[0].html, readmeText: parts[0].text,
            readmeDir: parts[0].dir || "",
            readmeFailed: !!parts[0].failed,
            commits: parts[1], releases: parts[2],
            contributors: parts[3],
            failed: false, error: null
          };
        });
    }).catch(function (err) {
      return {
        full: full, repo: null, failed: true,
        error: err && err.expired
          ? "Your sign-in expired. Sign in again and it will work."
          : (err && err.message ? err.message
             : "This project did not load. Try again later.")
      };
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

  /* ---------------- Fork ----------------
     State lives with the caller (the wall's Project Forks state,
     Discovery's detail state); this draws the row and runs the
     fork. Only on projects that are not the viewer's, signed in.
     "Open your fork" stays inside FIN-DSP too. */
  function forkProject(ctx, repo, hooks) {
    if (ctx.forking[repo.nameWithOwner]) return;
    ctx.forking[repo.nameWithOwner] = true;
    delete ctx.forkError[repo.nameWithOwner];
    hooks.rerender();
    apiFetch("/repos/" + repoPath(repo.nameWithOwner) + "/forks",
      { method: "POST" })
      .then(function (resp) {
        if (resp.status === 202 || resp.status === 201 || resp.ok) {
          return resp.json().catch(function () { return {}; });
        }
        throw new Error(resp.status === 403
          ? "GitHub is busy right now — wait a minute and try again."
          : "That fork did not go through. Try again.");
      })
      .then(function (body) {
        delete ctx.forking[repo.nameWithOwner];
        ctx.confirm = null;
        var me = auth() && auth().getUser();
        ctx.forked[repo.nameWithOwner] = (body && body.full_name) ||
          ((me ? me.login : "") + "/" + repo.name);
        hooks.rerender();
      })
      .catch(function (err) {
        delete ctx.forking[repo.nameWithOwner];
        ctx.forkError[repo.nameWithOwner] = err && err.expired
          ? "Your sign-in expired. Sign in again and it will work."
          : (err && err.message ? err.message
             : "That fork did not go through. Try again.");
        hooks.rerender();
      });
  }

  function forkActions(ctx, r, hooks) {
    var A = auth();
    if (!A || !A.signedIn()) return null;
    var me = A.getUser();
    var mine = me && r.owner && r.owner.login &&
      r.owner.login.toLowerCase() === me.login.toLowerCase();
    if (mine) return null;
    ctx.forking = ctx.forking || {};
    ctx.forked = ctx.forked || {};
    ctx.forkError = ctx.forkError || {};
    var actions = el("div", "wl-proj-actions");
    if (ctx.forked[r.nameWithOwner]) {
      var done = el("span", "wl-proj-forked", "Forked to your account — ");
      var openFork = el("button", "wl-tag-clear", "open your fork");
      openFork.type = "button";
      openFork.addEventListener("click", function () {
        hooks.onOpenFork(ctx.forked[r.nameWithOwner]);
      });
      done.appendChild(openFork);
      actions.appendChild(done);
    } else if (ctx.forking[r.nameWithOwner]) {
      var busy = el("button", "btn wl-proj-fork", "Forking…");
      busy.type = "button";
      busy.disabled = true;
      actions.appendChild(busy);
    } else if (ctx.confirm === r.nameWithOwner) {
      actions.appendChild(el("span", "wl-proj-confirm-q",
        "Fork " + r.name + " to your account?"));
      var yes = el("button", "btn btn-primary wl-proj-fork", "Confirm fork");
      yes.type = "button";
      yes.addEventListener("click", function () {
        forkProject(ctx, r, hooks);
      });
      actions.appendChild(yes);
      var no = el("button", "btn", "Cancel");
      no.type = "button";
      no.addEventListener("click", function () {
        ctx.confirm = null;
        hooks.rerender();
      });
      actions.appendChild(no);
    } else {
      var forkBtn = el("button", "btn wl-proj-fork", "Fork");
      forkBtn.type = "button";
      forkBtn.title = "Fork " + r.nameWithOwner + " to your account";
      forkBtn.addEventListener("click", function () {
        ctx.confirm = r.nameWithOwner;
        hooks.rerender();
      });
      actions.appendChild(forkBtn);
    }
    if (ctx.forkError[r.nameWithOwner]) {
      var wrap = el("div", null);
      wrap.appendChild(actions);
      wrap.appendChild(el("p", "wl-meta wl-proj-error",
        ctx.forkError[r.nameWithOwner]));
      return wrap;
    }
    return actions;
  }

  /* ---------------- Follow (standalone) ----------------
     Discovery has no wall state, so follow state is checked per
     person (GET /user/following/<login>: 204 yes, 404 no) and
     cached; every live button for a login re-syncs after a
     change. Unfollow is two-step, same as the wall. */
  var followCache = {}; /* loginLower -> true/false/undefined */
  function syncFollowBtn(btn, login) {
    var on = !!followCache[String(login).toLowerCase()];
    btn.removeAttribute("data-confirming");
    btn.classList.remove("confirming");
    btn.textContent = on ? "Following" : "Follow";
    btn.classList.toggle("following", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.title = on ? "Unfollow @" + login : "Follow @" + login;
  }
  function syncAllFollowBtns(login) {
    var key = String(login || "").toLowerCase();
    document.querySelectorAll("[data-pv-follow-login]").forEach(function (btn) {
      if (btn.getAttribute("data-pv-follow-login").toLowerCase() === key) {
        syncFollowBtn(btn, login);
      }
    });
  }
  function followHint(btn, msg) {
    if (btn && btn.parentNode &&
        !btn.parentNode.querySelector(".wl-follow-hint")) {
      var hint = el("div", "wl-follow-hint wl-profile-hint");
      hint.appendChild(el("p", "wl-note", msg));
      var again = el("button", "btn", "Sign in again");
      again.type = "button";
      again.addEventListener("click", function () {
        var A = auth();
        if (A) A.startLogin(window.location.pathname + window.location.search);
      });
      hint.appendChild(again);
      btn.parentNode.appendChild(hint);
    }
  }
  function followButton(login, cls) {
    var A = auth();
    if (!login || !A || !A.signedIn()) return null;
    var me = A.getUser();
    if (me && me.login &&
        me.login.toLowerCase() === String(login).toLowerCase()) return null;
    var btn = el("button", "btn wl-follow" + (cls ? " " + cls : ""), "");
    btn.type = "button";
    btn.setAttribute("data-pv-follow-login", login);
    syncFollowBtn(btn, login);
    var key = String(login).toLowerCase();
    if (followCache[key] === undefined) {
      followCache[key] = false; /* until GitHub says otherwise */
      apiFetch("/user/following/" + encodeURIComponent(login))
        .then(function (resp) {
          followCache[key] = resp.status === 204;
          syncAllFollowBtns(login);
        })
        .catch(function () { /* leave as Follow */ });
    }
    btn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      var on = !!followCache[key];
      if (on && !btn.getAttribute("data-confirming")) {
        btn.setAttribute("data-confirming", "1");
        btn.classList.add("confirming");
        btn.textContent = "Unfollow?";
        btn.title = "Click again to unfollow @" + login;
        setTimeout(function () {
          if (btn.getAttribute("data-confirming")) syncFollowBtn(btn, login);
        }, 4000);
        return;
      }
      btn.disabled = true;
      btn.removeAttribute("data-confirming");
      btn.textContent = on ? "Unfollowing…" : "Following…";
      apiFetch("/user/following/" + encodeURIComponent(login),
        { method: on ? "DELETE" : "PUT" })
        .then(function (resp) {
          btn.disabled = false;
          if (resp.status === 204 || resp.ok) {
            followCache[key] = !on;
            syncAllFollowBtns(login);
            return;
          }
          syncAllFollowBtns(login);
          var remaining = resp.headers && resp.headers.get
            ? resp.headers.get("x-ratelimit-remaining") : null;
          if (resp.status === 403 && remaining === "0") {
            followHint(btn,
              "GitHub is busy right now — wait a minute and try again.");
          } else {
            followHint(btn, "Following needs one more permission " +
              "from GitHub. Sign in again to turn it on — everything " +
              "else keeps working either way.");
          }
        })
        .catch(function (err) {
          btn.disabled = false;
          syncAllFollowBtns(login);
          followHint(btn, err && err.expired
            ? "Your sign-in expired. Sign in again and it will work."
            : "Following needs one more permission from GitHub. " +
              "Sign in again to turn it on — everything else keeps " +
              "working either way.");
        });
    });
    return btn;
  }


  /* ---------------- Releases ----------------
     Each release expands in-page: notes rendered through the
     same markdown + sanitiser path as the README, downloadable
     assets and source archives as direct download links. The
     title never navigates to github.com; "Open on GitHub" is a
     small secondary link in the expanded body. Notes HTML is
     cached per release so re-renders do not refetch. */
  var releaseNotesCache = {}; /* full@id -> Promise<html|null> */
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + " B";
    var units = ["KB", "MB", "GB"];
    var v = n / 1024, i = 0;
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
    return (v >= 100 ? Math.round(v) : v.toFixed(1)) + " " + units[i];
  }
  function releaseNotesHtml(full, r) {
    var key = full + "@" + (r.id || r.tag_name || r.name || "");
    if (!releaseNotesCache[key]) {
      releaseNotesCache[key] = apiFetch("/markdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: r.body, mode: "gfm", context: full })
      }).then(function (resp) {
        if (!resp.ok) throw new Error("markdown");
        return resp.text();
      }).catch(function () { return null; });
    }
    return releaseNotesCache[key];
  }
  function downloadLink(url, label, meta) {
    var row = el("li", "wl-proj-asset");
    var a = el("a", "wl-proj-asset-link", label);
    a.href = url;
    a.setAttribute("download", "");
    a.rel = "noopener";
    row.appendChild(a);
    if (meta) row.appendChild(el("span", "wl-meta wl-proj-asset-meta", meta));
    return row;
  }
  function renderRelease(full, branch, r, expanded) {
    var wrap = el("div", "wl-proj-release");
    var head = el("button", "wl-proj-release-head");
    head.type = "button";
    head.setAttribute("aria-expanded", expanded ? "true" : "false");
    var chev = el("span", "wl-proj-release-chev", expanded ? "▾" : "▸");
    chev.setAttribute("aria-hidden", "true");
    head.appendChild(chev);
    head.appendChild(el("span", "wl-proj-release-name",
      r.name || r.tag_name || "Release"));
    if (r.tag_name && r.name && r.tag_name !== r.name) {
      head.appendChild(el("span", "wl-proj-badge", r.tag_name));
    }
    if (r.prerelease) {
      head.appendChild(el("span", "wl-proj-badge", "Pre-release"));
    }
    if (r.published_at) {
      head.appendChild(el("span", "wl-meta wl-proj-release-date",
        fmtDate(r.published_at) + " · " + relTime(r.published_at)));
    }
    wrap.appendChild(head);

    var body = el("div", "wl-proj-release-body");
    if (!expanded) body.hidden = true;
    wrap.appendChild(body);

    var built = false;
    function buildBody() {
      if (built) return;
      built = true;
      var notes = el("div", "wl-proj-release-notes");
      body.appendChild(notes);
      if (r.body && String(r.body).trim()) {
        notes.appendChild(el("p", "wl-meta", "Loading release notes…"));
        releaseNotesHtml(full, r).then(function (html) {
          notes.textContent = "";
          if (html) {
            notes.appendChild(sanitizeReadme(html, full, branch, ""));
          } else {
            /* Rendering failed — the words still show, plain. */
            notes.appendChild(el("pre", "wl-readme-plain", String(r.body)));
          }
        });
      } else {
        notes.appendChild(el("p", "wl-meta", "No release notes."));
      }

      var assets = (r.assets || []).filter(function (a) {
        return a && a.browser_download_url &&
          /^https:\/\//i.test(a.browser_download_url);
      });
      var dl = el("div", "wl-proj-downloads");
      dl.appendChild(el("h5", "wl-proj-downloads-h", "Downloads"));
      var list = el("ul", "wl-proj-assets");
      assets.forEach(function (a) {
        var meta = fmtBytes(a.size);
        if (a.download_count !== undefined && a.download_count !== null) {
          meta += " · " + Number(a.download_count).toLocaleString() +
            (a.download_count === 1 ? " download" : " downloads");
        }
        list.appendChild(downloadLink(
          a.browser_download_url, a.name || "Download", meta));
      });
      if (r.zipball_url && /^https:\/\//i.test(r.zipball_url)) {
        list.appendChild(downloadLink(
          r.zipball_url, "Source code (zip)", ""));
      }
      if (r.tarball_url && /^https:\/\//i.test(r.tarball_url)) {
        list.appendChild(downloadLink(
          r.tarball_url, "Source code (tar.gz)", ""));
      }
      if (list.childNodes.length) {
        dl.appendChild(list);
      } else {
        dl.appendChild(el("p", "wl-meta",
          "No downloadable files on this release."));
      }
      body.appendChild(dl);

      if (r.html_url) {
        var foot = el("p", "wl-proj-release-foot");
        var gh = link(r.html_url, "Open on GitHub", true);
        gh.className = "wl-proj-gh-link";
        foot.appendChild(gh);
        body.appendChild(foot);
      }
    }
    if (expanded) buildBody();
    head.addEventListener("click", function () {
      var open = body.hidden;
      body.hidden = !open;
      head.setAttribute("aria-expanded", open ? "true" : "false");
      chev.textContent = open ? "▾" : "▸";
      if (open) buildBody();
    });
    return wrap;
  }

  /* ---------------- render ---------------- */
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

  function render(d, opts) {
    opts = opts || {};
    var follow = opts.followButton || followButton;
    var wallLinks = opts.wallLinks !== false;
    var sec = el("section", "wl-card wl-feed-sec pv-detail");
    sec.setAttribute("data-sec", "project");
    sec.appendChild(el("h3", "wl-sec-h", opts.heading || "Project"));
    if (opts.onBack) {
      var backRow = el("p", "wl-people-back");
      var back = el("button", "wl-tag-clear",
        opts.backLabel || "← Back");
      back.type = "button";
      back.addEventListener("click", opts.onBack);
      backRow.appendChild(back);
      sec.appendChild(backRow);
    }

    if (d.failed) {
      sec.appendChild(el("p", "wl-empty",
        d.error || "This project did not load. Try again later."));
      return sec;
    }
    if (!d.repo) {
      sec.appendChild(el("p", "wl-proj-summary",
        opts.seedName || d.full));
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
      if (opts.onOpenProject) {
        var parentBtn = el("button", "wl-tag-clear wl-proj-parent",
          repo.parent.full_name);
        parentBtn.type = "button";
        parentBtn.addEventListener("click", function () {
          opts.onOpenProject(repo.parent.full_name);
        });
        from.appendChild(parentBtn);
      } else {
        from.appendChild(el("span", "wl-proj-parent",
          repo.parent.full_name));
      }
      head.appendChild(from);
    }
    if (repo.description) {
      head.appendChild(el("p", "wl-repo-desc", String(repo.description)));
    }
    if (repo.homepage) {
      var home = el("p", "wl-meta");
      home.appendChild(document.createTextNode("Website: "));
      home.appendChild(link(repo.homepage, repo.homepage, true));
      head.appendChild(home);
    }

    var grid = el("div", "wl-proj-meta-grid");
    var ownerVal = el("span", "wl-proj-meta-value");
    if (wallLinks) {
      ownerVal.appendChild(link(
        "/wall/?u=" + encodeURIComponent(ownerLogin), "@" + ownerLogin));
    } else {
      ownerVal.textContent = "@" + ownerLogin;
    }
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

    var actionRow = el("div", "wl-proj-detail-actions");
    var ownerFollow = follow(ownerLogin);
    if (ownerFollow) actionRow.appendChild(ownerFollow);
    if (opts.forkActions) {
      var actions = opts.forkActions({
        name: repo.name, nameWithOwner: full,
        owner: { login: ownerLogin }
      });
      if (actions) actionRow.appendChild(actions);
    }
    var A = auth();
    if (!A || !A.signedIn()) {
      var signIn = el("button", "btn", "Sign in to follow or fork");
      signIn.type = "button";
      signIn.addEventListener("click", function () {
        if (A) A.startLogin(window.location.pathname + window.location.search);
      });
      actionRow.appendChild(signIn);
    }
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
      readmeSec.appendChild(el("pre", "wl-readme-plain", d.readmeText));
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
      d.releases.forEach(function (r, i) {
        /* Latest release open by default so its downloads are
           right there; the rest expand on click. */
        relSec.appendChild(renderRelease(full, branch, r, i === 0));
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
        var a;
        if (wallLinks) {
          a = link("/wall/?u=" + encodeURIComponent(person.login), "");
        } else {
          a = el("span", null);
        }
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
        var cfb = follow(person.login, "wl-follow-sm");
        if (cfb) wrap.appendChild(cfb);
        people.appendChild(wrap);
      });
      contribSec.appendChild(people);
    }
    sec.appendChild(contribSec);
    return sec;
  }

  window.FIN_DSP_PROJECT = {
    load: load,
    render: render,
    forkActions: forkActions,
    followButton: followButton,
    detailUrl: detailUrl,
    fullFromUrl: fullFromUrl,
    sanitizeReadme: sanitizeReadme
  };
})();
