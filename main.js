// ── Image fade-in on load ─────────────────────────────────────────────────
function initImages() {
  document.querySelectorAll('img').forEach(img => {
    if (img.complete && img.naturalWidth) {
      img.classList.add('loaded');
    } else {
      img.addEventListener('load', () => img.classList.add('loaded'));
      img.addEventListener('error', () => img.classList.add('loaded'));
    }
  });
}

// ── Staggered gallery reveal via IntersectionObserver ─────────────────────
function initGalleryReveal() {
  const items = document.querySelectorAll('.gallery-item');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) { items.forEach(item => item.classList.add('visible')); return; }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const idx = parseInt(el.dataset.revealIdx || '0', 10);
        setTimeout(() => el.classList.add('visible'), Math.min(idx * 60, 300));
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.05 });

  items.forEach((item, i) => {
    item.dataset.revealIdx = String(i);
    observer.observe(item);
  });
}

// ── Generic scroll-reveal for .reveal elements ────────────────────────────
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('visible')); return; }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  els.forEach(el => observer.observe(el));
}

// ── Mobile nav toggle ─────────────────────────────────────────────────────
function toggleNav() {
  const links = document.getElementById('nav-links');
  if (!links) return;
  const open = links.classList.toggle('open');
  document.querySelector('.nav-toggle')?.setAttribute('aria-expanded', String(open));
}

function injectFeaturedSeriesNav() {
  const worksDropdown = document.querySelector('.nav-item-has-dropdown .nav-dropdown');
  if (!worksDropdown) return;
  if (worksDropdown.querySelector('a[href="works-series.html"]')) return;

  const li = document.createElement('li');
  li.innerHTML = '<a href="works-series.html">Featured Series</a>';
  worksDropdown.insertBefore(li, worksDropdown.children[2] || null);
}

// ── Tab system (paintings.html, graphic-works.html) ───────────────────────
function initTabs() {
  const btns = document.querySelectorAll('.filter-btn[data-filter]');
  if (!btns.length) return;

  // Check if we're on a tabs page (has tab-panel divs)
  const hasTabs = document.querySelector('.tab-panel') !== null;
  if (!hasTabs) {
    initGalleryFilters();
    return;
  }

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Skip empty tabs
      if (btn.classList.contains('empty')) return;

      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      if (filter === 'all') {
        // Show ALL non-empty panels
        document.querySelectorAll('.tab-panel').forEach(p => {
          p.classList.add('active');
          p.style.display = 'block';
          p.querySelectorAll('.gallery-item, .reveal').forEach(el => {
            el.classList.add('visible');
            el.style.opacity = '1';
            el.style.transform = 'none';
          });
        });
        const nav = document.querySelector('nav');
        const navH = nav ? nav.getBoundingClientRect().height : 0;
        const firstPanel = document.querySelector('.tab-panel');
        const top = firstPanel ? firstPanel.getBoundingClientRect().top + window.scrollY : 0;
        window.scrollTo({ top: Math.max(0, top - navH - 8), behavior: 'smooth' });
        return;
      }

      // Hide all panels
      document.querySelectorAll('.tab-panel').forEach(p => {
        p.classList.remove('active');
        p.style.display = 'none';
      });
      // Show matching panel
      const panel = document.getElementById(`tab-${filter}`);
      if (panel) {
        panel.classList.add('active');
        panel.style.display = 'block';
        // Force lazy images to load (they won't load if panel was display:none)
        panel.querySelectorAll('img[loading="lazy"]').forEach(img => {
          img.loading = 'eager';
          if (img.dataset.src) { img.src = img.dataset.src; }
        });
        // Force all items visible immediately (bypass IntersectionObserver delay)
        panel.querySelectorAll('.gallery-item, .reveal').forEach(el => {
          el.classList.add('visible');
          el.style.opacity = '1';
          el.style.transform = 'none';
        });
        // Scroll to content (just below sticky nav)
        const nav = document.querySelector('nav');
        const navH = nav ? nav.getBoundingClientRect().height : 0;
        const panelTop = panel.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: Math.max(0, panelTop - navH - 8), behavior: 'smooth' });
      }
    });
  });

  // Handle URL hash for direct linking (e.g. #artist-books)
  const hash = window.location.hash.replace('#', '');
  if (hash) {
    const btn = document.querySelector(`.filter-btn[data-filter="${hash}"]`);
    if (btn && !btn.classList.contains('empty')) { btn.click(); return; }
  }

  // Auto-show the active tab (or first non-empty tab) on page load
  const activeBtn = document.querySelector('.filter-btn.active:not(.empty)') ||
                    document.querySelector('.filter-btn:not(.empty)');
  if (activeBtn) {
    const initialY = window.scrollY;
    activeBtn.click();
    window.scrollTo({ top: initialY, behavior: 'instant' });
  }
}

// ── Gallery filters (works.html legacy) ───────────────────────────────────
function initGalleryFilters() {
  const btns = document.querySelectorAll('.filter-btn[data-filter]');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      const items = document.querySelectorAll('.gallery-item');

      items.forEach((item, i) => {
        const period = item.dataset.period;
        const show = filter === 'all' || period === filter;
        item.style.display = show ? '' : 'none';
        if (show) {
          item.style.opacity = '0';
          setTimeout(() => { item.style.opacity = '1'; }, i * 30);
        }
      });

      document.querySelectorAll('[data-books-divider]').forEach(div => {
        div.style.display = (filter === 'books') ? '' : 'none';
      });

        });
  });
}

// ── Lightbox ──────────────────────────────────────────────────────────────
let lbItems = [];
let lbCurrent = 0;

function openLightbox(idx) {
  lbCurrent = idx;
  const overlay = document.getElementById('lightbox');
  if (!overlay) return;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  renderLightbox();
}

function closeLightbox() {
  document.getElementById('lightbox')?.classList.remove('open');
  document.body.style.overflow = '';
}

function lbNav(dir) {
  lbCurrent = (lbCurrent + dir + lbItems.length) % lbItems.length;
  renderLightbox();
}

function renderLightbox() {
  const item = lbItems[lbCurrent];
  if (!item) return;

  const img = item.querySelector('img');
  const title = item.dataset.title || '';
  const year = item.dataset.year || '';
  const month = item.dataset.month || '';
  const medium = item.dataset.medium || item.dataset.technique || '';
  const bibliography = item.dataset.bibliography;
  const sourceUrl = item.dataset.sourceUrl;
  const sourceLabel = item.dataset.sourceLabel;
  const dimensions = item.dataset.dimensions || item.dataset.dims || '';
  const series = item.dataset.series || '';
  const edition = item.dataset.edition || '';
  const dateDisplay = item.dataset.dateLabel || (month ? `${month} ${year}` : year);

  // Image
  const lbImg = document.getElementById('lb-img');
  if (lbImg && img) {
    lbImg.classList.remove('loaded');
    lbImg.src = img.src;
    lbImg.alt = title;
    lbImg.onload = () => lbImg.classList.add('loaded');
  }

  // Title
  const lbTitle = document.getElementById('lb-title');
  if (lbTitle) lbTitle.textContent = title;

  // Meta
  const lbMeta = document.getElementById('lb-meta');
  if (lbMeta) {
    const details = [dateDisplay, medium, dimensions, series, edition];
    if (bibliography) details.push(`Published in ${bibliography}`);
    const rows = details.filter(Boolean).map(detail => {
      const row = document.createElement('li');
      row.textContent = detail;
      return row;
    });
    if (sourceUrl && sourceLabel) {
      const anchor = document.createElement('a');
      anchor.className = 'link';
      anchor.href = sourceUrl;
      anchor.textContent = sourceLabel;
      anchor.target = '_blank';
      anchor.rel = 'noopener';
      const row = document.createElement('li');
      row.append(anchor);
      rows.push(row);
    }
    lbMeta.replaceChildren(...rows);
  }

  // Counter
  const lbCounter = document.getElementById('lb-counter');
  if (lbCounter) lbCounter.textContent = `${lbCurrent + 1} / ${lbItems.length}`;

  // Inquire button (2026 paintings only)
  const lbSidebar = document.querySelector('.lightbox-sidebar');
  if (lbSidebar) {
    let inquireBtn = document.getElementById('lb-inquire');
    if (year === '2026') {
      if (!inquireBtn) {
        inquireBtn = document.createElement('a');
        inquireBtn.id = 'lb-inquire';
        inquireBtn.className = 'lightbox-inquire';
        inquireBtn.href = 'mailto:maxim.kantor@pmb.ox.ac.uk';
        inquireBtn.textContent = 'Inquire';
        lbSidebar.appendChild(inquireBtn);
      }
      inquireBtn.style.display = '';
    } else {
      if (inquireBtn) inquireBtn.style.display = 'none';
    }
  }
}

// Keyboard nav
document.addEventListener('keydown', e => {
  const overlay = document.getElementById('lightbox');
  if (!overlay?.classList.contains('open')) return;
  if (e.key === 'ArrowLeft') lbNav(-1);
  if (e.key === 'ArrowRight') lbNav(1);
  if (e.key === 'Escape') closeLightbox();
});

// ── Init ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  injectFeaturedSeriesNav();
  initImages();
  initGalleryReveal();
  initScrollReveal();
  initTabs();
});

// ── Magi Details Lightbox ─────────────────────────────────────────────────
function initMagiDetails() {
  const thumbs = document.querySelectorAll('.magi-detail-thumb');
  if (!thumbs.length) return;

  const items = Array.from(thumbs);
  items.forEach((thumb, i) => {
    thumb.onclick = () => {
      const src = thumb.dataset.src;
      const title = thumb.dataset.title || '';
      openSimpleLightbox(src, title);
    };
  });
}

function openSimpleLightbox(src, title) {
  const overlay = document.getElementById('lightbox');
  if (!overlay) return;
  // Temporarily override lightbox to show single image
  const lbImg = document.getElementById('lb-img');
  const lbMeta = document.getElementById('lb-meta');
  const lbCounter = document.getElementById('lb-counter');
  if (lbImg) lbImg.src = src;
  if (lbMeta) lbMeta.innerHTML = `<li>${title}</li>`;
  if (lbCounter) lbCounter.textContent = '';
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  // Hide nav arrows for single image
  const prevBtn = overlay.querySelector('[onclick*="lbNav(-1)"], .lb-prev');
  const nextBtn = overlay.querySelector('[onclick*="lbNav(1)"], .lb-next');
  if (prevBtn) prevBtn.style.visibility = 'hidden';
  if (nextBtn) nextBtn.style.visibility = 'hidden';
  overlay.addEventListener('click', function restoreNav(e) {
    if (e.target === overlay) {
      if (prevBtn) prevBtn.style.visibility = '';
      if (nextBtn) nextBtn.style.visibility = '';
      overlay.removeEventListener('click', restoreNav);
    }
  }, { once: true });
}

// ── Atelier Lightbox ──────────────────────────────────────────────────────
function initAtelierItems() {
  const items = document.querySelectorAll('.atelier-item');
  items.forEach(item => {
    item.onclick = () => {
      const img = item.querySelector('img');
      if (img) openSimpleLightbox(img.src, item.dataset.title || '');
    };
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMagiDetails();
  initAtelierItems();
});

// ─── PAINTING DETAIL PANEL ──────────────────────────────────
(function() {
  function initDetailPanels() {
    document.querySelectorAll('.gallery-item[data-details]').forEach(function(item) {
      var panel = item.querySelector('.detail-panel');
      if (!panel) return;
      var wrap = item.querySelector('.gallery-img-wrap');
      if (!wrap || wrap._detailBound) return;
      wrap._detailBound = true;
      // Add badge
      var badge = document.createElement('span');
      badge.className = 'detail-badge';
      badge.textContent = 'Details ↓';
      badge.style.cssText = 'position:absolute;bottom:8px;right:10px;font-family:var(--sans);font-size:0.58rem;letter-spacing:0.1em;text-transform:uppercase;color:rgba(245,244,240,0.7);background:rgba(0,0,0,0.6);padding:3px 7px;border-radius:2px;pointer-events:none;';
      wrap.style.position = 'relative';
      wrap.style.cursor = 'pointer';
      wrap.appendChild(badge);
      wrap.addEventListener('click', function(e) {
        e.stopPropagation();
        var isOpen = panel.style.display === 'block';
        // Close all
        document.querySelectorAll('.gallery-item[data-details] .detail-panel').forEach(function(p) {
          p.style.display = 'none';
        });
        document.querySelectorAll('.detail-badge').forEach(function(b) {
          b.textContent = 'Details ↓';
        });
        if (!isOpen) {
          panel.style.display = 'block';
          badge.textContent = 'Details ↑';
          setTimeout(function() { item.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 50);
        }
      });
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDetailPanels);
  } else {
    initDetailPanels();
  }
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('filter-btn')) { setTimeout(initDetailPanels, 200); }
  });
})();

/* ─── DROPDOWN NAVIGATION ─────────────────────────────────── */
(function() {
  function initDropdowns() {
    var items = document.querySelectorAll('.nav-item-has-dropdown');
    items.forEach(function(item) {
      // Toggle on click (works on both mobile & desktop)
      var trigger = item.querySelector('.nav-link-dropdown');
      if (trigger) {
        trigger.addEventListener('click', function(e) {
          if (window.matchMedia('(max-width: 768px)').matches) return;
          e.preventDefault();
          var isOpen = item.classList.contains('open');
          // Close all
          items.forEach(function(i) { i.classList.remove('open'); });
          if (!isOpen) item.classList.add('open');
        });
      }
    });
    // Close when clicking outside
    document.addEventListener('click', function(e) {
      if (!e.target.closest('.nav-item-has-dropdown')) {
        items.forEach(function(i) { i.classList.remove('open'); });
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDropdowns);
  } else {
    initDropdowns();
  }
})();

/* ─── LIGHTBOX (gallery-item click → global lbItems/openLightbox) ───────── */
(function() {
  function initLightbox() {
    document.querySelectorAll('.paintings-grid, .gallery-grid, .contact-grid').forEach(function(grid) {
      var items = Array.from(grid.querySelectorAll('.gallery-item:not(.detail-panel-row)'));
      items.forEach(function(item) {
        var wrap = item.querySelector('.gallery-img-wrap');
        if (!wrap || wrap._lbBound) return;
        wrap._lbBound = true;
        wrap.style.cursor = 'zoom-in';
        wrap.addEventListener('click', function(e) {
          if (e.target.closest('.detail-badge')) return;
          var panel = item.closest('.tab-panel');
          if (panel && !panel.classList.contains('active')) return;
          // Cards can move between the year grids and curated paintings groups.
          var currentGrid = item.closest('.paintings-grid, .gallery-grid, .contact-grid');
          lbItems = Array.from(currentGrid.querySelectorAll('.gallery-item:not(.detail-panel-row)')).filter(function(i) {
            return i.offsetParent !== null && window.getComputedStyle(i).display !== 'none';
          });
          var idx = lbItems.indexOf(item);
          openLightbox(idx >= 0 ? idx : 0);
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLightbox);
  } else {
    initLightbox();
  }
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('filter-btn')) { setTimeout(initLightbox, 300); }
  });
})();

/* ─── GALLERY CAPTION DIMENSIONS ─────────────────────────── */
(function() {
  function injectDims() {
    document.querySelectorAll('.gallery-item').forEach(function(item) {
      var dims = item.getAttribute('data-dimensions') || item.getAttribute('data-dims') || '';
      if (!dims) return;
      var caption = item.querySelector('.gallery-caption');
      if (!caption) return;
      if (caption.querySelector('.gallery-caption-dims')) return;
      var existing = caption.querySelector('.gallery-caption-year')?.textContent || '';
      var compact = function(value) { return value.toLowerCase().replace(/\s/g, '').replace(/×/g, 'x'); };
      if (compact(existing).includes(compact(dims))) return;
      var span = document.createElement('span');
      span.className = 'gallery-caption-dims';
      span.textContent = dims;
      caption.appendChild(span);
    });
  }
  document.addEventListener('DOMContentLoaded', injectDims);
  // Re-run after tab switches (DOMContentLoaded fires once; tabs may hide/show items)
  document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.tab-btn, .filter-btn').forEach(function(btn) {
      btn.addEventListener('click', function() { setTimeout(injectDims, 50); });
    });
  });
})();

/* ─── PRINTS SUB-TABS ─────────────────────────────────────── */
(function() {
  function initPrintsSubtabs() {
    var btns = document.querySelectorAll('.prints-subtab-btn');
    if (!btns.length) return;
    btns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        btns.forEach(function(b) { b.classList.remove('active'); });
        document.querySelectorAll('.prints-panel').forEach(function(p) {
          p.classList.remove('active');
          p.style.display = 'none';
        });
        btn.classList.add('active');
        var target = document.getElementById(btn.dataset.target);
        if (target) { target.classList.add('active'); target.style.display = 'block'; }
        // Re-init lightbox for newly shown items
        if (typeof initLightboxForGrid === 'function') initLightboxForGrid();
        window.scrollTo({ top: document.getElementById('tab-prints').getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
      });
    });
    // Show first panel on load
    var firstPanel = document.querySelector('.prints-panel');
    if (firstPanel) firstPanel.style.display = 'block';
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPrintsSubtabs);
  } else {
    initPrintsSubtabs();
  }
})();


/* ─── DEEP LINKS FOR FEATURED SERIES ─────────────────────── */
(function() {
  function openSeriesFromHash() {
    var hash = window.location.hash.replace('#', '');
    if (!hash) return;

    var printTargets = ['prints-wasteland', 'prints-metropolis', 'prints-vulcanus'];
    if (printTargets.indexOf(hash) !== -1) {
      var printsTabBtn = document.querySelector('.filter-btn[data-filter="prints"]');
      if (printsTabBtn) printsTabBtn.click();

      setTimeout(function() {
        var subtabBtn = document.querySelector('.prints-subtab-btn[data-target="' + hash + '"]');
        if (subtabBtn) subtabBtn.click();
      }, 120);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', openSeriesFromHash);
  } else {
    openSeriesFromHash();
  }
})();
