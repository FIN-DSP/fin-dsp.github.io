/* CTPVerse theme bridge — ties the mdBook docs to the FIN-DSP site themes.
   The site and the docs share one origin (fin-dsp.github.io), so they share
   localStorage. The site saves the picked theme under `findsp-theme`; this
   script reads it and sets data-theme on the book's <html>, and themes.css
   (the site's 72 [data-theme] blocks) + ctpverse.css (mdBook vars mapped
   onto the site's vars) do the rest. Pick a theme on the main site and the
   docs follow it.

   Preview: ?theme=<key> shows the docs in that theme without saving it.
   mdBook's own 5-theme picker is hidden (see ctpverse.css) and its theme is
   pinned to coal, so it never fights the bridge. */
(function () {
    var root = document.documentElement;
    var DEFAULT_THEME = "midnight"; // CTP Midnight, the site default
    var MD_BOOK_THEMES = ["light", "rust", "coal", "navy", "ayu"];

    function themeIsDefined(name) {
        // A defined theme sets --page on <html> via its [data-theme] block.
        root.setAttribute("data-theme", name);
        var page = getComputedStyle(root).getPropertyValue("--page").trim();
        return page !== "";
    }

    function applyTheme(name) {
        if (!name || !themeIsDefined(name)) {
            name = DEFAULT_THEME;
            root.setAttribute("data-theme", name);
        }
        // Pin mdBook to coal so the ctpverse.css variable mapping stays live.
        try { localStorage.setItem("mdbook-theme", "coal"); } catch (e) {}
        root.classList.remove("light", "rust", "navy", "ayu");
        if (!root.classList.contains("coal")) root.classList.add("coal");
    }

    function savedTheme() {
        try { return localStorage.getItem("findsp-theme"); } catch (e) { return null; }
    }

    function paramTheme() {
        try {
            var m = /[?&]theme=([A-Za-z0-9-]+)/.exec(location.search);
            return m ? decodeURIComponent(m[1]) : null;
        } catch (e) { return null; }
    }

    // ?theme= previews without saving; otherwise follow the site's saved theme.
    var preview = paramTheme();
    applyTheme(preview || savedTheme() || DEFAULT_THEME);

    // Live follow: theme picked on the main site in another tab updates the book.
    window.addEventListener("storage", function (e) {
        if (e.key === "findsp-theme" && !paramTheme()) {
            applyTheme(e.newValue || DEFAULT_THEME);
        }
    });
})();

/* --- Site chrome theme picker (injected nav) ---
   The <select id="themeSelect"> in the site chrome above the book.
   Same key (findsp-theme) and VALID list as the main site, so a
   theme picked in the docs is the theme the site shows, and vice
   versa. Runs after applyTheme above, so the picker syncs to the
   theme that was just applied (including ?theme= previews). */
(function () {
    var select = document.getElementById('themeSelect');
    if (!select) return;
    var VALID = ['ctp-phase-i','club-ctp-light','club-ctp-medium','club-ctp-medium-dark','club-ctp-dark','calamares','eos','eos-light','eos-medium','eos-medium-dark','eos-dark','space-cadet-light','space-cadet-medium','space-cadet-medium-dark','space-cadet-dark','founder','founder-light','founder-medium','founder-medium-dark','founder-dark','midnight-blue','midnight','ctpeteams','ctpeteams-ii','ctpenn','ctpenn-ii','tecknotronic-psy','tecknotronic-matrix','ctpix','cdomain-light','cdomain-medium','cdomain-medium-dark','cdomain-dark','cdomain-singularity','cdomain-singularity-light','cdomain-singularity-medium','cdomain-singularity-medium-dark','cdomain-singularity-dark','frey-light','frey-medium','frey-medium-dark','frey-dark','light','medium','dark','nuke-dark','matrix','amber','catppuccin','cerulean','synthwave','dracula','nord','cyberpunk','tokyonight','solarized','void-signal','plasma-field','cathode-green','deep-current','convergence','convergence-light','convergence-medium','convergence-medium-dark','convergence-dark','corporate','l-files-dark','l-files-white','l-files-ctp-light','l-files-ctp-medium','l-files-ctp-medium-dark','l-files-ctp-dark'];
    function currentTheme() { return document.documentElement.getAttribute("data-theme") || "midnight"; }
    select.value = currentTheme();
    function onPick() {
        var name = select.value;
        if (VALID.indexOf(name) === -1) name = 'midnight';
        document.documentElement.setAttribute("data-theme", name);
        try { localStorage.setItem('findsp-theme', name); } catch (e) {}
        select.value = name;
    }
    select.addEventListener('change', onPick);
    select.addEventListener('input', onPick);
    window.addEventListener("storage", function (e) {
        if (e.key === 'findsp-theme') select.value = currentTheme();
    });
})();

/* --- Site chrome height: sidebar + menu-bar sit below the chrome ---
   The chrome (masthead + top nav) is at the top of the page and
   spans the full width, above both the sidebar and the content. Its
   height varies (the nav wraps on narrow screens), so measure the real
   rendered height and expose it as --ctp-chrome-height on <html>.
   ctpverse.css uses it for the sidebar top. Re-measured on resize,
   on font load (webfont metrics shift the masthead height), and on
   window load, so the offset tracks the real chrome at every width. */
(function () {
    var root = document.documentElement;
    function measure() {
        var chrome = document.querySelector('.ctp-site-chrome');
        if (!chrome) return;
        root.style.setProperty('--ctp-chrome-height', chrome.offsetHeight + 'px');
    }
    measure();
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(measure);
    }
    var resizeTimer = null;
    window.addEventListener('resize', function () {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(measure, 120);
    });
    window.addEventListener('load', measure);
})();
