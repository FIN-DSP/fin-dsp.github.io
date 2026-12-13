/* FIN-DSP notifications bell — masthead, top right, every page.
 *
 * Signed-in only. The bell reads GitHub's notifications feed with the
 * same sign-in token (the `notifications` permission, added to the
 * sign-in Dec 13, 2026): replies to your conversations, mentions,
 * activity in spaces you follow. Clicking one marks it read and takes
 * you to it — a conversation in one of our group spaces opens on the
 * site (/community/<group>/?discussion=<n>), anything else opens on
 * GitHub.
 *
 * Sessions signed in before the permission existed get an error from
 * GitHub here. That degrades to a quiet "sign in again to turn on
 * notifications" hint in the dropdown — the page never breaks, and
 * the badge stays hidden.
 *
 * This script also stamps "last seen" when a group page is visited
 * (/community/<id>/), which is what the wall's My Groups unread
 * badges count from. It lives here because this is the script that
 * runs on every page; community.js is not touched for it.
 *
 * Plain language on purpose, like the rest of the social layer:
 * reasons are said in words a tracker musician would use.
 */
(function () {
  "use strict";

  var CFG = window.FIN_DSP_COMMUNITY_CONFIG || {};
  var AUTH = window.FIN_DSP_AUTH;
  var API = "https://api.github.com";
  var REFRESH_MS = 2 * 60 * 1000;

  /* Visiting a group page clears that group's unread badge on the
     wall: remember when it was last looked at. */
  try {
    var m = window.location.pathname.match(/^\/community\/([a-z0-9-]+)\/?$/);
    if (m) {
      var known = (CFG.groups || []).some(function (g) { return g.id === m[1]; });
      if (known) window.localStorage.setItem("findsp-group-seen-" + m[1], String(Date.now()));
    }
  } catch (e) { /* storage unavailable: badges just stay */ }

  var mount = document.getElementById("findspBell");
  if (!mount || !AUTH) return;

  var state = {
    items: null,      /* notification objects, unread only */
    scopeError: false,/* token predates the notifications permission */
    open: false,
    timer: null
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function relTime(iso) {
    var t = new Date(iso).getTime();
    if (isNaN(t)) return "";
    var s = Math.max(0, Math.floor((Date.now() - t) / 1000));
    if (s < 60) return "just now";
    var min = Math.floor(s / 60);
    if (min < 60) return min + (min === 1 ? " minute ago" : " minutes ago");
    var h = Math.floor(min / 60);
    if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago");
    var d = Math.floor(h / 24);
    if (d < 30) return d + (d === 1 ? " day ago" : " days ago");
    try {
      return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    } catch (e) { return ""; }
  }

  /* GitHub's reason codes, said plainly. */
  var REASONS = {
    mention: "Mentioned you",
    team_mention: "Mentioned your team",
    comment: "Replied",
    author: "Activity on yours",
    subscribed: "New activity",
    manual: "You're following this",
    review_requested: "Asked for your review",
    assign: "Assigned to you",
    state_change: "Status changed",
    ci_activity: "Build finished",
    security_alert: "Security alert",
    invitation: "Invitation",
    approval_requested: "Approval requested"
  };
  function reasonWords(reason) {
    return REASONS[reason] || "New activity";
  }

  /* Where a notification goes when clicked. A conversation in one of
     our group spaces lands on the site; everything else opens the
     matching GitHub page. */
  function targetFor(n) {
    var subject = n.subject || {};
    var repo = n.repository || {};
    var full = repo.full_name || "";
    var apiUrl = subject.url || "";
    var tail = apiUrl.split("/").pop();
    if (subject.type === "Discussion") {
      var groups = CFG.groups || [];
      for (var i = 0; i < groups.length; i++) {
        if (groups[i].discussionsRepo && repo.name === groups[i].discussionsRepo) {
          if (/^\d+$/.test(tail)) return { href: "/community/" + groups[i].id + "/?discussion=" + tail, blank: false };
        }
      }
      if (full && /^\d+$/.test(tail)) return { href: "https://github.com/" + full + "/discussions/" + tail, blank: true };
    }
    if (apiUrl.indexOf(API + "/repos/") === 0) {
      var path = apiUrl.slice((API + "/repos/").length);
      path = path.replace("/pulls/", "/pull/");
      return { href: "https://github.com/" + path, blank: true };
    }
    if (repo.html_url) return { href: repo.html_url, blank: true };
    return { href: "https://github.com/notifications", blank: true };
  }

  /* ---------------- rendering ---------------- */
  var btn = null;
  var badge = null;
  var panel = null;

  function render() {
    mount.textContent = "";
    btn = null; badge = null; panel = null;
    if (!AUTH.signedIn()) return;

    btn = el("button", "bell-btn");
    btn.type = "button";
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", state.open ? "true" : "false");
    btn.setAttribute("aria-label", "Notifications");
    btn.title = "Notifications";
    /* Bell glyph, drawn inline — no icon font, no extra request. */
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
    badge = el("span", "bell-badge");
    badge.hidden = true;
    btn.appendChild(badge);
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      state.open = !state.open;
      render();
      if (state.open) load();
    });
    mount.appendChild(btn);
    updateBadge();

    if (state.open) {
      panel = buildPanel();
      mount.appendChild(panel);
    }
  }

  function updateBadge() {
    if (!badge) return;
    var count = state.items ? state.items.length : 0;
    if (state.scopeError || count === 0) {
      badge.hidden = true;
      badge.textContent = "";
      if (btn) btn.setAttribute("aria-label", "Notifications");
      return;
    }
    badge.hidden = false;
    badge.textContent = count > 99 ? "99+" : String(count);
    if (btn) btn.setAttribute("aria-label", "Notifications, " + count + " unread");
  }

  function buildPanel() {
    var p = el("div", "bell-panel");
    p.setAttribute("role", "menu");
    p.setAttribute("aria-label", "Notifications");
    var head = el("div", "bell-head");
    head.appendChild(el("span", "bell-title", "Notifications"));
    if (state.items && state.items.length && !state.scopeError) {
      var all = el("button", "bell-markall", "Mark all read");
      all.type = "button";
      all.addEventListener("click", function () { markAllRead(); });
      head.appendChild(all);
    }
    p.appendChild(head);

    if (state.scopeError) {
      var hint = el("div", "bell-hint");
      hint.appendChild(el("p", null, "Notifications need one more permission from GitHub. Sign in again to turn them on — everything else keeps working either way."));
      var again = el("button", "bell-again", "Sign in again");
      again.type = "button";
      again.addEventListener("click", function () { AUTH.startLogin(); });
      hint.appendChild(again);
      p.appendChild(hint);
      return p;
    }
    if (state.items === null) {
      p.appendChild(el("p", "bell-empty", "Loading…"));
      return p;
    }
    if (!state.items.length) {
      p.appendChild(el("p", "bell-empty", "All caught up — nothing new."));
      return p;
    }
    var list = el("div", "bell-list");
    state.items.forEach(function (n) {
      var target = targetFor(n);
      var row = el("a", "bell-item");
      row.href = target.href;
      if (target.blank) { row.target = "_blank"; row.rel = "noopener"; }
      row.setAttribute("role", "menuitem");
      var main = el("span", "bell-item-main");
      main.appendChild(el("span", "bell-reason", reasonWords(n.reason)));
      main.appendChild(el("span", "bell-subject", (n.subject && n.subject.title) || "Notification"));
      var meta = [];
      if (n.repository && n.repository.full_name) meta.push(n.repository.full_name);
      var when = relTime(n.updated_at);
      if (when) meta.push(when);
      if (meta.length) main.appendChild(el("span", "bell-meta", meta.join(" · ")));
      row.appendChild(main);
      row.addEventListener("click", function () { markRead(n, row); });
      list.appendChild(row);
    });
    p.appendChild(list);
    return p;
  }

  /* ---------------- GitHub calls ---------------- */
  function load() {
    if (!AUTH.signedIn()) return;
    AUTH.authFetch(API + "/notifications?per_page=30").then(function (resp) {
      if (!resp.ok) {
        /* No notifications permission on this token (signed in before
           it was added) — or GitHub is having a moment. Either way:
           quiet hint, hidden badge, page untouched. */
        state.scopeError = true;
        state.items = [];
        render();
        return null;
      }
      return resp.json();
    }).then(function (items) {
      if (!items) return;
      state.scopeError = false;
      state.items = Array.isArray(items) ? items : [];
      render();
    }).catch(function (err) {
      if (err && err.expired) return; /* header already signed out */
      state.scopeError = true;
      state.items = [];
      render();
    });
  }

  function markRead(n, row) {
    /* Optimistic: it leaves the list and the count drops right away;
       the PATCH just tells GitHub. Navigation proceeds regardless. */
    state.items = (state.items || []).filter(function (x) { return x.id !== n.id; });
    if (row && row.parentNode) row.parentNode.removeChild(row);
    updateBadge();
    AUTH.authFetch(API + "/notifications/threads/" + encodeURIComponent(n.id), { method: "PATCH" })
      .catch(function () { /* it will reappear next load if this failed */ });
  }

  function markAllRead() {
    var now = new Date().toISOString();
    state.items = [];
    render();
    AUTH.authFetch(API + "/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ last_read_at: now, read: true })
    }).then(function () { load(); }).catch(function () { load(); });
  }

  /* Close on outside click / Escape. Registered once — the header
     (and this script) persist across pjax navigation. */
  document.addEventListener("click", function (ev) {
    /* isConnected: marking a notification read removes its row during
       this same click — a detached target is not an outside click. */
    if (state.open && ev.target.isConnected && !mount.contains(ev.target)) {
      state.open = false;
      render();
    }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && state.open) {
      state.open = false;
      render();
      if (btn) btn.focus();
    }
  });

  function startTimer() {
    if (state.timer) return;
    state.timer = window.setInterval(function () {
      if (document.visibilityState === "visible" && AUTH.signedIn()) load();
    }, REFRESH_MS);
  }

  AUTH.onAuthChange(function () {
    state.items = null;
    state.scopeError = false;
    state.open = false;
    render();
    if (AUTH.signedIn()) load();
  });

  render();
  if (AUTH.signedIn()) load();
  startTimer();
})();
