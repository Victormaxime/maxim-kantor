(() => {
  const opening = document.querySelector('#tab-2026 .gallery-item');
  const openingWorks = Array.from(document.querySelectorAll('[data-opening-order]'))
    .sort((a, b) => Number(a.dataset.openingOrder) - Number(b.dataset.openingOrder));
  const groupedWorks = Array.from(document.querySelectorAll('[data-curated-group]'))
    .sort((a, b) => {
      const order = work => Number(work.dataset.curatedOrder || -work.dataset.year);
      return order(a) - order(b);
    });
  const alternateDates = Array.from(document.querySelectorAll('[data-alternate-year]'));

  // Move the original cards so each painting has one caption and one lightbox entry.
  const origins = new Map();
  for (const work of new Set([...openingWorks, ...groupedWorks, ...alternateDates])) {
    const origin = document.createComment('Original position in the year gallery');
    work.before(origin);
    origins.set(work, origin);
  }

  // A year link can change while the gallery is already open.
  window.addEventListener('hashchange', () => {
    const year = window.location.hash.slice(1) || 'all';
    if (/^(all|[0-9]{4})$/.test(year)) {
      document.querySelector('.filter-btn[data-filter="' + year + '"]:not(.empty)')?.click();
    }
  });

  const rows = new Map();
  let currentFilter;
  document.querySelector('.works-filters').addEventListener('click', event => {
    const button = event.target.closest('.filter-btn:not(.empty)');
    const filter = button?.dataset.filter;
    if (!filter || filter === currentFilter) return;
    currentFilter = filter;

    for (const [work, origin] of origins) origin.after(work);
    for (const row of rows.values()) row.remove();
    rows.clear();

    if (filter !== 'all') {
      // A disputed date is searchable under either year without duplicating the image.
      const grid = document.querySelector('#tab-' + filter + ' .paintings-grid');
      for (const work of alternateDates) {
        if (work.dataset.alternateYear === filter) grid.append(work);
      }
      return;
    }

    opening.after(...openingWorks);
    for (const work of groupedWorks) {
      const group = work.dataset.curatedGroup;
      const grid = document.querySelector('#paintings-' + group + ' .paintings-grid');
      const rowName = work.dataset.curatedRow;
      if (!rowName) {
        grid.append(work);
        continue;
      }
      if (!rows.has(rowName)) {
        const row = document.createElement('div');
        row.className = 'gallery-row gallery-row--' + rowName;
        grid.append(row);
        rows.set(rowName, row);
      }
      rows.get(rowName).append(work);
    }
  }, { capture: true });
})();
