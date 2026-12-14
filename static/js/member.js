/* FIN-DSP member profile — /member/<login>/ (also /member/?u=<login>).
   The pretty URL is served by the site's 404 template on GitHub
   Pages (static hosting has no per-member files); this script reads
   the login from the path either way. Profile data is the member's
   GitHub profile, shown in FIN-DSP wrapping; editing writes back
   through the GitHub API (PATCH /user, needs the `user` scope —
   older sessions get a sign-in-again prompt, never a dead button).
   FIN-DSP via CTP Energy Software Group. */
(function () {
  "use strict";
  var AUTH = window.FIN_DSP_AUTH;
  var root = document.getElementById("memberApp");
  if (!root || window.__FIN_DSP_NOT_FOUND) return;

  function loginFromUrl() {
    var m = window.location.pathname.match(/^\/member\/([A-Za-z0-9][A-Za-z0-9-]*)\/?$/);
    if (m) return m[1];
    var u = new URLSearchParams(window.location.search).get("u");
    if (u && /^[A-Za-z0-9][A-Za-z0-9-]*$/.test(u)) return u;
    if (AUTH && AUTH.signedIn()) return AUTH.getUser().login;
    return null;
  }
  var login = loginFromUrl();

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function link(href, text, external) {
    var a = el("a", null, text);
    a.href = href;
    if (external) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  }
  function api(path, opts) {
    opts = opts || {};
    var headers = { "Accept": "application/vnd.github+json" };
    if (AUTH && AUTH.signedIn()) headers["Authorization"] = "Bearer " + AUTH.getToken();
    if (opts.body) headers["Content-Type"] = "application/json";
    return fetch("https://api.github.com" + path, {
      method: opts.method || "GET", headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      /* A stale token 401s even public reads; retry those bare. */
      if (r.status === 401 && headers["Authorization"] &&
          (!opts.method || opts.method === "GET")) {
        return fetch("https://api.github.com" + path,
          { headers: { "Accept": "application/vnd.github+json" } });
      }
      return r;
    });
  }
  function isOwn() {
    return !!(AUTH && AUTH.signedIn() && login &&
      AUTH.getUser().login.toLowerCase() === login.toLowerCase());
  }
  function fmtDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString(undefined,
      { year: "numeric", month: "long", day: "numeric" });
  }

  var profile = null;

  function render() {
    root.innerHTML = "";
    if (!login) {
      var gate = el("section", "wl-card mb-gate");
      var pad = el("div", "mb-pad");
      pad.appendChild(el("p", "mb-kick", "FIN-DSP members"));
      pad.appendChild(el("h2", "mb-h", "Member profiles"));
      pad.appendChild(el("p", "mb-lede",
        "Every FIN-DSP member has a profile page at fin-dsp.github.io/member/username. " +
        "Sign in and yours opens here — view it, edit it, share the link."));
      var btn = el("button", "btn btn-primary", "Sign in with GitHub");
      btn.type = "button";
      btn.addEventListener("click", function () { AUTH.startLogin("/member/"); });
      pad.appendChild(btn);
      gate.appendChild(pad);
      root.appendChild(gate);
      return;
    }
    root.appendChild(el("p", "mb-loading", "Loading @" + login + "…"));
    api("/users/" + encodeURIComponent(login)).then(function (r) {
      if (r.status === 404) throw new Error("notfound");
      if (!r.ok) throw new Error("http" + r.status);
      return r.json();
    }).then(function (p) {
      profile = p;
      document.title = (p.name || p.login) + " (@" + p.login + ") — FIN-DSP member";
      renderProfile();
      loadRepos();
      if (window.location.hash === "#edit" && isOwn()) openEditor();
    }).catch(function (err) {
      root.innerHTML = "";
      var card = el("section", "wl-card mb-gate");
      var pad = el("div", "mb-pad");
      pad.appendChild(el("h2", "mb-h",
        err.message === "notfound" ? "No member @" + login : "Profile did not load"));
      pad.appendChild(el("p", "mb-lede", err.message === "notfound"
        ? "That username does not exist. Check the link and try again."
        : "Something went wrong loading this profile. Try again in a moment."));
      if (err.message !== "notfound") {
        var retry = el("button", "btn btn-primary", "Try again");
        retry.type = "button";
        retry.addEventListener("click", render);
        pad.appendChild(retry);
      }
      card.appendChild(pad);
      root.appendChild(card);
    });
  }

  function renderProfile() {
    var p = profile;
    root.innerHTML = "";
    var grid = el("div", "mb-grid");
    var left = el("div", "mb-col");
    var right = el("div", "mb-col mb-main");

    var card = el("section", "wl-card mb-profile");
    card.appendChild(el("div", "mb-cover"));
    var top = el("div", "mb-top");
    if (p.avatar_url) {
      var img = el("img", "mb-av");
      img.src = p.avatar_url; img.alt = "";
      img.addEventListener("error", function () { img.remove(); });
      top.appendChild(img);
    }
    /* View buttons sit right under the avatar. */
    var row = el("div", "mb-view-row");
    var gh = link("https://github.com/" + p.login, "View on GitHub", true);
    gh.className = "mb-pill";
    var fin = link("/wall/?u=" + encodeURIComponent(p.login), "View on FIN-DSP");
    fin.className = "mb-pill mb-pill-fin";
    row.appendChild(fin); row.appendChild(gh);
    if (isOwn()) {
      var inboxBtn = el("button", "mb-pill mb-inbox-btn", "✉ Inbox");
      inboxBtn.type = "button";
      inboxBtn.addEventListener("click", function () {
        if (window.FIN_DSP_MSG) window.FIN_DSP_MSG.open();
      });
      row.appendChild(inboxBtn);
    }
    top.appendChild(row);
    top.appendChild(el("h2", "mb-name", p.name || p.login));
    top.appendChild(el("span", "mb-handle", "@" + p.login));
    if (p.bio) top.appendChild(el("p", "mb-bio", p.bio));

    var facts = el("ul", "mb-facts");
    function fact(label, value, href) {
      if (!value) return;
      var li = el("li");
      li.appendChild(el("span", "mb-fact-k", label));
      if (href) li.appendChild(link(href, value, true));
      else li.appendChild(el("span", null, value));
      facts.appendChild(li);
    }
    fact("Company", p.company);
    fact("Location", p.location);
    fact("Website", p.blog, p.blog && /^https?:\/\//.test(p.blog) ? p.blog : "https://" + p.blog);
    fact("X / Twitter", p.twitter_username ? "@" + p.twitter_username : null,
      p.twitter_username ? "https://x.com/" + p.twitter_username : null);
    fact("Member since", fmtDate(p.created_at));
    fact("Profile", "fin-dsp.github.io/member/" + p.login + "/",
      "https://fin-dsp.github.io/member/" + p.login + "/");
    if (facts.children.length) top.appendChild(facts);

    var actions = el("div", "mb-actions");
    if (isOwn()) {
      var edit = el("button", "btn btn-primary", "Edit profile");
      edit.type = "button";
      edit.addEventListener("click", openEditor);
      actions.appendChild(edit);
      var copy = el("button", "btn", "Copy profile link");
      copy.type = "button";
      copy.addEventListener("click", function () {
        var url = "https://fin-dsp.github.io/member/" + p.login + "/";
        if (navigator.clipboard) navigator.clipboard.writeText(url);
        copy.textContent = "Copied";
        setTimeout(function () { copy.textContent = "Copy profile link"; }, 1600);
      });
      actions.appendChild(copy);
    } else if (AUTH && AUTH.signedIn()) {
      var follow = el("button", "btn btn-primary", "Follow");
      follow.type = "button";
      follow.addEventListener("click", function () { toggleFollow(follow); });
      actions.appendChild(follow);
      checkFollowing(follow);
      var msg = el("button", "btn", "Message");
      msg.type = "button";
      msg.title = "Open encrypted messaging";
      msg.addEventListener("click", function () {
        var env = document.querySelector("#findspMsg button, #findspMsg a");
        if (env) env.click();
      });
      actions.appendChild(msg);
    } else {
      var sign = el("button", "btn btn-primary", "Sign in to follow");
      sign.type = "button";
      sign.addEventListener("click", function () {
        AUTH.startLogin("/member/" + login + "/");
      });
      actions.appendChild(sign);
    }
    top.appendChild(actions);
    card.appendChild(top);

    var stats = el("div", "mb-stats");
    [["Following", p.following], ["Followers", p.followers],
     ["Projects", p.public_repos], ["Gists", p.public_gists]].forEach(function (pair) {
      var cell = el("div");
      cell.appendChild(el("b", null, String(pair[1] == null ? "…" : pair[1])));
      cell.appendChild(el("span", null, pair[0]));
      stats.appendChild(cell);
    });
    card.appendChild(stats);
    left.appendChild(card);

    var about = el("section", "wl-card mb-pad");
    about.appendChild(el("h3", "mb-sec-h", "On FIN-DSP"));
    about.appendChild(el("p", "mb-lede",
      "Wall, groups, tracks and projects for @" + p.login +
      " live inside FIN-DSP — the profile above is the same identity, in our wrapping."));
    var wallLink = link("/wall/?u=" + encodeURIComponent(p.login),
      "Open @" + p.login + "'s wall →");
    wallLink.className = "mb-wall-link";
    about.appendChild(wallLink);
    left.appendChild(about);

    var reposCard = el("section", "wl-card");
    var reposPad = el("div", "mb-pad");
    reposPad.appendChild(el("h3", "mb-sec-h", "Projects"));
    reposPad.appendChild(el("p", "mb-lede", "Loading projects…"));
    reposCard.appendChild(reposPad);
    reposCard.id = "mbRepos";
    right.appendChild(reposCard);

    grid.appendChild(left); grid.appendChild(right);
    root.appendChild(grid);
  }

  function loadRepos() {
    api("/users/" + encodeURIComponent(login) +
        "/repos?sort=updated&per_page=12&type=owner").then(function (r) {
      return r.ok ? r.json() : [];
    }).then(function (repos) {
      var card = document.getElementById("mbRepos");
      if (!card) return;
      card.innerHTML = "";
      var pad = el("div", "mb-pad");
      pad.appendChild(el("h3", "mb-sec-h", "Projects"));
      card.appendChild(pad);
      if (!repos.length) {
        pad.appendChild(el("p", "mb-lede", "No public projects yet."));
        return;
      }
      repos.forEach(function (repo) {
        var row = el("div", "mb-repo");
        var name = link("/discovery.html?project=" +
          encodeURIComponent(repo.full_name), repo.name);
        name.className = "mb-repo-name";
        row.appendChild(name);
        if (repo.fork) row.appendChild(el("span", "mb-chip", "Fork"));
        if (repo.description) row.appendChild(el("p", "mb-repo-desc", repo.description));
        var meta = [];
        if (repo.language) meta.push(repo.language);
        meta.push("★ " + (repo.stargazers_count || 0));
        meta.push("Updated " + fmtDate(repo.updated_at));
        row.appendChild(el("p", "mb-repo-meta", meta.join(" · ")));
        card.appendChild(row);
      });
    }).catch(function () { /* projects are best-effort */ });
  }

  function checkFollowing(btn) {
    api("/user/following/" + encodeURIComponent(login)).then(function (r) {
      if (r.status === 204) { btn.textContent = "Following"; btn.dataset.on = "1"; }
    }).catch(function () {});
  }
  function toggleFollow(btn) {
    var on = btn.dataset.on === "1";
    btn.disabled = true;
    api("/user/following/" + encodeURIComponent(login),
      { method: on ? "DELETE" : "PUT" }).then(function (r) {
      btn.disabled = false;
      if (r.status === 204) {
        btn.dataset.on = on ? "" : "1";
        btn.textContent = on ? "Follow" : "Following";
      } else {
        btn.textContent = "Sign in again to follow";
        btn.onclick = function () { AUTH.startLogin("/member/" + login + "/"); };
      }
    }).catch(function () { btn.disabled = false; });
  }

  /* ---------------- profile editor (own profile only) ---------------- */
  function openEditor() {
    if (!isOwn() || !profile) return;
    var old = document.getElementById("mbEditor");
    if (old) { old.scrollIntoView({ behavior: "smooth" }); return; }
    var p = profile;
    var card = el("section", "wl-card mb-pad mb-editor");
    card.id = "mbEditor";
    card.appendChild(el("h3", "mb-sec-h", "Edit profile"));
    card.appendChild(el("p", "mb-lede",
      "This edits your FIN-DSP profile identity. Changes save to your " +
      "account and show here, on your wall, and everywhere your name appears."));
    var fields = [
      ["name", "Display name", p.name || "", "text", 255],
      ["bio", "Bio", p.bio || "", "textarea", 160],
      ["company", "Company / crew", p.company || "", "text", 255],
      ["location", "Location", p.location || "", "text", 255],
      ["blog", "Website", p.blog || "", "url", 255],
      ["twitter_username", "X / Twitter username", p.twitter_username || "", "text", 50]
    ];
    var inputs = {};
    fields.forEach(function (f) {
      var wrap = el("label", "mb-field");
      wrap.appendChild(el("span", "mb-field-k", f[1]));
      var input = f[3] === "textarea" ? el("textarea") : el("input");
      if (f[3] !== "textarea") input.type = f[3];
      input.value = f[2]; input.maxLength = f[4];
      input.className = "mb-input";
      inputs[f[0]] = input;
      wrap.appendChild(input);
      card.appendChild(wrap);
    });
    var hireWrap = el("label", "mb-check");
    var hire = el("input"); hire.type = "checkbox"; hire.checked = !!p.hireable;
    hireWrap.appendChild(hire);
    hireWrap.appendChild(el("span", null, "Available for hire / commissions"));
    card.appendChild(hireWrap);

    var note = el("p", "mb-note", "");
    var row = el("div", "mb-actions");
    var save = el("button", "btn btn-primary", "Save profile");
    save.type = "button";
    var cancel = el("button", "btn", "Cancel");
    cancel.type = "button";
    cancel.addEventListener("click", function () { card.remove(); });
    save.addEventListener("click", function () {
      var body = { hireable: hire.checked };
      fields.forEach(function (f) { body[f[0]] = inputs[f[0]].value.trim(); });
      save.disabled = true; note.textContent = "Saving…";
      api("/user", { method: "PATCH", body: body }).then(function (r) {
        if (r.ok) return r.json();
        throw new Error("http" + r.status);
      }).then(function (updated) {
        profile = updated;
        renderProfile(); loadRepos();
        var done = el("p", "mb-note mb-ok", "Profile saved.");
        root.insertBefore(done, root.firstChild);
        setTimeout(function () { done.remove(); }, 4000);
      }).catch(function () {
        save.disabled = false;
        note.innerHTML = "";
        note.appendChild(document.createTextNode(
          "Saving needs one more permission from GitHub. "));
        var again = el("button", "btn", "Sign in again");
        again.type = "button";
        again.addEventListener("click", function () {
          AUTH.startLogin("/member/" + login + "/#edit");
        });
        note.appendChild(again);
      });
    });
    row.appendChild(save); row.appendChild(cancel);
    card.appendChild(row);
    card.appendChild(note);
    card.appendChild(el("p", "mb-note",
      "Avatar and username are managed on GitHub: "));
    var ghSettings = link("https://github.com/settings/profile",
      "github.com/settings/profile", true);
    card.lastChild.appendChild(ghSettings);
    root.appendChild(card);
    card.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (AUTH && AUTH.onAuthChange) AUTH.onAuthChange(function () {
    if (!login) login = loginFromUrl();
    render();
  });
  render();
})();
