---
title: "GitHub Discovery"
url: "/discovery.html"
---

<figure class="hero-asset" style="margin:0;"><picture><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/fin-dsp-discovery-hero.jpg" srcset="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/fin-dsp-discovery-hero-800.jpg 800w, https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/fin-dsp-discovery-hero.jpg 1920w" sizes="(max-width: 800px) 800px, 1920px" alt="FIN-DSP presents GitHub Discovery — audio software, discovered on GitHub" style="width:100%;height:auto;display:block;" loading="eager"></picture></figure>

GitHub Discovery is the GitHub projects feed — the audio software projects FIN-DSP discovers on GitHub, as they appear. Use the category filters to narrow to one kind of project, or the origin filter to see FIN-DSP's own projects versus community discoveries.

<section class="module" id="latest" aria-label="Latest projects">
  <div class="module-title">Latest Projects</div>
  <div class="module-body">
    <div class="art-search">
      <input type="search" id="projSearch" placeholder="Search project names…" aria-label="Search project names" />
    </div>
    <div class="view-toggle" role="group" aria-label="Project view">
      <span>View:</span>
      <button type="button" class="btn" id="projListView">List</button>
      <button type="button" class="btn is-active" id="projGridView">Grid</button>
    </div>
    <p class="art-note" id="projCatLine">Showing all categories</p>
    <p class="art-note" id="projOriginLine">Show: <a href="#latest" data-origin="" class="is-active" id="originAll">All projects</a> · <a href="#latest" data-origin="FIN-DSP" id="originOwn">FIN-DSP</a> · <a href="#latest" data-origin="Community" id="originCommunity">Community</a></p>
    <div id="projectList">
      <p class="art-note">Loading the latest projects…</p>
    </div>
    <div class="art-actions">
      <button type="button" class="btn" id="projPrev" disabled>&larr; Previous</button>
      <span class="art-page" id="projPage"></span>
      <button type="button" class="btn" id="projNext" disabled>Next &rarr;</button>
    </div>
  </div>
</section>
