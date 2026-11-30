(() => {
  const opening = document.querySelector('#tab-2026 .gallery-item');
  const openingWorks = Array.from(document.querySelectorAll('[data-opening-order]'))
    .sort((a, b) => Number(a.dataset.openingOrder) - Number(b.dataset.openingOrder));
  const groupedWorks = Array.from(document.querySelectorAll('[data-curated-group]'))
    .sort((a, b) => Number(b.dataset.year) - Number(a.dataset.year));
  const origins = new Map();

  for (const work of [...openingWorks, ...groupedWorks]) {
    const origin = document.createComment('Original position in the year gallery');
    work.before(origin);
    origins.set(work, origin);
  }

  let curated = false;
  document.querySelector('.works-filters').addEventListener('click', event => {
    const filter = event.target.closest('.filter-btn')?.dataset.filter;
    if (!filter) return;

    const showCurated = filter === 'all';
    if (showCurated === curated) return;
    curated = showCurated;

    if (!curated) {
      for (const [work, origin] of origins) origin.after(work);
      return;
    }

    opening.after(...openingWorks);
    for (const work of groupedWorks) {
      const grid = document.querySelector('#paintings-' + work.dataset.curatedGroup + ' .paintings-grid');
      grid.append(work);
    }
  }, { capture: true });
})();
