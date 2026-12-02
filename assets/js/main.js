(() => {
  const menuButton = document.querySelector('.menu-button');
  const nav = document.querySelector('.nav-links');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const filterButtons = document.querySelectorAll('[data-filter]');
  const filterItems = document.querySelectorAll('[data-category]');
  const publicationGroups = document.querySelectorAll('[data-publication-group]');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        item.classList.remove('active');
        item.setAttribute('aria-pressed', 'false');
      });
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');
      filterItems.forEach((item) => {
        const show = filter === 'all' || item.dataset.category.split(' ').includes(filter);
        item.classList.toggle('hidden-item', !show);
      });
      publicationGroups.forEach((group) => {
        const hasVisiblePublication = group.querySelector('[data-category]:not(.hidden-item)');
        group.classList.toggle('hidden-item', !hasVisiblePublication);
      });
    });
  });

  const printButton = document.querySelector('[data-print]');
  if (printButton) printButton.addEventListener('click', () => window.print());

  document.querySelectorAll('[data-current-year]').forEach((node) => {
    node.textContent = new Date().getFullYear();
  });

  // Retire this site's former analytics identifiers. No replacement identifier or network request.
  if (location.origin === 'https://kuniong.github.io') {
    const key = 'hqn:analytics-consent:v1';
    const streamCookie = '_ga_9V2LG2KYKD';
    let wasEnabled = false;
    try {
      const saved = localStorage.getItem(key);
      localStorage.removeItem(key);
      wasEnabled = saved !== null && JSON.parse(saved)?.value === 'granted';
    } catch { /* Storage may be unavailable. */ }
    try {
      const names = document.cookie.split(';').map(c => c.trim().split('=')[0]);
      if (wasEnabled || names.includes(streamCookie)) {
        for (const name of ['_ga', streamCookie].filter(n => names.includes(n))) {
          const expired = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
          document.cookie = expired;
          document.cookie = expired + '; Domain=' + location.hostname;
        }
      }
    } catch { /* Cookies may be blocked. */ }
  }
})();
