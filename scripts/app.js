/* ==========================================================================
   Western Mindanao State University (WMSU) Application Controller
   Handles routing, scroll-aware header, gentle hero parallax, editorial
   reveals, search, college filtering, governance tabs, and accessible modals.
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.WMSU_DATA;
  const header = document.getElementById('site-header');
  const heroMedia = document.getElementById('hero-parallax');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activePage = 'home';
  let activeCluster = 'All';
  let activeNewsCategory = 'All';

  const imgSrc = (key) => (DATA.images[key] || DATA.images.heroCampus);

  // ------------------------------------------------------------------------
  // 1. Scroll-Aware Header & Gentle Hero Parallax
  // ------------------------------------------------------------------------
  function updateHeaderState() {
    if (!header) return;
    const solid = activePage !== 'home' || window.scrollY > 48;
    header.classList.toggle('is-solid', solid);
  }

  function updateParallax() {
    if (prefersReducedMotion || !heroMedia || activePage !== 'home') return;
    const y = Math.min(window.scrollY, 720);
    heroMedia.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateHeaderState();
      updateParallax();
      ticking = false;
    });
  }, { passive: true });

  // ------------------------------------------------------------------------
  // 2. Staggered Editorial Reveal Observer
  // ------------------------------------------------------------------------
  const revealObserver = !prefersReducedMotion && 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' })
    : null;

  function observeReveals(scope = document) {
    scope.querySelectorAll('.reveal').forEach((el) => {
      if (!revealObserver) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  // ------------------------------------------------------------------------
  // 3. Overlays (Menu & Search)
  // ------------------------------------------------------------------------
  function closeOverlays() {
    document.getElementById('menu-overlay')?.classList.remove('is-open');
    document.getElementById('search-modal')?.classList.remove('is-open');
    document.getElementById('menu-trigger')?.setAttribute('aria-expanded', 'false');
    closeAllDropdowns();
    document.body.style.overflow = '';
  }

  function closeAllDropdowns() {
    document.querySelectorAll('.nav-dropdown.is-open').forEach((dd) => {
      dd.classList.remove('is-open');
      dd.querySelector('[data-dropdown-toggle]')?.setAttribute('aria-expanded', 'false');
    });
  }

  function populateCollegeJumpDropdown() {
    const sel = document.getElementById('home-college-jump');
    if (!sel) return;
    sel.innerHTML = '<option value="">Select a college to open...</option>' +
      DATA.colleges.map((c) => `<option value="${c.id}">${c.acronym} | ${c.name}</option>`).join('');
  }

  function openMenu() {
    closeOverlays();
    const overlay = document.getElementById('menu-overlay');
    if (!overlay) return;
    overlay.classList.add('is-open');
    document.getElementById('menu-trigger')?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    document.getElementById('menu-close')?.focus();
  }

  function openSearch() {
    closeOverlays();
    const modal = document.getElementById('search-modal');
    if (!modal) return;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('global-search-input')?.focus(), 40);
  }

  // ------------------------------------------------------------------------
  // 4. Client-Side Navigation (Supports Hash Routing for Direct Links)
  // ------------------------------------------------------------------------
  function navigateTo(pageId, pushHash = true) {
    closeOverlays();
    const target = document.getElementById(`view-${pageId}`) || document.getElementById('view-home');
    activePage = target.id.replace('view-', '');

    document.querySelectorAll('.page-view').forEach((v) => v.classList.add('hidden'));
    target.classList.remove('hidden');

    document.querySelectorAll('.nav-item').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.page === activePage);
    });

    if (activePage !== 'services') {
      document.querySelectorAll('#persistent-portals-strip .portal-item').forEach((item) => {
        item.classList.remove('is-active');
      });
    }

    if (pushHash) {
      const nextHash = activePage === 'home' ? '#home' : `#${activePage}`;
      if (window.location.hash !== nextHash) {
        history.pushState(null, '', nextHash);
      }
    }

    updateHeaderState();
    observeReveals(target);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }

  // ------------------------------------------------------------------------
  // 5. Dynamic Renderers
  // ------------------------------------------------------------------------
  function renderHomeNews() {
    const featuredEl = document.getElementById('home-news-featured');
    const listEl = document.getElementById('home-news-list');
    if (!featuredEl || !listEl) return;

    const lead = DATA.news[0];
    featuredEl.innerHTML = `
      <div class="news-featured-media">
        <img src="${imgSrc(lead.image)}" alt="${lead.title}" loading="lazy" />
      </div>
      <div class="news-meta">${lead.category} <span>| ${lead.date}</span></div>
      <button type="button" class="news-featured-title" data-article="${lead.id}">${lead.title}</button>
      <p class="news-excerpt">${lead.excerpt}</p>
      <button type="button" class="btn-quiet" data-article="${lead.id}">Read full story</button>
    `;

    listEl.innerHTML = DATA.news.slice(1).map((item) => `
      <article class="news-row">
        <img class="news-row-thumb" src="${imgSrc(item.image)}" alt="${item.title}" loading="lazy" />
        <div>
          <div class="news-meta">${item.category} <span>| ${item.date}</span></div>
          <button type="button" class="news-row-title" data-article="${item.id}">${item.title}</button>
        </div>
      </article>
    `).join('');
  }

  function renderHomeColleges() {
    const grid = document.getElementById('home-colleges-grid');
    if (!grid) return;
    const q = (document.getElementById('home-college-search')?.value || '').toLowerCase().trim();

    const matches = DATA.colleges.filter((c) => {
      const okCluster = activeCluster === 'All' || c.cluster === activeCluster;
      const okQuery = !q ||
        c.name.toLowerCase().includes(q) ||
        c.acronym.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.programs.some((p) => p.title.toLowerCase().includes(q));
      return okCluster && okQuery;
    });

    if (!matches.length) {
      grid.innerHTML = `<div class="college-cell" style="grid-column: 1 / -1;"><p class="college-summary">No colleges matched "${q}". Try clearing the search filter.</p></div>`;
      return;
    }

    grid.innerHTML = matches.map((c) => `
      <button type="button" class="college-cell" data-college="${c.id}">
        <div>
          <div class="college-meta-row">
            <span class="college-acronym">${c.acronym}</span>
            <span class="college-cluster">${c.cluster}</span>
          </div>
          <h3 class="college-name">${c.name}</h3>
          <p class="college-summary">${c.summary}</p>
        </div>
        <span class="college-link-label">Explore programs</span>
      </button>
    `).join('');
  }

  function renderAcademicsDirectory() {
    const grid = document.getElementById('academics-colleges-grid');
    if (!grid) return;
    const q = (document.getElementById('acad-search')?.value || '').toLowerCase().trim();
    const matches = DATA.colleges.filter((c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.acronym.toLowerCase().includes(q) ||
      c.programs.some((p) => p.title.toLowerCase().includes(q))
    );
    const count = document.getElementById('acad-count');
    if (count) count.textContent = `${matches.length} Academic Units`;

    grid.innerHTML = matches.map((c) => `
      <button type="button" class="college-cell" data-college="${c.id}">
        <div>
          <div class="college-meta-row">
            <span class="college-acronym">${c.acronym}</span>
            <span class="college-cluster">${c.cluster}</span>
          </div>
          <h3 class="college-name">${c.name}</h3>
          <p class="college-summary">${c.summary}</p>
        </div>
        <span class="college-link-label">${c.programs.length} listed program${c.programs.length === 1 ? '' : 's'}</span>
      </button>
    `).join('');
  }

  function openCollege(collegeId) {
    const col = DATA.colleges.find((c) => c.id === collegeId) || DATA.colleges[0];
    document.getElementById('college-breadcrumb').textContent = col.name;
    document.getElementById('college-acronym').textContent = `${col.acronym} | ${col.cluster}`;
    document.getElementById('college-title').textContent = col.name;
    document.getElementById('college-overview').textContent = col.overview;
    const img = document.getElementById('college-hero-img');
    if (img) {
      img.src = imgSrc(col.image);
      img.alt = col.name;
    }
    document.getElementById('college-programs').innerHTML = col.programs.map((p) => `
      <div class="program-row">
        <div class="program-title">${p.title}</div>
        <div class="program-note">${p.note}</div>
      </div>
    `).join('');
    navigateTo('college');
  }

  function renderNewsArchive() {
    const grid = document.getElementById('news-archive-grid');
    if (!grid) return;
    const items = activeNewsCategory === 'All'
      ? DATA.news
      : DATA.news.filter((n) => n.category === activeNewsCategory);

    grid.innerHTML = items.map((n) => `
      <article class="college-cell" style="cursor:default;">
        <div>
          <img src="${imgSrc(n.image)}" alt="${n.title}" style="width:100%;aspect-ratio:16/10;object-fit:cover;margin-bottom:1rem;" loading="lazy" />
          <div class="news-meta">${n.category} <span>| ${n.date}</span></div>
          <h2 class="college-name">${n.title}</h2>
          <p class="college-summary">${n.excerpt}</p>
        </div>
        <button type="button" class="btn-quiet" data-article="${n.id}" style="align-self:flex-start;">Read article</button>
      </article>
    `).join('');
  }

  function openArticle(articleId) {
    const art = DATA.news.find((n) => n.id === Number(articleId)) || DATA.news[0];
    document.getElementById('article-breadcrumb').textContent = art.category;
    document.getElementById('article-kicker').textContent = `${art.category} | ${art.date}`;
    document.getElementById('article-title').textContent = art.title;
    document.getElementById('article-author').textContent = `By ${art.author}`;
    const img = document.getElementById('article-image');
    if (img) {
      img.src = imgSrc(art.image);
      img.alt = art.title;
    }
    document.getElementById('article-caption').textContent = art.caption;
    document.getElementById('article-body').innerHTML = art.paragraphs.map((p) => `<p>${p}</p>`).join('');

    document.getElementById('article-related').innerHTML = DATA.news
      .filter((n) => n.id !== art.id)
      .map((r) => `
        <button type="button" class="notice-item" data-article="${r.id}">
          <div>
            <div class="notice-tag">${r.category}</div>
            <div class="notice-title">${r.title}</div>
            <div class="notice-date">${r.date}</div>
          </div>
        </button>
      `).join('');

    navigateTo('article');
  }

  function openGovernance(tabKey) {
    const data = DATA.governance[tabKey] || DATA.governance.transparency;
    document.querySelectorAll('.gov-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.govTab === tabKey);
    });
    const host = document.getElementById('gov-content');
    if (host) {
      host.innerHTML = `
        <span class="eyebrow">${data.legalBasis || 'Statutory Compliance'}</span>
        <h2 class="section-title" style="font-size:2rem;margin-bottom:0.5rem;">${data.title}</h2>
        <p class="section-lead" style="margin-top:0;margin-bottom:1.25rem;font-size:1rem;">${data.subtitle}</p>
        <p style="font-size:0.95rem;color:var(--text-secondary);margin-bottom:2rem;max-width:72ch;">${data.guidance || ''}</p>
        <div class="program-list">
          ${data.items.map((item) => `
            <div class="program-row">
              <div class="program-title" style="font-family:var(--font-sans);font-size:0.95rem;">${item}</div>
              <div class="program-note">Official Record</div>
            </div>
          `).join('')}
        </div>
        <div style="margin-top:1.75rem;padding-top:1.25rem;border-top:1px solid var(--border-light);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
          <span style="font-size:0.85rem;color:var(--text-muted);">${data.contact || ''}</span>
          <a href="https://wmsu.edu.ph/" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark">Verify on wmsu.edu.ph</a>
        </div>
      `;
    }
    navigateTo('governance');
  }

  function openService(portalKey) {
    const info = DATA.portals[portalKey] || DATA.portals.mywmsu;
    document.getElementById('service-kicker').textContent = `${info.category} | ${info.system || 'WMSU Online Services'}`;
    document.getElementById('service-title').textContent = info.title;
    document.getElementById('service-desc').textContent = info.desc;

    const body = document.getElementById('service-detail-body');
    if (body) {
      body.innerHTML = `
        <div class="editorial-card">
          <span class="eyebrow">Step-by-Step Guide</span>
          <h2 class="section-title" style="font-size:1.85rem;margin-bottom:1rem;">How to Use ${info.title}</h2>
          <div class="program-list">
            ${(info.steps || []).map((step, idx) => `
              <div class="program-row">
                <div class="program-title" style="font-family:var(--font-sans);font-size:0.95rem;"><strong>Step ${idx + 1}:</strong> ${step}</div>
              </div>
            `).join('')}
          </div>
          <div style="margin-top:1.75rem;">
            <span class="eyebrow">Key Services &amp; Capabilities</span>
            <ul style="margin:0.5rem 0 0;padding-left:1.25rem;color:var(--text-secondary);font-size:0.95rem;display:flex;flex-direction:column;gap:0.45rem;">
              ${(info.features || []).map((f) => `<li>${f}</li>`).join('')}
            </ul>
          </div>
        </div>

        <aside class="editorial-card-warm">
          <span class="eyebrow">Portal Access &amp; Support</span>
          <h3 class="section-title" style="font-size:1.55rem;margin-bottom:0.75rem;">Who Uses This Portal</h3>
          <p style="font-size:0.92rem;color:var(--text-secondary);margin-bottom:1.25rem;">${info.audience || 'WMSU Students, Applicants, and Personnel'}</p>
          <div style="padding:1rem;background:#FFFFFF;border:1px solid var(--border-light);font-size:0.85rem;color:var(--text-secondary);margin-bottom:1.5rem;">
            <strong style="display:block;color:var(--text-primary);margin-bottom:4px;">Support Office</strong>
            ${info.contact || 'Office of the University Registrar: (062) 991-1771 loc. 1001'}
          </div>
          <div style="display:flex;flex-direction:column;gap:0.75rem;">
            <a href="${info.officialUrl || 'https://wmsu.edu.ph/'}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Launch on Official wmsu.edu.ph</a>
            <button type="button" class="btn btn-outline-dark" data-page="admissions">View Admission Guidelines</button>
            <button type="button" class="btn btn-outline-dark" data-page="contact">Contact Campus Directory</button>
          </div>
        </aside>
      `;
    }

    document.querySelectorAll('#persistent-portals-strip .portal-item').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.serviceTab === portalKey);
    });
    navigateTo('services');
  }

  function renderAdminReports(selectedId = 'q4-2025') {
    const listEl = document.getElementById('admin-reports-list');
    const detailEl = document.getElementById('admin-report-detail');
    if (!listEl || !detailEl || !DATA.quarterlyReports) return;

    listEl.innerHTML = DATA.quarterlyReports.map((r) => `
      <button type="button" class="program-row" data-report-id="${r.id}" style="width:100%;text-align:left;${r.id === selectedId ? 'border-left:3px solid var(--wmsu-crimson);padding-left:0.75rem;' : ''}">
        <span class="program-title">${r.title}</span>
        <span class="program-note">${r.date}</span>
      </button>
    `).join('');

    const active = DATA.quarterlyReports.find((r) => r.id === selectedId) || DATA.quarterlyReports[0];
    detailEl.innerHTML = `
      <img src="assets/images/presidents-corner-banner.jpg" alt="President's Corner Banner" style="width:100%;aspect-ratio:16/9;object-fit:cover;margin-bottom:1rem;" />
      <span class="eyebrow">${active.date}</span>
      <h4 class="section-title" style="font-size:1.35rem;margin-bottom:0.5rem;">${active.title}</h4>
      <p style="font-size:0.9rem;color:var(--text-secondary);margin:0;">${active.summary}</p>
    `;
  }

  function renderBoardOfRegents() {
    const grid = document.getElementById('bor-gallery-grid');
    if (!grid || !DATA.boardOfRegents) return;
    grid.innerHTML = DATA.boardOfRegents.map((m) => `
      <article class="bor-card">
        <img class="bor-photo" src="${m.photo}" alt="${m.name}" loading="lazy" />
        <div class="bor-info">
          <h3 class="bor-name">${m.name}</h3>
          <div class="bor-role">${m.role}</div>
          <div class="bor-sub">${m.sub}</div>
        </div>
      </article>
    `).join('');
  }

  function runSearch() {
    const q = (document.getElementById('global-search-input')?.value || '').toLowerCase().trim();
    const results = document.getElementById('global-search-results');
    if (!results) return;
    if (!q) {
      results.innerHTML = `<p style="padding:1rem 0;font-size:0.875rem;color:var(--text-muted);">Try searching for <strong>Computing</strong>, <strong>Nursing</strong>, <strong>Basilan</strong>, <strong>Law</strong>, or <strong>Medicine</strong>.</p>`;
      return;
    }

    const colHits = DATA.colleges.filter((c) =>
      c.name.toLowerCase().includes(q) || c.acronym.toLowerCase().includes(q) ||
      c.programs.some((p) => p.title.toLowerCase().includes(q))
    ).slice(0, 4);

    const newsHits = DATA.news.filter((n) =>
      n.title.toLowerCase().includes(q) || n.excerpt.toLowerCase().includes(q)
    ).slice(0, 3);

    let html = '';
    colHits.forEach((c) => {
      html += `<button type="button" class="search-result-btn" data-college="${c.id}"><span><strong>${c.acronym}</strong> ${c.name}</span><span style="color:var(--wmsu-crimson);">College</span></button>`;
    });
    newsHits.forEach((n) => {
      html += `<button type="button" class="search-result-btn" data-article="${n.id}"><span>${n.title}</span><span style="color:var(--text-muted);">News</span></button>`;
    });

    if (!html) {
      html = `<p style="padding:1rem 0;font-size:0.875rem;color:var(--text-muted);">No direct matches for "${q}".</p>`;
    }
    results.innerHTML = html;
  }

  // ------------------------------------------------------------------------
  // 6. Event Delegation & Initialization
  // ------------------------------------------------------------------------
  document.addEventListener('click', (e) => {
    if (e.target.id === 'search-modal') {
      closeOverlays();
      return;
    }

    const el = e.target.closest('[data-dropdown-toggle], [data-open-report], [data-report-id], [data-page], [data-college], [data-article], [data-gov-tab], [data-service-tab], [data-cluster], [data-news-cat], #menu-trigger, #menu-close, #search-trigger, #search-close');
    if (!el) {
      if (!e.target.closest('.nav-dropdown')) closeAllDropdowns();
      return;
    }

    if (el.dataset.openReport) {
      renderAdminReports(el.dataset.openReport);
      navigateTo('administration');
      return;
    }

    if (el.dataset.reportId) {
      renderAdminReports(el.dataset.reportId);
      return;
    }

    if (el.dataset.dropdownToggle) {
      const parent = el.closest('.nav-dropdown');
      const willOpen = !parent.classList.contains('is-open');
      closeAllDropdowns();
      if (willOpen) {
        parent.classList.add('is-open');
        el.setAttribute('aria-expanded', 'true');
      }
      return;
    }

    if (el.id === 'menu-trigger') { openMenu(); return; }
    if (el.id === 'menu-close' || el.id === 'search-close') { closeOverlays(); return; }
    if (el.id === 'search-trigger') { openSearch(); return; }

    if (el.dataset.college) { openCollege(el.dataset.college); return; }
    if (el.dataset.article) { openArticle(el.dataset.article); return; }
    if (el.dataset.govTab) { openGovernance(el.dataset.govTab); return; }
    if (el.dataset.serviceTab) { openService(el.dataset.serviceTab); return; }
    if (el.dataset.page) { navigateTo(el.dataset.page); return; }

    if (el.dataset.cluster) {
      activeCluster = el.dataset.cluster;
      document.querySelectorAll('[data-cluster]').forEach((b) =>
        b.classList.toggle('is-active', b.dataset.cluster === activeCluster)
      );
      renderHomeColleges();
      return;
    }

    if (el.dataset.newsCat) {
      activeNewsCategory = el.dataset.newsCat;
      document.querySelectorAll('[data-news-cat]').forEach((b) =>
        b.classList.toggle('is-active', b.dataset.newsCat === activeNewsCategory)
      );
      renderNewsArchive();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeOverlays();
  });

  document.getElementById('home-college-search')?.addEventListener('input', renderHomeColleges);
  document.getElementById('acad-search')?.addEventListener('input', renderAcademicsDirectory);
  document.getElementById('global-search-input')?.addEventListener('input', runSearch);

  document.getElementById('hero-quick-select')?.addEventListener('change', (e) => {
    const val = e.target.value;
    if (!val) return;
    const [kind, target] = val.split(':');
    e.target.value = '';
    if (kind === 'page') navigateTo(target);
    else if (kind === 'service') openService(target);
    else if (kind === 'gov') openGovernance(target);
  });

  document.getElementById('home-cluster-select')?.addEventListener('change', (e) => {
    activeCluster = e.target.value || 'All';
    renderHomeColleges();
  });

  document.getElementById('home-college-jump')?.addEventListener('change', (e) => {
    if (!e.target.value) return;
    const id = e.target.value;
    e.target.value = '';
    openCollege(id);
  });

  document.getElementById('notices-filter-select')?.addEventListener('change', (e) => {
    const val = e.target.value;
    const grid = document.getElementById('notices-grid');
    const bac = document.getElementById('notices-col-bac');
    const adv = document.getElementById('notices-col-advisories');
    if (!grid || !bac || !adv) return;
    bac.classList.toggle('hidden', val === 'advisories');
    adv.classList.toggle('hidden', val === 'bac');
    grid.classList.toggle('is-single', val !== 'all');
  });

  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fb = document.getElementById('contact-feedback');
    if (fb) fb.classList.remove('hidden');
    e.target.reset();
  });

  window.addEventListener('hashchange', () => {
    const hash = (window.location.hash || '#home').replace('#', '');
    if (document.getElementById(`view-${hash}`)) {
      navigateTo(hash, false);
    }
  });

  // Initial hydration
  populateCollegeJumpDropdown();
  renderHomeNews();
  renderHomeColleges();
  renderAcademicsDirectory();
  renderNewsArchive();
  renderAdminReports('q4-2025');
  renderBoardOfRegents();
  runSearch();

  // Support direct hash navigation on load
  const initialHash = (window.location.hash || '#home').replace('#', '');
  if (initialHash === 'governance') openGovernance('transparency');
  else if (initialHash === 'services') openService('mywmsu');
  else if (initialHash === 'college') openCollege('ccs');
  else if (initialHash === 'article') openArticle(0);
  else navigateTo(document.getElementById(`view-${initialHash}`) ? initialHash : 'home', false);
})();
