// immediately apply saved theme preference to prevent FOUC on page transitions
(function initTheme() {
  try {
    const saved = localStorage.getItem('theme');
    const el = document.documentElement;
    if (saved === 'light') {
      el.setAttribute('data-theme', 'one');
      el.classList.remove('dark');
      el.classList.add('light');
    } else if (saved === 'dark') {
      el.setAttribute('data-theme', 'dark');
      el.classList.remove('light');
      el.classList.add('dark');
    }
  } catch (e) {}
})();

// header clock updater
function updateLocalTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const el = document.getElementById('local-time');
  if (el) el.textContent = `${hours}:${minutes}:${seconds}`;
}

// automatically resolve absolute navigation links when browsing locally via file:// protocol
function fixLocalFileLinks() {
  if (window.location.protocol === 'file:') {
    const currentPath = window.location.pathname;
    const isSubdir = /\/(education|internships|research-projects|research|projects|contact)\//.test(currentPath);
    const prefix = isSubdir ? '..' : '.';
    document.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) return;
      if (href.startsWith('/')) {
        const clean = href.replace(/^\//, '').replace(/\/$/, '');
        a.setAttribute('href', clean === '' ? prefix + '/index.html' : prefix + '/' + clean + '/index.html');
      } else if (href.endsWith('/')) {
        a.setAttribute('href', href + 'index.html');
      } else if (href.includes('/#')) {
        a.setAttribute('href', href.replace('/#', '/index.html#'));
      }
    });
  }
}

// Fallback click handler for local file navigation
document.addEventListener('click', (e) => {
  if (window.location.protocol === 'file:') {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) return;
    if (href.startsWith('/')) {
      e.preventDefault();
      const currentPath = window.location.pathname;
      const isSubdir = /\/(education|internships|research-projects|research|projects|contact)\//.test(currentPath);
      const prefix = isSubdir ? '..' : '.';
      const clean = href.replace(/^\//, '').replace(/\/$/, '');
      window.location.href = clean === '' ? prefix + '/index.html' : prefix + '/' + clean + '/index.html';
    }
  }
});

setInterval(updateLocalTime, 1000);
window.addEventListener('DOMContentLoaded', () => {
  updateLocalTime();
  syncThemeUI();
  fixLocalFileLinks();
});

// sync theme checkbox state and text without animating toggle
function syncThemeUI() {
  const isDark = document.documentElement.classList.contains('dark') && !document.documentElement.classList.contains('light');
  document.querySelectorAll('.theme-switch input[type="checkbox"], input[type="checkbox"][onchange*="theme"]').forEach(cb => {
    cb.checked = isDark;
  });
  updateThemeText();
}

// update theme button text
function updateThemeText() {
  const themeText = document.getElementById('themeText');
  if (!themeText) return;
  const isDark = document.documentElement.classList.contains('dark') && !document.documentElement.classList.contains('light');
  themeText.textContent = isDark ? 'toggle to light mode' : 'toggle to dark mode';
}
window.updateThemeText = updateThemeText;

// toggle theme between dark and light mode
function theme() {
  document.documentElement.classList.add('theme-interactive');
  var element = document.documentElement;
  var checkbox = document.querySelector('.theme-switch input[type="checkbox"], input[type="checkbox"][onchange*="theme"]');
  var isDark = checkbox ? checkbox.checked : !element.classList.contains('dark');

  if (isDark) {
    element.setAttribute('data-theme', 'dark');
    element.classList.add('dark');
    element.classList.remove('light');
    try { localStorage.setItem('theme', 'dark'); } catch (e) {}
  } else {
    element.setAttribute('data-theme', 'one');
    element.classList.remove('dark');
    element.classList.add('light');
    try { localStorage.setItem('theme', 'light'); } catch (e) {}
  }

  document.querySelectorAll('.theme-switch input[type="checkbox"], input[type="checkbox"][onchange*="theme"]').forEach(cb => {
    cb.checked = isDark;
  });

  if (window.updateThemeText) window.updateThemeText();
  var themeText = document.getElementById('themeText');
  if (themeText) {
    themeText.style.color = isDark ? 'whitesmoke' : '#222';
  }
}

// switcher for previewing home page layout and font options
function switchLayout(n) {
  [1, 2, 3].forEach(i => {
    const el = document.getElementById('layout-' + i);
    const btn = document.getElementById('btn-layout-' + i);
    if (el) {
      if (i === n) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
    if (btn) {
      if (i === n) {
        btn.className = 'px-3.5 py-1.5 rounded-full transition-all bg-white dark:bg-white/[0.15] text-neutral-900 dark:text-white shadow-sm font-semibold';
      } else {
        btn.className = 'px-3.5 py-1.5 rounded-full transition-all text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white font-medium';
      }
    }
  });
}
window.switchLayout = switchLayout;

// cleanup stale service workers if any exist
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations => {
    for (const registration of registrations) {
      registration.unregister();
    }
  });
}

// close any open action dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('.group')) {
    document.querySelectorAll('.group.open').forEach(el => el.classList.remove('open'));
  }
  document.querySelectorAll('details.report-dropdown[open]').forEach(el => {
    if (!el.contains(e.target)) {
      el.removeAttribute('open');
    }
  });
});

// silent, zero-cookie background visit & pageview counter (production only)
(function initPortfolioAnalytics() {
  const COUNTER_BASE = 'https://abacus.jasoncameron.dev/hit/aeshashah726-portfolio-v1';
  const IGNORE_STORAGE_KEY = 'aeshash_ignore_analytics';
  const SESSION_VISIT_KEY = 'aeshash_visit_v1';

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has('ignore_me')) {
      if (params.get('ignore_me') === '1') {
        localStorage.setItem(IGNORE_STORAGE_KEY, '1');
      } else {
        localStorage.removeItem(IGNORE_STORAGE_KEY);
      }
      params.delete('ignore_me');
      const cleanQuery = params.toString();
      const cleanUrl = window.location.pathname + (cleanQuery ? '?' + cleanQuery : '') + window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
    }
  } catch (e) {}

  function canTrack() {
    if (window.location.hostname !== 'aeshashah726.github.io') return false;
    if (/bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent || '')) return false;
    try {
      if (localStorage.getItem(IGNORE_STORAGE_KEY) === '1') return false;
    } catch (e) {}
    return true;
  }

  function pingCounter(key, oncePerSession) {
    if (!canTrack()) return;
    if (oncePerSession) {
      try {
        const flag = 'aeshash_evt_' + key;
        if (sessionStorage.getItem(flag)) return;
        sessionStorage.setItem(flag, '1');
      } catch (e) {}
    }
    fetch(`${COUNTER_BASE}/${encodeURIComponent(key)}`, {
      method: 'GET',
      mode: 'cors',
      keepalive: true,
      priority: 'low'
    }).catch(() => {});
  }

  window.trackPortfolioEvent = pingCounter;

  function detectPageKey() {
    const p = window.location.pathname.toLowerCase();
    if (p.includes('/education')) return 'page-education';
    if (p.includes('/internships')) return 'page-internships';
    if (p.includes('/research')) return 'page-research';
    if (p.includes('/projects')) return 'page-projects';
    if (p.includes('/contact')) return 'page-contact';
    return 'page-home';
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (!canTrack()) return;
    let isNewSession = true;
    try {
      if (sessionStorage.getItem(SESSION_VISIT_KEY)) {
        isNewSession = false;
      } else {
        sessionStorage.setItem(SESSION_VISIT_KEY, '1');
      }
    } catch (e) {}

    if (isNewSession) {
      pingCounter('visits', false);
    }
    pingCounter('pageviews', false);
    pingCounter(detectPageKey(), false);
  });
})();


