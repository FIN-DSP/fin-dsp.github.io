// Populate the sidebar
//
// This is a script, and not included directly in the page, to control the total size of the book.
// The TOC contains an entry for each page, so if each page includes a copy of the TOC,
// the total size of the page becomes O(n**2).
class MDBookSidebarScrollbox extends HTMLElement {
    constructor() {
        super();
    }
    connectedCallback() {
        this.innerHTML = '<ol class="chapter"><li class="chapter-item expanded affix "><a href="introduction.html">Introduction</a></li><li class="chapter-item expanded affix "><li class="part-title">Using the site</li><li class="chapter-item expanded "><a href="home.html"><strong aria-hidden="true">1.</strong> Home</a></li><li class="chapter-item expanded "><a href="discovery.html"><strong aria-hidden="true">2.</strong> Discovery</a></li><li class="chapter-item expanded "><a href="syndication.html"><strong aria-hidden="true">3.</strong> Syndication</a></li><li class="chapter-item expanded "><a href="music.html"><strong aria-hidden="true">4.</strong> Music</a></li><li class="chapter-item expanded "><a href="sounds.html"><strong aria-hidden="true">5.</strong> Sounds</a></li><li class="chapter-item expanded "><a href="projects.html"><strong aria-hidden="true">6.</strong> Projects</a></li><li class="chapter-item expanded "><a href="in-development.html"><strong aria-hidden="true">7.</strong> In Development</a></li><li class="chapter-item expanded "><a href="research.html"><strong aria-hidden="true">8.</strong> Research</a></li><li class="chapter-item expanded "><a href="press-room.html"><strong aria-hidden="true">9.</strong> Press Room, Patreon and sponsors</a></li><li class="chapter-item expanded "><a href="trackers.html"><strong aria-hidden="true">10.</strong> Trackers</a></li><li class="chapter-item expanded "><a href="mod-player.html"><strong aria-hidden="true">11.</strong> Mod Player</a></li><li class="chapter-item expanded "><a href="about.html"><strong aria-hidden="true">12.</strong> About</a></li><li class="chapter-item expanded affix "><li class="part-title">Community</li><li class="chapter-item expanded "><a href="sign-in.html"><strong aria-hidden="true">13.</strong> Sign in</a></li><li class="chapter-item expanded "><a href="community.html"><strong aria-hidden="true">14.</strong> Community and groups</a></li><li class="chapter-item expanded "><a href="wall.html"><strong aria-hidden="true">15.</strong> Wall, profiles and messaging</a></li><li class="chapter-item expanded affix "><li class="part-title">The player</li><li class="chapter-item expanded "><a href="top-player.html"><strong aria-hidden="true">16.</strong> The top player bar</a></li><li class="chapter-item expanded "><a href="visuals.html"><strong aria-hidden="true">17.</strong> The visuals</a></li><li class="chapter-item expanded "><a href="not-a-net-station.html"><strong aria-hidden="true">18.</strong> Why FIN-DSP is not a net station</a></li><li class="chapter-item expanded affix "><li class="part-title">Reference</li><li class="chapter-item expanded "><a href="themes.html"><strong aria-hidden="true">19.</strong> Themes and page width</a></li></ol>';
        // Set the current, active page, and reveal it if it's hidden
        let current_page = document.location.href.toString();
        if (current_page.endsWith("/")) {
            current_page += "index.html";
        }
        var links = Array.prototype.slice.call(this.querySelectorAll("a"));
        var l = links.length;
        for (var i = 0; i < l; ++i) {
            var link = links[i];
            var href = link.getAttribute("href");
            if (href && !href.startsWith("#") && !/^(?:[a-z+]+:)?\/\//.test(href)) {
                link.href = path_to_root + href;
            }
            // The "index" page is supposed to alias the first chapter in the book.
            if (link.href === current_page || (i === 0 && path_to_root === "" && current_page.endsWith("/index.html"))) {
                link.classList.add("active");
                var parent = link.parentElement;
                if (parent && parent.classList.contains("chapter-item")) {
                    parent.classList.add("expanded");
                }
                while (parent) {
                    if (parent.tagName === "LI" && parent.previousElementSibling) {
                        if (parent.previousElementSibling.classList.contains("chapter-item")) {
                            parent.previousElementSibling.classList.add("expanded");
                        }
                    }
                    parent = parent.parentElement;
                }
            }
        }
        // Track and set sidebar scroll position
        this.addEventListener('click', function(e) {
            if (e.target.tagName === 'A') {
                sessionStorage.setItem('sidebar-scroll', this.scrollTop);
            }
        }, { passive: true });
        var sidebarScrollTop = sessionStorage.getItem('sidebar-scroll');
        sessionStorage.removeItem('sidebar-scroll');
        if (sidebarScrollTop) {
            // preserve sidebar scroll position when navigating via links within sidebar
            this.scrollTop = sidebarScrollTop;
        } else {
            // scroll sidebar to current active section when navigating via "next/previous chapter" buttons
            var activeSection = document.querySelector('#sidebar .active');
            if (activeSection) {
                activeSection.scrollIntoView({ block: 'center' });
            }
        }
        // Toggle buttons
        var sidebarAnchorToggles = document.querySelectorAll('#sidebar a.toggle');
        function toggleSection(ev) {
            ev.currentTarget.parentElement.classList.toggle('expanded');
        }
        Array.from(sidebarAnchorToggles).forEach(function (el) {
            el.addEventListener('click', toggleSection);
        });
    }
}
window.customElements.define("mdbook-sidebar-scrollbox", MDBookSidebarScrollbox);
