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
    repoId: null,
    categories: null,      /* Map: lower-case category name -> { id, name } */
    view: "groups",        /* groups | list | thread | new */
    group: null,           /* active group object from config */
    discussionNumber: 0,
    thread: null,
    listItems: [],
    listCursor: null,
    listHasMore: false
  };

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

  function bootstrap() {
    if (state.categories) return Promise.resolve();
    return gql(BOOTSTRAP_QUERY, { owner: CFG.org, repo: CFG.repo }).then(function (data) {
      var repo = data && data.repository;
      if (!repo) throw new Error("The conversation home could not be found. Try again later.");
      state.repoId = repo.id;
      state.categories = {};
      (repo.discussionCategories.nodes || []).forEach(function (c) {
        state.categories[c.name.toLowerCase()] = c;
      });
    });
  }

  function categoryFor(group) {
    if (!state.categories) return null;
    return state.categories[(group.category || group.name).toLowerCase()] || null;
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
    "      id number title bodyHTML createdAt",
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

  /* ---------------- sign-in: shared module ---------------- */
  /* Device flow, token, header states and sign-out all live in
     findsp-auth.js. This page only reacts when the sign-in state
     changes (for example, the token expiring mid-session). */
  function handleAuthLoss() {
    state.categories = null;
    state.repoId = null;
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
      me.appendChild(link("/wall/", "Your wall"));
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

  function groupStatus(group, cat) {
    /* Order matters: signed-out visitors have not looked the categories
       up yet (that lookup needs a sign-in), so never call a group
       "not open yet" before knowing. */
    if (!signedIn()) return { open: false, line: "Sign in to read what's happening here and join in." };
    if (!state.categories) return { open: false, line: "Couldn't check this space right now — try signing out and back in." };
    if (!cat) return { open: false, line: "Not open yet — this space is ready here, but the conversation room behind it hasn't been set up yet. Check back soon." };
    return { open: true, line: "" };
  }

  function renderGroups() {
    clear();
    state.view = "groups";
    viewBox.appendChild(el("h2", "comm-h", "Pick a group"));
    viewBox.appendChild(el("p", "comm-lede", "Each app has its own space. Open one to see what's being talked about."));
    (CFG.groups || []).forEach(function (group) {
      var card = el("section", "comm-group");
      card.appendChild(el("h3", "comm-group-name", group.name));
      if (group.tagline) card.appendChild(el("p", "comm-group-tag", group.tagline));
      var links = el("p", "comm-group-links");
      if (group.portal) links.appendChild(link(group.portal, "Open the " + group.name + " portal"));
      card.appendChild(links);
      var cat = categoryFor(group);
      var st = groupStatus(group, cat);
      var statusLine = el("p", "comm-status", st.line);
      card.appendChild(statusLine);
      if (st.open) {
        var open = el("button", "btn", "Open the " + group.name + " group");
        open.type = "button";
        open.addEventListener("click", function () { showList(group); });
        card.appendChild(open);
      }
      viewBox.appendChild(card);
    });
    if (!(CFG.groups || []).length) {
      viewBox.appendChild(el("p", null, "No groups yet — the first one opens soon."));
    }
  }

  function showList(group) {
    state.group = group;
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
    var backLink = link("#", "← All groups");
    backLink.addEventListener("click", function (ev) { ev.preventDefault(); renderGroups(); });
    back.appendChild(backLink);
    viewBox.appendChild(back);
    viewBox.appendChild(el("h2", "comm-h", "Conversations in " + group.name));
    if (loading) viewBox.appendChild(el("p", null, "Loading…"));
    var cat = categoryFor(group);
    if (!cat) {
      viewBox.appendChild(el("p", null, "This space isn't open yet. Check back soon."));
      return;
    }
    gql(LIST_QUERY, {
      owner: CFG.org, name: CFG.repo, categoryId: cat.id,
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
    var backLink = link("#", "← All groups");
    backLink.addEventListener("click", function (ev) { ev.preventDefault(); renderGroups(); });
    back.appendChild(backLink);
    viewBox.appendChild(back);
    viewBox.appendChild(el("h2", "comm-h", "Conversations in " + group.name));
    var start = el("button", "btn btn-primary", "Start a conversation");
    start.type = "button";
    start.addEventListener("click", function () { showNew(group); });
    viewBox.appendChild(start);
    if (!state.listItems.length) {
      viewBox.appendChild(el("p", null, "No conversations yet — start the first one."));
      return;
    }
    var list = el("ul", "comm-list");
    state.listItems.forEach(function (item) {
      var li = el("li", "comm-item");
      var a = link("#", item.title);
      a.addEventListener("click", function (ev) { ev.preventDefault(); showThread(group, item.number); });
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

  function showThread(group, number) {
    state.group = group;
    state.discussionNumber = number;
    state.view = "thread";
    state.thread = null;
    clear();
    viewBox.appendChild(el("p", null, "Loading…"));
    gql(THREAD_QUERY, { owner: CFG.org, name: CFG.repo, number: number })
      .then(function (data) {
        state.thread = data.repository.discussion;
        if (!state.thread) throw new Error("That conversation could not be found. It may have been removed.");
        drawThread();
      })
      .catch(function (err) {
        if (err && err.expired) { handleAuthLoss(); return; }
        notice(err.message || "That conversation did not load. Try again.");
        state.view = "list";
        drawList();
      });
  }

  function drawThread() {
    clear();
    var group = state.group;
    var t = state.thread;
    var back = el("p", null);
    var backLink = link("#", "← All conversations in " + group.name);
    backLink.addEventListener("click", function (ev) { ev.preventDefault(); state.view = "list"; renderList(false); });
    back.appendChild(backLink);
    viewBox.appendChild(back);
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

  function showNew(group) {
    state.group = group;
    state.view = "new";
    clear();
    var back = el("p", null);
    var backLink = link("#", "← All conversations in " + group.name);
    backLink.addEventListener("click", function (ev) { ev.preventDefault(); state.view = "list"; renderList(false); });
    back.appendChild(backLink);
    viewBox.appendChild(back);
    viewBox.appendChild(el("h2", "comm-h", "Start a conversation in " + group.name));
    var form = el("div", "comm-new");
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
    var post = el("button", "btn btn-primary", "Post it");
    post.type = "button";
    post.addEventListener("click", function () {
      var t = title.value.trim();
      var b = body.value.trim();
      if (!t) { notice("Give your conversation a title first."); return; }
      if (!b) { notice("Write a few words about it first."); return; }
      var cat = categoryFor(group);
      if (!cat || !state.repoId) { notice("This space isn't open yet. Check back soon."); return; }
      post.disabled = true;
      notice("");
      gql(NEW_MUTATION, { repoId: state.repoId, categoryId: cat.id, title: t, body: b })
        .then(function (data) {
          var num = data.createDiscussion.discussion.number;
          showThread(group, num);
        })
        .catch(function (err) {
          post.disabled = false;
          notice(err.message || "Your conversation did not post. Try again.");
        });
    });
    form.appendChild(post);
    viewBox.appendChild(form);
  }

  /* ---------------- boot ---------------- */
  function renderAll() {
    renderAuth();
    if (!signedIn()) {
      renderGroups();
      return;
    }
    bootstrap().then(function () {
      if (state.view === "list" && state.group) renderList(true);
      else if (state.view === "thread" && state.group) showThread(state.group, state.discussionNumber);
      else if (state.view === "new" && state.group) showNew(state.group);
      else renderGroups();
    }).catch(function (err) {
      notice(err.message || "The groups did not load. Try again.");
      renderGroups();
    });
  }

  if (AUTH) AUTH.onAuthChange(function () {
    state.categories = null;
    state.repoId = null;
    renderAll();
  });
  renderAll();
})();
