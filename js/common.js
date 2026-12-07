export const STATE = {
  lang: localStorage.getItem('lang') === 'en' ? 'en' : 'pt',
  dict: {},
  content: {},
  projects: [],
};

export const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const animationsEnabled = !prefersReducedMotion && typeof gsap !== 'undefined';

export const ICONS = {
  github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.73.5.5 5.74.5 12.02c0 5.02 3.26 9.28 7.78 10.79.57.1.78-.25.78-.55v-2.15c-3.17.7-3.83-1.36-3.83-1.36-.52-1.3-1.26-1.65-1.26-1.65-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.74 2.66 1.24 3.31.95.1-.73.4-1.24.72-1.53-2.53-.29-5.19-1.27-5.19-5.63 0-1.24.44-2.26 1.17-3.06-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.13 1.17a10.9 10.9 0 0 1 5.7 0c2.17-1.48 3.13-1.17 3.13-1.17.62 1.57.23 2.73.11 3.02.73.8 1.17 1.82 1.17 3.06 0 4.37-2.66 5.34-5.2 5.62.41.36.78 1.06.78 2.14v3.17c0 .3.21.66.79.55A10.53 10.53 0 0 0 23.5 12.02C23.5 5.74 18.27.5 12 .5z"/></svg>`,
  external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
};

export function t(path, fallback = '') {
  const value = path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), STATE.dict);
  return value === undefined ? fallback : value;
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function md(str) {
  return escapeHtml(str).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${url}`);
  return res.json();
}

export async function loadLanguage(lang) {
  const [dict, content] = await Promise.all([
    fetchJson(`js/i18n/${lang}.json`),
    fetchJson(`data/content/${lang}.json`),
  ]);
  STATE.dict = dict;
  STATE.content = content;
}

export async function loadProjects() {
  const data = await fetchJson('data/projects.json');
  STATE.projects = data.projects;
}

export function projectText(id) {
  return STATE.content[id] || {};
}

export function applyI18n() {
  document.documentElement.lang = STATE.lang === 'pt' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = t(el.getAttribute('data-i18n'));
    if (value) el.textContent = value;
  });
  document.querySelectorAll('.lang-option').forEach((el) => {
    el.classList.toggle('active', el.dataset.lang === STATE.lang);
  });
}

export function initHeaderScroll() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

export function initLangToggle(onChange) {
  const toggle = document.getElementById('langToggle');
  if (!toggle) return;
  toggle.addEventListener('click', async () => {
    STATE.lang = STATE.lang === 'pt' ? 'en' : 'pt';
    localStorage.setItem('lang', STATE.lang);
    await loadLanguage(STATE.lang);
    applyI18n();
    onChange();
  });
}

export function setFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = String(new Date().getFullYear());
}

const LIGHTBOX = { images: [], captions: [], index: 0, lastFocus: null };

function renderLightboxFrame() {
  const src = LIGHTBOX.images[LIGHTBOX.index];
  if (!src) return;
  const caption = LIGHTBOX.captions[LIGHTBOX.index] || '';
  const image = document.getElementById('lightboxImage');
  image.src = src;
  image.alt = caption;
  document.getElementById('lightboxCaption').textContent = caption;
  const multi = LIGHTBOX.images.length > 1;
  document.getElementById('lightboxPrev').hidden = !multi;
  document.getElementById('lightboxNext').hidden = !multi;
}

export function openLightbox(images, captions, index) {
  LIGHTBOX.images = images;
  LIGHTBOX.captions = captions;
  LIGHTBOX.index = index;
  LIGHTBOX.lastFocus = document.activeElement;
  renderLightboxFrame();
  document.getElementById('lightbox').hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('lightboxClose').focus();
}

export function refreshLightboxCaptions(captions) {
  LIGHTBOX.captions = captions;
  if (!document.getElementById('lightbox').hidden) renderLightboxFrame();
}

function closeLightbox() {
  document.getElementById('lightbox').hidden = true;
  document.body.style.overflow = '';
  if (LIGHTBOX.lastFocus) LIGHTBOX.lastFocus.focus();
}

function stepLightbox(delta) {
  if (!LIGHTBOX.images.length) return;
  LIGHTBOX.index = (LIGHTBOX.index + delta + LIGHTBOX.images.length) % LIGHTBOX.images.length;
  renderLightboxFrame();
}

export function initLightbox() {
  const box = document.getElementById('lightbox');
  if (!box) return;
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxBackdrop').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightboxNext').addEventListener('click', () => stepLightbox(1));
  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });
}
