/* FIN-DSP shared sign-in — the one login, top right, every page.
 *
 * Static only. Sign-in is GitHub's device flow (code login): the page
 * asks GitHub for a code, the user types it at github.com/device, the
 * page polls GitHub for the token. No server of ours, no secret.
 *
 * Dec 13, 2026: the device flow does NOT work from a browser page.
 * GitHub's login endpoints (github.com/login/...) send no
 * Access-Control-Allow-Origin header and answer 404 to the CORS
 * OPTIONS preflight, so the browser blocks the request before GitHub
 * answers — verified by curl and by GitHub's own docs ("CORS
 * pre-flight requests (OPTIONS) are not supported at this time").
 * The authorization-code flow with PKCE does not fix it either: the
 * code-to-token exchange is the same kind of POST to the same host,
 * and GitHub's docs still require client_secret for the exchange.
 * Any working sign-in needs a tiny server-side token exchange (the
 * secret lives there, never in this repo). Until the project owner
 * decides on that piece, startLogin fails with a plain-language note
 * saying so. Everything else in this module is unchanged.
 *
 * The token lives in sessionStorage only (same keys the Community page
 * has always used). It is never written to a file, never put in a URL,
 * and never sent anywhere except api.github.com and github.com/login.
 * Closing the tab forgets it.
 *
 * Loaded on every page. It renders the header sign-in area
 * (#findspAuth) and offers a tiny API other sections use:
 *   FIN_DSP_AUTH.signedIn() / getToken() / getUser()
 *   FIN_DSP_AUTH.startLogin() / signOut()
 *   FIN_DSP_AUTH.onAuthChange(fn)   — called whenever sign-in state changes
 *   FIN_DSP_AUTH.authFetch(url, opts) — fetch with the token; a 401 signs
 *     the user out in place and rejects with an "expired" error
 *   FIN_DSP_AUTH.gql(query, variables) — GraphQL with the token
 *
 * When sign-in finishes, the browser goes straight to the user's own
 * wall (config `landing`, default /wall/). Signing out leaves the user
 * on the page they were on.
 *
 * Plain language on purpose: the people using this are tracker
 * musicians, not GitHub users. GitHub words never appear in anything
 * the user reads. The one GitHub touchpoint is "Sign in with GitHub".
 */
(function () {
  "use strict";

  var CFG = window.FIN_DSP_COMMUNITY_CONFIG || {};
  var TOKEN_KEY = "findsp-community-token";
  var USER_KEY = "findsp-community-user";
  var GRAPHQL_URL = "https://api.github.com/graphql";
  var DEVICE_CODE_URL = "https://github.com/login/device/code";
  var ACCESS_TOKEN_URL = "https://github.com/login/oauth/access_token";
  var USER_URL = "https://api.github.com/user";
  var VERIFY_URL = "https://github.com/device";
  var LANDING = CFG.landing || "/wall/";

  var mount = document.getElementById("findspAuth");
  if (!mount) return;

  var token = null;
  var user = null; /* { login, avatarUrl } */
  var login = null; /* { userCode, deviceCode, interval, expiresAt, timer } */
  var listeners = [];

  try {
    token = window.sessionStorage.getItem(TOKEN_KEY) || null;
    var savedUser = window.sessionStorage.getItem(USER_KEY);
    user = savedUser ? JSON.parse(savedUser) : null;
    if (token && !user) { token = null; }
  } catch (e) { token = null; user = null; }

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

  function signedIn() { return !!token && !!user; }
  function getToken() { return token; }
  function getUser() { return user; }

  function notify() {
    listeners.slice().forEach(function (fn) {
      try { fn(); } catch (e) { /* a listener must never break sign-in */ }
    });
  }
  function onAuthChange(fn) {
    if (typeof fn === "function") listeners.push(fn);
  }

  /* ---------------- API with the token ---------------- */
  function signOutInPlace() {
    token = null;
    user = null;
    try {
      window.sessionStorage.removeItem(TOKEN_KEY);
      window.sessionStorage.removeItem(USER_KEY);
    } catch (e) { /* ignore */ }
    renderHeader();
    notify();
  }

  function authFetch(url, opts) {
    opts = opts || {};
    var headers = {};
    var k;
    if (opts.headers) for (k in opts.headers) headers[k] = opts.headers[k];
    headers["Accept"] = "application/vnd.github+json";
    if (token) headers["Authorization"] = "Bearer " + token;
    return fetch(url, {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body
    }).then(function (resp) {
      if (resp.status === 401 && token) {
        signOutInPlace();
        var err = new Error("Your sign-in expired. Sign in again and it will work.");
        err.expired = true;
        throw err;
      }
      return resp;
    });
  }

  function gql(query, variables) {
    return authFetch(GRAPHQL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: query, variables: variables || {} })
    }).then(function (resp) {
      return resp.json().then(function (body) {
        if (!resp.ok) {
          var err = new Error("Something went wrong talking to GitHub. Try again.");
          if (resp.status === 403) err.message = "GitHub is busy right now — wait a minute and try again.";
          throw err;
        }
        if (body.errors && body.errors.length) {
          var m = body.errors[0].message || "";
          if (/could not resolve to a discussion/i.test(m)) throw new Error("That conversation could not be found. It may have been removed.");
          if (/could not resolve to a repository/i.test(m)) throw new Error("The conversation home could not be found. Try again later.");
          throw new Error(m || "GitHub did not accept that. Try again.");
        }
        return body.data;
      });
    });
  }

  /* ---------------- sign-in: device flow ---------------- */
  function stopLoginPoll() {
    if (login && login.timer) window.clearTimeout(login.timer);
    login = null;
  }

  function startLogin() {
    if (login) return; /* a code is already showing */
    if (!CFG.clientId) {
      showPanelNote("Sign-in isn't set up on this page yet. Try again later.");
      return;
    }
    fetch(DEVICE_CODE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ client_id: CFG.clientId, scope: "public_repo" })
    }).then(function (resp) {
      return resp.json().then(function (body) {
        if (!resp.ok) throw new Error("GitHub did not start the sign-in. Try again.");
        return body;
      });
    }).then(function (body) {
      login = {
        userCode: body.user_code,
        deviceCode: body.device_code,
        interval: (body.interval || 5) * 1000,
        expiresAt: Date.now() + (body.expires_in || 900) * 1000,
        timer: null
      };
      renderHeader();
      try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { window.scrollTo(0, 0); }
      pollForToken();
    }).catch(function (err) {
      /* A failed fetch rejects with a TypeError and no response at all:
         the browser blocked the request before GitHub could answer
         (GitHub's login endpoints send no CORS headers and 404 the
         OPTIONS preflight — verified Dec 13, 2026). Say so plainly
         instead of a bare "try again". A non-TypeError means GitHub
         answered and refused, which is a different failure. */
      if (err instanceof TypeError) {
        showPanelNote("GitHub did not answer the sign-in request from this page — the browser blocked it before it arrived. Sign-in needs a small server piece before it can work. Your GitHub account is untouched.");
      } else {
        showPanelNote("The sign-in did not start. Try again.");
      }
      renderHeader();
    });
  }

  function pollForToken() {
    if (!login) return;
    if (Date.now() > login.expiresAt) {
      stopLoginPoll();
      showPanelNote("That code ran out — codes last 15 minutes. Sign in again for a fresh one.");
      renderHeader();
      return;
    }
    fetch(ACCESS_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        client_id: CFG.clientId,
        device_code: login.deviceCode,
        grant_type: "urn:ietf:params:oauth:grant-type:device_code"
      })
    }).then(function (resp) { return resp.json(); }).then(function (body) {
      if (!login) return; /* cancelled while waiting */
      if (body.access_token) {
        finishLogin(body.access_token);
        return;
      }
      var err = body.error || "";
      if (err === "authorization_pending") {
        login.timer = window.setTimeout(pollForToken, login.interval);
      } else if (err === "slow_down") {
        login.interval += 5000;
        login.timer = window.setTimeout(pollForToken, login.interval);
      } else if (err === "expired_token") {
        stopLoginPoll();
        showPanelNote("That code ran out — codes last 15 minutes. Sign in again for a fresh one.");
        renderHeader();
      } else if (err === "access_denied") {
        stopLoginPoll();
        showPanelNote("Sign-in was cancelled on GitHub's side. Nothing was connected.");
        renderHeader();
      } else {
        stopLoginPoll();
        showPanelNote("The sign-in did not finish. Try again.");
        renderHeader();
      }
    }).catch(function () {
      if (!login) return;
      login.timer = window.setTimeout(pollForToken, login.interval);
    });
  }

  function finishLogin(newToken) {
    stopLoginPoll();
    token = newToken;
    fetch(USER_URL, { headers: { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + newToken } })
      .then(function (resp) {
        if (!resp.ok) throw new Error("signed-in");
        return resp.json();
      })
      .then(function (me) {
        user = { login: me.login, avatarUrl: me.avatar_url };
        try {
          window.sessionStorage.setItem(TOKEN_KEY, newToken);
          window.sessionStorage.setItem(USER_KEY, JSON.stringify(user));
        } catch (e) { /* storage unavailable: stay signed in for this page only */ }
        renderHeader();
        notify();
        /* Land on your own wall. */
        window.location.href = LANDING;
      })
      .catch(function () {
        token = null;
        user = null;
        showPanelNote("Signed in, but GitHub did not hand back your profile. Try signing in again.");
        renderHeader();
      });
  }

  function signOut() {
    stopLoginPoll();
    signOutInPlace();
  }

  /* ---------------- header rendering ---------------- */
  var panelNote = "";
  function showPanelNote(msg) { panelNote = msg || ""; }

  function renderHeader() {
    mount.textContent = "";
    if (login) {
      var box = el("div", "auth-code");
      box.appendChild(el("p", "auth-code-label", "Your sign-in code"));
      box.appendChild(el("p", "auth-code-value", login.userCode));
      var how = el("p", null, "Open ");
      how.appendChild(link(VERIFY_URL, "github.com/device", true));
      how.appendChild(document.createTextNode(" in a new tab and type this code. This page signs you in by itself once you do."));
      box.appendChild(how);
      box.appendChild(el("p", "auth-wait", "Waiting for your code…"));
      var cancel = el("button", "auth-cancel", "Cancel sign-in");
      cancel.type = "button";
      cancel.addEventListener("click", function () {
        stopLoginPoll();
        showPanelNote("");
        renderHeader();
      });
      box.appendChild(cancel);
      mount.appendChild(box);
      return;
    }
    if (panelNote) {
      mount.appendChild(el("p", "auth-note", panelNote));
      showPanelNote("");
    }
    if (signedIn()) {
      var me = el("div", "auth-me");
      if (user.avatarUrl) {
        var img = el("img", "auth-avatar");
        img.src = user.avatarUrl;
        img.alt = "";
        img.addEventListener("error", function () { img.remove(); });
        me.appendChild(img);
      }
      var name = el("span", "auth-name", user.login);
      me.appendChild(name);
      var wall = link(LANDING, "Your wall");
      wall.className = "auth-wall";
      me.appendChild(wall);
      var out = el("button", "auth-signout", "Sign out");
      out.type = "button";
      out.title = "Signs you out of FIN-DSP only — your GitHub account is untouched";
      out.addEventListener("click", signOut);
      me.appendChild(out);
      mount.appendChild(me);
      return;
    }
    var btn = el("button", "signin-btn", "Sign in with GitHub");
    btn.type = "button";
    btn.addEventListener("click", startLogin);
    mount.appendChild(btn);
  }

  renderHeader();

  window.FIN_DSP_AUTH = {
    signedIn: signedIn,
    getToken: getToken,
    getUser: getUser,
    startLogin: startLogin,
    signOut: signOut,
    onAuthChange: onAuthChange,
    authFetch: authFetch,
    gql: gql
  };
})();
