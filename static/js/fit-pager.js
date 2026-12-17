/* Fit pager — syndication news areas (Resofactor, Dec 17, 2026:
   "Discovery should NEVER go past bottom of right column or any
   news sections/article").

   The centre column must never run past the bottom of the right
   column. News cards are shown one page at a time: cards are
   revealed one by one and the page stops BEFORE the card that
   would push the centre column below the right column's bottom
   (measured live, sources module below the list included).
   Previous/Next walk the pages; nothing is removed from the
   page, hidden cards are simply on another page.

   Below the three-column breakpoint the right column stacks
   under the centre, so there is no side-by-side bottom to
   respect — a plain 10-per-page pager applies instead. */
(function () {
  var listEl = document.getElementById('syndList');
  if (!listEl) return;
  var cards = Array.prototype.slice.call(
    listEl.querySelectorAll('.synd-card'));
  if (!cards.length) return;
  var prevBtn = document.getElementById('syndPrev');
  var nextBtn = document.getElementById('syndNext');
  var pageEl = document.getElementById('syndPage');
  var MOBILE_PAGE = 10;
  var start = 0;
  var history = [];
  var onPage = 0;

  function sideBySide() {
    var center = document.querySelector('.col-center');
    var right = document.querySelector('.col-right');
    if (!center || !right) return false;
    /* Three-column layout only (main.css stacks the right column
       full-width at <=1080px): the right column must actually sit
       to the right of the centre column. */
    return right.getBoundingClientRect().left >
      center.getBoundingClientRect().left + 10;
  }
  function pastRightBottom() {
    var center = document.querySelector('.col-center');
    var right = document.querySelector('.col-right');
    if (!center || !right) return false;
    return center.getBoundingClientRect().bottom >
      right.getBoundingClientRect().bottom + 1;
  }

  function render() {
    if (start >= cards.length) {
      start = history.length ? history[history.length - 1] : 0;
    }
    if (start < 0) start = 0;
    cards.forEach(function (c) { c.style.display = 'none'; });
    var enforce = sideBySide();
    var max = enforce ? cards.length - start
                      : Math.min(MOBILE_PAGE, cards.length - start);
    var count = 0;
    while (count < max) {
      cards[start + count].style.display = '';
      count++;
      if (enforce && pastRightBottom()) {
        if (count > 1) {
          /* This card is the one that runs past the right
             column — it belongs on the next page. */
          cards[start + count - 1].style.display = 'none';
          count--;
        }
        break;
      }
    }
    onPage = count;
    if (prevBtn) prevBtn.disabled = !history.length;
    if (nextBtn) nextBtn.disabled = start + count >= cards.length;
    if (pageEl) {
      pageEl.textContent = 'Page ' + (history.length + 1) +
        ' · ' + (start + 1) + '–' + (start + count) +
        ' of ' + cards.length;
    }
  }
  function scrollToList() {
    var mod = listEl.closest ? listEl.closest('.module') : null;
    if (mod && mod.scrollIntoView) mod.scrollIntoView({ block: 'start' });
  }
  if (prevBtn) prevBtn.addEventListener('click', function () {
    if (!history.length) return;
    start = history.pop();
    render();
    scrollToList();
  });
  if (nextBtn) nextBtn.addEventListener('click', function () {
    if (start + onPage >= cards.length) return;
    history.push(start);
    start += onPage;
    render();
    scrollToList();
  });

  /* Re-fit when anything that changes column heights lands:
     window resize, late images/fonts (load), the radio station
     list and Featured card filling in, theme/width switches. */
  var timer = null;
  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(render, 200);
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  setTimeout(render, 1200);
  var mo = null;
  if (window.MutationObserver) {
    mo = new MutationObserver(schedule);
    mo.observe(document.documentElement,
      { attributes: true, attributeFilter: ['data-theme', 'data-width'] });
  }
  var ro = null;
  var rightCol = document.querySelector('.col-right');
  if (window.ResizeObserver && rightCol) {
    ro = new ResizeObserver(schedule);
    ro.observe(rightCol);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(schedule);
  }
  if (window.__findspTeardowns) window.__findspTeardowns.push(function () {
    window.removeEventListener('resize', schedule);
    window.removeEventListener('load', schedule);
    if (timer) { clearTimeout(timer); timer = null; }
    if (mo) mo.disconnect();
    if (ro) ro.disconnect();
  });

  render();
})();
