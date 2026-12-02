// Basic opt-in: the local controls work without loading anything from Google.
(() => {
  const panel = document.getElementById('analytics-choice');
  if (!panel || panel.dataset.ready) return;
  panel.dataset.ready = 'true';

  const id = 'G-9V2LG2KYKD';
  const key = 'hqn:analytics-consent:v1';
  const lifetime = 180 * 24 * 60 * 60; // seconds
  const disable = 'ga-disable-' + id;
  const production = location.origin === 'https://kuniong.github.io';
  // Enhanced measurement can read the original URL independently of page_location.
  // Keep unfamiliar query strings out of the tag altogether; do not rewrite the visitor's URL.
  const safeQuery = [...new URLSearchParams(location.search)].every(([k, v]) =>
    (/^utm_(source|medium|campaign|id|content|term)$/.test(k) && /^[\w .~-]{1,100}$/.test(v)) ||
    (/^(v|gtm_debug)$/.test(k) && /^\d{1,16}$/.test(v)));
  const settings = document.querySelector('[data-analytics-settings]');
  const allow = panel.querySelector('[data-choice="granted"]');
  const status = panel.querySelector('[data-analytics-status]');
  let started = false;
  let openedFromFooter = false;
  window[disable] = true;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return saved && ['granted', 'denied'].includes(saved.value) &&
        saved.until > Date.now() ? saved.value : null;
    } catch { return null; }
  }

  function clearCookies() {
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      const expired = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
      document.cookie = expired; // host-only
      document.cookie = expired + '; Domain=' + location.hostname;
    }
  }

  function start() {
    if (started) return;
    started = true;
    window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', id, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_domain: 'none', cookie_path: '/', cookie_expires: lifetime,
      cookie_update: false, cookie_flags: 'SameSite=Lax;Secure'
    });
    // GA owns page_view, outbound click and file_download. No second event listener.
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'strict-origin';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }

  function sync() {
    const choice = readChoice();
    const blocked = !production || navigator.globalPrivacyControl === true;
    const enabled = !blocked && safeQuery && choice === 'granted';
    allow.disabled = blocked;
    status.textContent = !production ? 'Analytics is disabled on previews.' :
      blocked ? 'Your browser’s Global Privacy Control keeps analytics off.' :
      !safeQuery ? 'Analytics is paused on this URL to avoid collecting unfamiliar query parameters.' :
      enabled ? 'Current setting: on.' : 'Current setting: off.';
    if (enabled) start();
    else {
      window[disable] = true;
      if (production && (blocked || choice !== 'granted')) clearCookies();
      // Unload the previously authorized Google tag, including its automatic event listeners.
      if (started) { location.reload(); return; }
    }
    panel.hidden = blocked || choice !== null;
  }

  settings.hidden = false;
  settings.addEventListener('click', () => {
    openedFromFooter = true;
    panel.hidden = false;
    panel.focus();
  });
  panel.addEventListener('click', (event) => {
    const value = event.target.closest('button')?.dataset.choice;
    if (!['granted', 'denied'].includes(value)) return;
    try {
      localStorage.setItem(key, JSON.stringify({ value, until: Date.now() + lifetime * 1000 }));
    } catch {
      try { localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
      window[disable] = true;
      if (production) clearCookies();
      if (started) { location.reload(); return; }
      status.textContent = 'Your browser could not save this choice. Analytics is off.';
      return;
    }
    sync();
    if (panel.hidden) {
      if (openedFromFooter) settings.focus();
      else document.getElementById('main').focus({ preventScroll: true });
      openedFromFooter = false;
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) sync();
  });
  window.addEventListener('pageshow', (event) => { if (event.persisted) sync(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && started && readChoice() !== 'granted') sync();
  });
  sync();
})();
