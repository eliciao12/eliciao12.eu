
const ITALY_TIME_ZONE = 'Europe/Rome';
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: ITALY_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: ITALY_TIME_ZONE,
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});
const timeZoneFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: ITALY_TIME_ZONE,
  timeZoneName: 'short',
});

function updateCETClock() {
  const clockElement = document.getElementById('cet-clock');
  const dateElement = document.getElementById('cet-date');
  const zoneElement = document.getElementById('cet-zone');
  if (!clockElement) return;

  const now = new Date();
  clockElement.textContent = timeFormatter.format(now);
  if (dateElement) {
    dateElement.textContent = dateFormatter.format(now);
  }
  if (zoneElement) {
    const zoneName = timeZoneFormatter
      .formatToParts(now)
      .find((part) => part.type === 'timeZoneName')?.value;
    zoneElement.textContent = zoneName ? `${zoneName} / ITALY` : 'ITALY TIME';
  }
}

setInterval(updateCETClock, 1000);
updateCETClock();

const LASTFM_USER = 'eliciao';
const CONSENT_KEY = 'external-content-consent';
const CONSENT_VERSION = '2';

function getExternalConsent() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
    return saved?.version === CONSENT_VERSION ? saved.allowed === true : null;
  } catch {
    return null;
  }
}

function saveExternalConsent(allowed) {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({
      version: CONSENT_VERSION,
      allowed,
      recordedAt: new Date().toISOString(),
    }));
  } catch {
    // Consent still applies for this page session.
  }
}

function getThemedLastFMUrl(theme) {
  const isLight = theme === 'light';
  const textColor = isLight ? '111827' : 'f1f5f9';
  const artistColor = isLight ? '4b5563' : '94a3b8';
  const metaColor = isLight ? '9ca3af' : '64748b';
  const accentColor = isLight ? 'e11d48' : 'f43f5e';

  return `https://lastfm-recently-played.jeffreyca.workers.dev/svg?user=${LASTFM_USER}&count=1&theme=transparent&text_color=${textColor}&artist_color=${artistColor}&meta_color=${metaColor}&accent_color=${accentColor}&width=380&_t=${Date.now()}`;
}

function updateLastFMWidget() {
  const img = document.getElementById('lastfm-svg');
  if (!img) return;
  const placeholder = document.getElementById('lastfm-placeholder');
  if (getExternalConsent() !== true) {
    img.onload = null;
    img.onerror = null;
    img.removeAttribute('src');
    if (placeholder) {
      placeholder.hidden = false;
      placeholder.textContent = 'Listening status is off until you allow optional content.';
    }
    return;
  }

  const theme = document.documentElement.getAttribute('data-theme') || 'dark';
  if (placeholder) {
    placeholder.hidden = false;
    placeholder.textContent = 'Loading listening status…';
  }
  img.onload = () => {
    if (placeholder) placeholder.hidden = true;
  };
  img.onerror = () => {
    if (placeholder) {
      placeholder.hidden = false;
      placeholder.textContent = 'Listening status is temporarily unavailable.';
    }
  };
  img.src = getThemedLastFMUrl(theme);
}

setInterval(updateLastFMWidget, 30000);

const themeToggleBtn = document.getElementById('theme-toggle-btn');
const themeIconEl = themeToggleBtn ? themeToggleBtn.querySelector('.theme-icon') : null;
const themeLabelEl = themeToggleBtn ? themeToggleBtn.querySelector('.theme-label') : null;
const rootElement = document.documentElement;

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('user-theme');
    if (saved) return saved;
  } catch {
    // The site remains usable when storage is blocked.
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function setTheme(theme, notify = false) {
  rootElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('user-theme', theme);
  } catch {
    // The theme still works for this page session.
  }

  if (themeIconEl && themeLabelEl) {
    if (theme === 'dark') {
      themeIconEl.textContent = '🌙';
      themeLabelEl.textContent = 'Dark';
    } else {
      themeIconEl.textContent = '☀️';
      themeLabelEl.textContent = 'Light';
    }
  }

  updateLastFMWidget();

  if (notify) {
    showToast(`Switched to ${theme.toUpperCase()} mode ✨`);
  }
}

setTheme(getInitialTheme());

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
  let hasSavedTheme = false;
  try {
    hasSavedTheme = Boolean(localStorage.getItem('user-theme'));
  } catch {
    hasSavedTheme = false;
  }
  if (!hasSavedTheme) {
    setTheme(event.matches ? 'dark' : 'light');
  }
});

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const current = rootElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    setTheme(next, true);
  });
}

const copyBtn = document.getElementById('copy-email-btn');
const toast = document.getElementById('toast');
let toastTimer = null;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('visible');
  }, 2400);
}

if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const email = 'web@eliciao12.eu';

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      showToast('Copied web@eliciao12.eu to clipboard ✓');
    } catch {
      showToast('Contact: web@eliciao12.eu');
    }
  });
}

(function initTypingAnimation() {
  const el = document.getElementById('typed-name');
  const cursor = document.querySelector('.type-cursor');
  if (!el) return;

  const text = 'eliciao12';
  let index = 0;

  function type() {
    if (index <= text.length) {
      el.textContent = text.slice(0, index);
      index += 1;
      setTimeout(type, index === 1 ? 600 : 90 + Math.random() * 40);
    } else if (cursor) {
      cursor.classList.add('blink');
    }
  }

  setTimeout(type, 400);
})();

async function fetchGitHubStats() {
  if (getExternalConsent() !== true) return;
  const reposEl = document.getElementById('gh-repos');
  const starsEl = document.getElementById('gh-stars');
  const followersEl = document.getElementById('gh-followers');

  if (!reposEl) return;

  try {
    const userResponse = await fetch('https://api.github.com/users/eliciao12');
    const user = await userResponse.json();

    reposEl.textContent = user.public_repos ?? '—';
    followersEl.textContent = user.followers ?? '—';

    const reposResponse = await fetch('https://api.github.com/users/eliciao12/repos?per_page=100');
    const repos = await reposResponse.json();

    if (Array.isArray(repos)) {
      const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
      if (starsEl) {
        starsEl.textContent = totalStars.toLocaleString();
      }
    }
  } catch {
    reposEl.textContent = '—';
    if (starsEl) starsEl.textContent = '—';
    if (followersEl) followersEl.textContent = '—';
  }
}

async function initConsentControls() {
  const banner = document.getElementById('privacy-banner');
  const modal = document.getElementById('privacy-modal');
  const externalCheckbox = document.getElementById('external-consent');
  if (!banner || !modal || !externalCheckbox) return;

  let consent = getExternalConsent();
  externalCheckbox.checked = consent === true;
  if (consent === null) {
    banner.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('privacy-reject-btn')?.focus();
  }

  const closeModal = () => {
    modal.hidden = true;
  };

  const applyConsent = (allowed) => {
    saveExternalConsent(allowed);
    consent = allowed;
    externalCheckbox.checked = allowed;
    banner.hidden = true;
    document.body.style.overflow = '';
    closeModal();

    if (allowed) {
      updateLastFMWidget();
      fetchGitHubStats();
      fetchVisitorCount();
    } else {
      updateLastFMWidget();
      const reposEl = document.getElementById('gh-repos');
      const starsEl = document.getElementById('gh-stars');
      const followersEl = document.getElementById('gh-followers');
      const visitorEl = document.getElementById('visitor-count');
      if (reposEl) reposEl.textContent = '—';
      if (starsEl) starsEl.textContent = '—';
      if (followersEl) followersEl.textContent = '—';
      if (visitorEl) visitorEl.textContent = '···';
    }
  };

  document.getElementById('privacy-accept-btn')?.addEventListener('click', () => applyConsent(true));
  document.getElementById('privacy-reject-btn')?.addEventListener('click', () => applyConsent(false));
  document.getElementById('privacy-modal-reject')?.addEventListener('click', () => applyConsent(false));

  document.getElementById('privacy-settings-btn')?.addEventListener('click', () => {
    externalCheckbox.checked = getExternalConsent() === true;
    modal.hidden = false;
  });
  document.getElementById('privacy-settings-btn-banner')?.addEventListener('click', () => {
    externalCheckbox.checked = getExternalConsent() === true;
    modal.hidden = false;
  });
  document.getElementById('privacy-modal-save')?.addEventListener('click', () => {
    applyConsent(externalCheckbox.checked);
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });

  if (consent === true) {
    updateLastFMWidget();
    fetchGitHubStats();
    fetchVisitorCount();
  }
}

function fetchVisitorCount() {
  if (getExternalConsent() !== true) return;
  const el = document.getElementById('visitor-count');
  if (!el) return;

  const loadCount = async () => {
    try {
      const response = await fetch('https://counter.eliciao12.eu/count', {
        cache: 'no-store',
        credentials: 'omit',
      });
      if (!response.ok) throw new Error('Counter unavailable');

      const data = await response.json();
      const target = Number(data?.count ?? 0);
      if (!Number.isFinite(target)) throw new Error('Invalid counter response');

      const start = Math.max(0, target - Math.min(40, Math.floor(target * 0.08)));
      let current = start;
      const step = Math.ceil((target - start) / 20) || 1;
      const animate = () => {
        current = Math.min(current + step, target);
        el.textContent = current.toLocaleString();
        if (current < target) requestAnimationFrame(animate);
      };
      animate();
    } catch {
      el.textContent = '—';
    }
  };

  loadCount();
}

(function initScrollTop() {
  const btn = document.getElementById('scroll-top-btn');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 300);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

initConsentControls();
