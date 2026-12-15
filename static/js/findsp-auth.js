/* FIN-DSP shared sign-in — the one login, top right, every page.
 *
 * Sign-in is GitHub's authorization-code flow with PKCE, through a
 * small Cloudflare Worker that does the code-to-token exchange:
 * the page redirects to GitHub, GitHub sends the browser back to
 * /community/ with a code, the page hands the code + verifier to the
 * Worker, the Worker swaps them for a token (the client secret lives
 * in the Worker's environment only, never in this repo or the
 * browser) and hands the token back. Worker:
 * https://findsp-auth.ctpenergy.workers.dev/exchange
 *
 * Dec 13, 2026: the earlier device flow did NOT work from a browser
 * page. GitHub's login endpoints (github.com/login/...) send no
 * Access-Control-Allow-Origin header and answer 404 to the CORS
 * OPTIONS preflight, so the browser blocked the request before GitHub
 * answered — verified by curl and by GitHub's own docs ("CORS
 * pre-flight requests (OPTIONS) are not supported at this time").
 * PKCE alone does not fix it either: the code-to-token exchange is
 * the same kind of POST to the same host, and GitHub's docs still
 * require client_secret for the exchange. Hence the Worker.
 *
 * The token lives in sessionStorage (same keys the Community page has
 * always used); closing the tab forgets it. Dec 13, 2026: a browser
 * whose sessionStorage writes throw (Brave site-data/Shields settings,
 * or a session quota filled by page caches) killed sign-in outright
 * with "This browser won't keep the sign-in step open." Storage is
 * now a fallback chain — sessionStorage (with cache-clearing retry on
 * quota), then localStorage in an expiry envelope (sign-in step
 * 15 minutes, session 12 hours), then memory for this page only.
 * The token is never written to a file, never put in a URL, and never
 * sent anywhere except api.github.com and the Worker above. Sign-out
 * clears every store.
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
 * When sign-in finishes, the browser goes back to the page that
 * asked for it (the wall gate, a composer prompt — deep links
 * preserved), or straight to the user's own wall (config `landing`,
 * default /wall/) when sign-in started anywhere else. Signing out
 * leaves the user on the page they were on.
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
  var VERIFIER_KEY = "findsp-pkce-verifier";
  var STATE_KEY = "findsp-pkce-state";
  var RETURN_KEY = "findsp-signin-return";
  var GRAPHQL_URL = "https://api.github.com/graphql";
  var AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
  var USER_URL = "https://api.github.com/user";
  var EXCHANGE_URL = CFG.authWorker || "https://findsp-auth.ctpenergy.workers.dev/exchange";
  var REDIRECT_URI = "https://fin-dsp.github.io/community/";
  var LANDING = CFG.landing || "/wall/";

  var mount = document.getElementById("findspAuth");
  if (!mount) return;

  var token = null;
  var user = null; /* { login, avatarUrl } */
  var listeners = [];

  /* ---------------- storage fallback chain ----------------
   * sessionStorage first (tab-scoped, forgotten on close). If writes
   * throw — storage blocked by browser settings, or quota filled by
   * page caches — clear our own caches and retry once, then fall back
   * to localStorage in an expiry envelope, then to memory. Every
   * write is verified by reading it back: a store that silently
   * drops writes (some privacy modes) must not pass as working. */
  var memoryStore = {};
  var STEP_TTL = 15 * 60 * 1000;        /* verifier/state/return */
  var SESSION_TTL = 12 * 60 * 60 * 1000; /* token/user fallback */

  function rawStore(which) {
    try { return which === "session" ? window.sessionStorage : window.localStorage; }
    catch (e) { return null; }
  }
  function clearOwnCaches() {
    var s = rawStore("session");
    if (!s) return;
    try {
      var drop = [];
      for (var i = 0; i < s.length; i++) {
        var k = s.key(i);
        if (k && k.indexOf("findsp-") === 0 &&
            k !== TOKEN_KEY && k !== USER_KEY &&
            k !== VERIFIER_KEY && k !== STATE_KEY && k !== RETURN_KEY) drop.push(k);
      }
      drop.forEach(function (k) { try { s.removeItem(k); } catch (e) {} });
    } catch (e) { /* ignore */ }
  }
  /* Returns "session" | "local" | "memory". */
  function storeSet(key, value, ttl) {
    var s = rawStore("session");
    if (s) {
      for (var attempt = 0; attempt < 2; attempt++) {
        try {
          s.setItem(key, value);
          if (s.getItem(key) === value) {
            var l0 = rawStore("local");
            if (l0) { try { l0.removeItem(key); } catch (e) {} }
            delete memoryStore[key];
            return "session";
          }
        } catch (e) { /* fall through to cache-clear retry */ }
        if (attempt === 0) clearOwnCaches();
      }
    }
    var l = rawStore("local");
    if (l) {
      try {
        var packed = JSON.stringify({ v: value, exp: Date.now() + ttl });
        l.setItem(key, packed);
        if (l.getItem(key) === packed) { delete memoryStore[key]; return "local"; }
      } catch (e) { /* fall through to memory */ }
    }
    memoryStore[key] = value;
    return "memory";
  }
  function storeGet(key) {
    var s = rawStore("session");
    if (s) {
      try {
        var v = s.getItem(key);
        if (v !== null && v !== undefined) return v;
      } catch (e) { /* try next store */ }
    }
    var l = rawStore("local");
    if (l) {
      try {
        var raw = l.getItem(key);
        if (raw !== null && raw !== undefined) {
          var env = null;
          try { env = JSON.parse(raw); } catch (e) { env = null; }
          if (env && typeof env.v === "string" && typeof env.exp === "number") {
            if (env.exp > Date.now()) return env.v;
            try { l.removeItem(key); } catch (e) {}
            return null;
          }
          /* Not our envelope: stale/foreign value, never trust it. */
          try { l.removeItem(key); } catch (e) {}
          return null;
        }
      } catch (e) { /* try memory */ }
    }
    return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
  }
  function storeRemove(key) {
    ["session", "local"].forEach(function (which) {
      var st = rawStore(which);
      if (st) { try { st.removeItem(key); } catch (e) {} }
    });
    delete memoryStore[key];
  }
  function clearAllAuthStores() {
    [TOKEN_KEY, USER_KEY, VERIFIER_KEY, STATE_KEY, RETURN_KEY].forEach(storeRemove);
  }

  token = storeGet(TOKEN_KEY) || null;
  var savedUser = storeGet(USER_KEY);
  try { user = savedUser ? JSON.parse(savedUser) : null; } catch (e) { user = null; }
  if (!token || !user || !user.login) {
    if (token || savedUser) { storeRemove(TOKEN_KEY); storeRemove(USER_KEY); }
    token = null; user = null;
  }
  /* A leftover sign-in step with no code coming back is stale: if it
     is older than the step TTL, drop it so it can never be replayed
     against a later return. Fresh ones are left for handleAuthReturn. */
  (function cleanStaleStep() {
    if (/[?&]code=/.test(window.location.search)) return;
    var at = parseInt(storeGet(STATE_KEY + "-at") || "0", 10);
    if (!at || Date.now() - at > STEP_TTL) {
      storeRemove(VERIFIER_KEY); storeRemove(STATE_KEY);
      storeRemove(STATE_KEY + "-at"); storeRemove(RETURN_KEY);
    }
  })();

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
    clearAllAuthStores();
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

  /* ---------------- sign-in: auth-code + PKCE via the Worker ---------------- */
  function base64Url(bytes) {
    var bin = "";
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return window.btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function randomString(length) {
    var bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    return base64Url(bytes);
  }
  function sha256Base64Url(text) {
    var data = new TextEncoder().encode(text);
    return window.crypto.subtle.digest("SHA-256", data).then(function (hash) {
      return base64Url(new Uint8Array(hash));
    });
  }

  /* startLogin(returnTo): where to land after sign-in. The gate and
     the composer prompts pass the page the user asked for (deep
     links included — /wall/?u=…, /community/renoise/?discussion=…),
     so signing in brings them back to it. With no argument, an
     inside page (wall / community) preserves itself the same way;
     anywhere else keeps the standing behavior — land on your wall.
     Only same-site paths are ever stored. */
  function startLogin(returnTo) {
    if (!CFG.clientId) {
      showPanelNote("Sign-in isn't set up on this page yet. Try again later.");
      renderHeader();
      return;
    }
    if (!window.crypto || !window.crypto.subtle || !window.crypto.getRandomValues) {
      showPanelNote("This browser can't do the secure sign-in step. Try a newer browser.");
      renderHeader();
      return;
    }
    var verifier = randomString(64);
    var state = randomString(32);
    /* The verifier/state must survive the round trip to GitHub, so
       memory alone is not enough: session or local (expiry envelope)
       must verifiably hold them before we leave the page. */
    var whereVerifier = storeSet(VERIFIER_KEY, verifier, STEP_TTL);
    var whereState = storeSet(STATE_KEY, state, STEP_TTL);
    storeSet(STATE_KEY + "-at", String(Date.now()), STEP_TTL);
    var dest = (typeof returnTo === "string") ? returnTo : null;
    if (!dest && /^\/(wall|community|member)\//.test(window.location.pathname)) {
      dest = window.location.pathname + window.location.search;
    }
    if (dest && dest.charAt(0) === "/" && dest.charAt(1) !== "/") {
      storeSet(RETURN_KEY, dest, STEP_TTL);
    } else {
      storeRemove(RETURN_KEY);
    }
    if (whereVerifier === "memory" || whereState === "memory" ||
        storeGet(VERIFIER_KEY) !== verifier || storeGet(STATE_KEY) !== state) {
      clearAllAuthStores();
      showPanelNote("This browser is blocking site storage, so sign-in can't start. Allow site data for fin-dsp.github.io (in Brave: Shields or site settings) and try again.");
      renderHeader();
      return;
    }
    sha256Base64Url(verifier).then(function (challenge) {
      var params = new URLSearchParams({
        client_id: CFG.clientId,
        redirect_uri: REDIRECT_URI,
        /* public_repo: post conversations, upload attachments.
           notifications: the masthead bell. user: Follow buttons
           and profile editing on the member page (PATCH /user;
           includes user:follow). Sessions signed in before these were
           added keep working — the bell and Follow buttons show a
           quiet "sign in again" hint until the next sign-in. */
        scope: "public_repo notifications user",
        code_challenge: challenge,
        code_challenge_method: "S256",
        state: state
      });
      window.location.href = AUTHORIZE_URL + "?" + params.toString();
    }).catch(function () {
      showPanelNote("The sign-in did not start. Try again.");
      renderHeader();
    });
  }

  /* Runs on every page load. GitHub only ever sends the browser back
   * to /community/, so this only fires there. */
  function handleAuthReturn() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) { return; }
    var code = params.get("code");
    var state = params.get("state");
    if (!code) {
      if (params.get("error")) {
        showPanelNote("Sign-in was cancelled on GitHub's side. Nothing was connected.");
        cleanAuthParams();
        renderHeader();
      }
      return;
    }
    var savedVerifier = storeGet(VERIFIER_KEY);
    var savedState = storeGet(STATE_KEY);
    storeRemove(VERIFIER_KEY);
    storeRemove(STATE_KEY);
    storeRemove(STATE_KEY + "-at");
    cleanAuthParams();
    if (!savedVerifier || !state || state !== savedState) {
      showPanelNote("That sign-in didn't come back right. Sign in again.");
      renderHeader();
      return;
    }
    /* One exchange per code: a re-run of this script (pjax, back
       button, refresh mid-exchange) must not burn the single-use
       code a second time and overwrite a success with a failure. */
    var spentKey = "findsp-code-spent";
    if (storeGet(spentKey) === code) return;
    storeSet(spentKey, code, STEP_TTL);
    fetch(EXCHANGE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        code: code,
        code_verifier: savedVerifier,
        redirect_uri: REDIRECT_URI
      })
    }).then(function (resp) {
      return resp.json().then(function (body) {
        if (!resp.ok || !body.access_token) {
          var err = new Error("exchange");
          err.ghError = (body && body.error) || ("http_" + resp.status);
          throw err;
        }
        return body.access_token;
      });
    }).then(function (newToken) {
      finishLogin(newToken);
    }).catch(function (err) {
      /* Say what actually failed (Dec 15, 2026: a generic "token
         didn't come back" hid the cause). A TypeError means the
         browser never reached the exchange (Shields / tracking
         protection blocking workers.dev); a GitHub error code means
         GitHub refused the code — expired/reused codes are the
         usual case and a fresh sign-in fixes them. */
      if (err && err.ghError) {
        showPanelNote("GitHub approved the sign-in, but refused the final step (" +
          err.ghError + "). Sign in again — a fresh approval fixes an expired code.");
      } else {
        showPanelNote("GitHub approved the sign-in, but this browser blocked the final step. Allow site data / lower Shields for fin-dsp.github.io and sign in again.");
      }
      renderHeader();
    });
  }

  function cleanAuthParams() {
    try {
      var url = new URL(window.location.href);
      url.searchParams.delete("code");
      url.searchParams.delete("state");
      url.searchParams.delete("error");
      url.searchParams.delete("error_description");
      url.searchParams.delete("iss");
      window.history.replaceState(null, "", url.toString());
    } catch (e) { /* ignore */ }
  }

  function finishLogin(newToken) {
    token = newToken;
    fetch(USER_URL, { headers: { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + newToken } })
      .then(function (resp) {
        if (!resp.ok) throw new Error("signed-in");
        return resp.json();
      })
      .then(function (me) {
        user = { login: me.login, avatarUrl: me.avatar_url };
        var whereToken = storeSet(TOKEN_KEY, newToken, SESSION_TTL);
        var whereUser = storeSet(USER_KEY, JSON.stringify(user), SESSION_TTL);
        renderHeader();
        notify();
        if (whereToken === "memory" || whereUser === "memory") {
          /* Navigating would lose the session: stay here, signed in
             for this page, and say so plainly. */
          showPanelNote("You're signed in for this page only — this browser is blocking site storage, so it can't be kept. Allow site data for fin-dsp.github.io to stay signed in.");
          renderHeader();
          return;
        }
        /* Land back on the page that asked for sign-in (the gate and
           the composer prompts store it), else on your own wall. */
        var dest = storeGet(RETURN_KEY);
        storeRemove(RETURN_KEY);
        window.location.href =
          (dest && dest.charAt(0) === "/" && dest.charAt(1) !== "/") ? dest : LANDING;
      })
      .catch(function () {
        token = null;
        user = null;
        showPanelNote("Signed in, but GitHub did not hand back your profile. Try signing in again.");
        renderHeader();
      });
  }

  function signOut() {
    signOutInPlace();
  }

  /* ---------------- header rendering ---------------- */
  var panelNote = "";
  function showPanelNote(msg) { panelNote = msg || ""; }

  function renderHeader() {
    mount.textContent = "";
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
      var wall = link(LANDING, "My Wall");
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
    /* Not addEventListener("click", startLogin): that passes the
       click event as returnTo, which threw on dest.charAt and was
       misreported as a storage failure (Dec 13, 2026). */
    btn.addEventListener("click", function () { startLogin(); });
    mount.appendChild(btn);
  }

  /* Multi-tab: when the session lives in the localStorage fallback,
     sign-in/out in another tab reflects here. SessionStorage is
     tab-scoped by design and needs no sync. */
  window.addEventListener("storage", function (ev) {
    if (ev.key !== TOKEN_KEY && ev.key !== USER_KEY) return;
    var t = storeGet(TOKEN_KEY) || null;
    var u = null;
    try { u = JSON.parse(storeGet(USER_KEY) || "null"); } catch (e) { u = null; }
    if (!t || !u || !u.login) { t = null; u = null; }
    if (t !== token || (u && u.login) !== (user && user.login)) {
      token = t; user = u;
      renderHeader();
      notify();
    }
  });

  handleAuthReturn();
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
